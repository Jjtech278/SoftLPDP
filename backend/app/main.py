from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
from contextlib import asynccontextmanager
import uvicorn
import os
import pyotp
import qrcode
import io
import base64
from app import models, database, pdf_engine 

# --- LÓGICA DE INICIO (LIFESPAN) ---
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Asegurar que las tablas existan al arrancar
    try:
        models.Base.metadata.create_all(bind=database.engine)
        print("[INFO] Base de datos inicializada correctamente.")
    except Exception as e:
        print(f"[ERROR] Error iniciando BD: {e}")
    yield
    print("[INFO] Apagando sistema...")

app = FastAPI(title="ByteBossLDPD Backend", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- SCHEMAS ---
class LoginRequest(BaseModel):
    username: str
    password: str

class VerifyMFARequest(BaseModel):
    user_id: int
    token: str

class ConsentimientoRequest(BaseModel):
    patient_name: str
    patient_id: str
    service_type: str
    doctor: str
    date: str

class PolicyRequest(BaseModel):
    policy_type: str
    company_name: str
    company_id: str
    address: str
    email: str
    representative: str

class SGSIRequest(BaseModel):
    company_name: str
    ciso_name: str
    scope: str
    doc_type: str
    table_data: list = [] 

class ConfigUpdate(BaseModel):
    company_name: str
    company_id: str
    address: str
    email: str
    representative: str
    ciso_name: str

class UserCreate(BaseModel):
    full_name: str
    username: str
    password: str
    role: str

# --- UTILIDADES ---
def get_user_by_username(db: Session, username: str):
    return db.query(models.Usuario).filter(models.Usuario.username == username).first()

# --- ENDPOINTS AUTH & MFA ---

@app.post("/api/login")
def login(creds: LoginRequest, db: Session = Depends(database.get_db)):
    user = get_user_by_username(db, creds.username)
    
    # --- AUTO-REPARACIÓN: Si es admin y no existe, créalo ahora mismo ---
    if creds.username == "admin" and not user:
        print("[AUTO-FIX] Usuario 'admin' no encontrado. Creándolo automáticamente...")
        try:
            new_admin = models.Usuario(
                full_name="Administrador Principal",
                username="admin",
                password="admin", # Contraseña por defecto
                role="admin",
                active=True
            )
            db.add(new_admin)
            db.commit()
            db.refresh(new_admin)
            user = new_admin
            print("[AUTO-FIX] Usuario 'admin' creado y listo.")
        except Exception as e:
            print(f"[ERROR] No se pudo crear admin: {e}")
            raise HTTPException(status_code=500, detail="Error crítico de base de datos")

    # Validación normal
    if not user:
        raise HTTPException(status_code=401, detail="Usuario no encontrado")
    
    if user.password != creds.password:
        print(f"[AUTH] Fallo: Pass incorrecto para {creds.username}")
        raise HTTPException(status_code=401, detail="Contraseña incorrecta")
    
    if not user.active:
        raise HTTPException(status_code=403, detail="Usuario inactivo")

    # Retorno exitoso (o petición de MFA)
    if user.mfa_enabled:
        return {
            "status": "mfa_required",
            "user_id": user.id,
            "role": user.role,
            "username": user.username
        }
    
    return {
        "status": "success",
        "user_id": user.id,
        "role": user.role,
        "username": user.username,
        "full_name": user.full_name
    }

@app.post("/api/login/verify-mfa")
def verify_login_mfa(data: VerifyMFARequest, db: Session = Depends(database.get_db)):
    user = db.query(models.Usuario).filter(models.Usuario.id == data.user_id).first()
    if not user or not user.mfa_secret:
        raise HTTPException(status_code=400, detail="MFA no configurado")
    
    totp = pyotp.TOTP(user.mfa_secret)
    if totp.verify(data.token):
        return {
            "status": "success",
            "user_id": user.id,
            "role": user.role,
            "username": user.username,
            "full_name": user.full_name
        }
    else:
        raise HTTPException(status_code=401, detail="Código inválido")

@app.get("/api/mfa/setup/{user_id}")
def setup_mfa(user_id: int, db: Session = Depends(database.get_db)):
    user = db.query(models.Usuario).filter(models.Usuario.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    secret = pyotp.random_base32()
    uri = pyotp.totp.TOTP(secret).provisioning_uri(name=user.username, issuer_name="ByteBossEC")
    
    img = qrcode.make(uri)
    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    img_str = base64.b64encode(buffered.getvalue()).decode()
    
    user.mfa_secret = secret
    db.commit()
    
    return {
        "secret": secret,
        "qr_code": f"data:image/png;base64,{img_str}"
    }

@app.post("/api/mfa/enable")
def enable_mfa(data: VerifyMFARequest, db: Session = Depends(database.get_db)):
    user = db.query(models.Usuario).filter(models.Usuario.id == data.user_id).first()
    if not user: raise HTTPException(404, "User not found")
    
    totp = pyotp.TOTP(user.mfa_secret)
    if totp.verify(data.token):
        user.mfa_enabled = True
        db.commit()
        return {"success": True, "message": "MFA Activado correctamente"}
    else:
        raise HTTPException(400, "Código de verificación incorrecto")

# --- ENDPOINTS RESTO DEL SISTEMA ---

@app.get("/api/dashboard-stats")
def get_stats(db: Session = Depends(database.get_db)):
    consents = db.query(models.Consentimiento).count()
    policies = db.query(models.Politica).count()
    users = db.query(models.Usuario).filter(models.Usuario.active == True).count()
    return {"consents": consents, "policies": policies, "users": users, "risk_level": "Bajo"}

@app.get("/api/config")
def get_config(db: Session = Depends(database.get_db)):
    return db.query(models.Configuracion).first() or {}

@app.post("/api/config")
def save_config(data: ConfigUpdate, db: Session = Depends(database.get_db)):
    config = db.query(models.Configuracion).first()
    if not config:
        config = models.Configuracion(**data.dict())
        db.add(config)
    else:
        for k, v in data.dict().items(): setattr(config, k, v)
    db.commit()
    return {"success": True}

@app.get("/api/users")
def get_users(db: Session = Depends(database.get_db)):
    return db.query(models.Usuario).filter(models.Usuario.active == True).all()

@app.post("/api/users")
def create_user(user: UserCreate, db: Session = Depends(database.get_db)):
    if get_user_by_username(db, user.username):
        raise HTTPException(400, "El nombre de usuario ya existe")
        
    new_user = models.Usuario(
        full_name=user.full_name, 
        username=user.username, 
        password=user.password, 
        role=user.role
    )
    db.add(new_user)
    db.commit()
    return new_user

@app.delete("/api/users/{user_id}")
def delete_user(user_id: int, db: Session = Depends(database.get_db)):
    user = db.query(models.Usuario).filter(models.Usuario.id == user_id).first()
    if user:
        user.active = False
        db.commit()
    return {"success": True}

@app.post("/api/generate-consent")
def generate_consent(data: ConsentimientoRequest, db: Session = Depends(database.get_db)):
    path = pdf_engine.create_consent_pdf(data)
    db.add(models.Consentimiento(
        patient_name=data.patient_name, patient_id=data.patient_id,
        service_type=data.service_type, doctor=data.doctor, date=data.date, file_path=path
    ))
    db.commit()
    return {"success": True, "file_path": path}

@app.post("/api/generate-policy")
def generate_policy(data: PolicyRequest, db: Session = Depends(database.get_db)):
    path = pdf_engine.create_policy_pdf(data)
    db.add(models.Politica(nombre=f"Pol: {data.policy_type}", tipo=data.policy_type, contenido=path))
    db.commit()
    return {"success": True, "file_path": path}

@app.post("/api/generate-sgsi")
def generate_sgsi(data: SGSIRequest, db: Session = Depends(database.get_db)):
    path = pdf_engine.create_sgsi_pdf(data)
    return {"success": True, "file_path": path}

@app.get("/api/consents")
def get_consents(db: Session = Depends(database.get_db)):
    return db.query(models.Consentimiento).order_by(models.Consentimiento.id.desc()).limit(20).all()

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)