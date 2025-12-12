from sqlalchemy import Column, Integer, String, Date, Text, Boolean
from app.database import Base

class Consentimiento(Base):
    __tablename__ = "consentimientos"
    id = Column(Integer, primary_key=True, index=True)
    patient_name = Column(String, index=True)
    patient_id = Column(String, index=True)
    service_type = Column(String)
    doctor = Column(String)
    date = Column(String)
    file_path = Column(String)

class Politica(Base):
    __tablename__ = "politicas"
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String)
    tipo = Column(String)
    estado = Column(String, default="Generado")
    contenido = Column(String)

class Configuracion(Base):
    __tablename__ = "configuracion"
    id = Column(Integer, primary_key=True, index=True)
    company_name = Column(String)
    company_id = Column(String)
    address = Column(String)
    email = Column(String)
    representative = Column(String)
    ciso_name = Column(String)

class Usuario(Base):
    __tablename__ = "usuarios"
    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, index=True)
    
    # --- NUEVOS CAMPOS PARA LOGIN Y MFA ---
    username = Column(String, unique=True, index=True)
    password = Column(String) 
    role = Column(String) 
    active = Column(Boolean, default=True)
    mfa_secret = Column(String, nullable=True)
    mfa_enabled = Column(Boolean, default=False)