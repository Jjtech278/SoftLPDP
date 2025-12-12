Resumen Técnico Estructurado: LDPD Desktop – ByteBossEC

1. Descripción del Proyecto

LDPD Desktop – ByteBossEC es una aplicación de escritorio diseñada para clínicas y laboratorios en Ecuador, cuyo objetivo principal es garantizar el cumplimiento de la Ley Orgánica de Protección de Datos Personales (LOPDP) y estándares de seguridad como ISO 27001. El sistema centraliza la gestión administrativa permitiendo generar, firmar y almacenar automáticamente documentos legales obligatorios (consentimientos informados, políticas de privacidad, acuerdos de confidencialidad) y documentos técnicos de seguridad (SGSI, matrices de riesgos, inventarios de activos). Funciona offline con una base de datos local segura.

2. Tech Stack Completo

Backend (Lógica y Datos)

Lenguaje: Python 3.10+

Framework API: FastAPI (Asíncrono, alto rendimiento)

Servidor Web: Uvicorn

Base de Datos: SQLite (Archivo local ldpd_byteboss.db)

ORM: SQLAlchemy (Gestión de modelos y consultas)

Motor de Reportes: ReportLab (Generación programática de PDFs con tablas y estilos)

Seguridad: PyOTP + QRCode (Autenticación de Dos Factores - MFA)

Frontend (Interfaz de Usuario)

Framework Desktop: ElectronJS (Encapsula la app web como ejecutable)

Framework UI: React 18

Estilos: Tailwind CSS

Iconos: Lucide React

3. Estructura de Directorios Definitiva

El proyecto sigue una arquitectura monolítica modular, separando claramente la interfaz del núcleo lógico.

ByteBossLDPD/
├── backend/                  # NÚCLEO PYTHON
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py           # Entry point API, Auth, Endpoints
│   │   ├── database.py       # Conexión SQLite (SessionLocal)
│   │   ├── models.py         # Definición de Tablas (SQLAlchemy)
│   │   ├── pdf_engine.py     # Motor de generación PDF (ReportLab)
│   │   └── crud.py           # (Opcional) Funciones auxiliares DB
│   ├── generated_docs/       # Salida de PDFs generados
│   └── requirements.txt      # Dependencias (fastapi, sqlalchemy, reportlab, pyotp, qrcode)
│
├── frontend/                 # INTERFAZ REACT + ELECTRON
│   ├── public/
│   │   └── index.html        # HTML Base
│   ├── src/
│   │   ├── App.jsx           # Componente Principal (Toda la UI y Lógica Front)
│   │   ├── index.js          # Entry React
│   │   └── index.css         # Estilos Tailwind
│   ├── main.js               # Proceso Main Electron (Lanza Python y Ventana)
│   ├── preload.js            # Puente de seguridad (ContextBridge)
│   ├── package.json          # Deps Node (electron, react, tailwind)
│   └── tailwind.config.js    # Configuración de estilos
│
└── ldpd_byteboss.db          # Archivo de Base de Datos (Auto-generado)


4. Modelos de Base de Datos (Entidades)

El sistema utiliza 4 entidades principales definidas en SQLAlchemy:

Usuario:

Gestiona el acceso al sistema.

Campos: id, username, password (texto plano para MVP), role (admin/operador), active, mfa_secret (clave TOTP), mfa_enabled.

Configuracion:

Almacena los datos de la clínica para autocompletar documentos.

Campos: company_name, company_id (RUC), address, representative, ciso_name.

Consentimiento:

Registro histórico de pacientes que han firmado.

Campos: patient_name, patient_id, service_type, doctor, date, file_path (ruta al PDF).

Politica:

Registro de documentos legales generados.

Campos: nombre, tipo (privacidad, seguridad, sgsi...), estado, contenido (ruta al PDF).

5. Funcionalidades Principales (Features)

A. Seguridad y Acceso

Login Bifásico (MFA): Autenticación mediante Usuario/Contraseña + Código TOTP (Google Authenticator).

Roles de Usuario:

Admin: Acceso total (Configuración, Usuarios, SGSI, Políticas).

Operador/Recepción: Acceso limitado (Solo generar Consentimientos).

Gestión de Usuarios: CRUD de personal médico y administrativo.

B. Generación Documental (PDF Engine)

Consentimientos Informados: Formularios dinámicos según el servicio médico seleccionado.

Políticas Legales (LOPDP): Generación automática de Política de Privacidad, Retención de Datos, Acuerdos de Confidencialidad (NDA) y Contratos de Encargo.

Documentación Técnica (SGSI): Generación de tablas complejas para:

Inventario de Activos.

Matriz de Riesgos.

Declaración de Aplicabilidad (SoA).

Registro de Actividades de Tratamiento (RAT).

Evaluación de Impacto (EIPD).

C. Gestión Administrativa

Dashboard: Métricas en tiempo real (Número de documentos, usuarios activos).

Ajustes Globales: Configuración persistente de datos de la empresa y listado dinámico de departamentos médicos.

Historial: Visualización y apertura directa de documentos generados anteriormente.

6. Instrucciones de Configuración y Ejecución

Requisitos Previos

Python 3.10+

Node.js 16+

1. Configuración del Backend (Python)

cd ByteBossLDPD/backend
# Crear entorno virtual (opcional pero recomendado)
python -m venv venv
# Activar entorno (Windows: venv\Scripts\activate | Mac/Linux: source venv/bin/activate)

# Instalar dependencias
pip install fastapi uvicorn sqlalchemy reportlab python-multipart pyotp qrcode pillow

# Iniciar servidor (Creará la BD y usuario admin automáticamente)
python -m uvicorn app.main:app --reload
# Credenciales iniciales: admin / admin


2. Configuración del Frontend (React + Electron)

cd ByteBossLDPD/frontend

# Instalar dependencias
npm install

# Iniciar en modo desarrollo (React + Electron simultáneos)
npm run dev


3. Scripts de Package.json (Frontend)

npm start: Inicia solo servidor React (web).

npm run electron: Inicia solo ventana Electron.

npm run dev: Inicia ambos concurrentemente (Recomendado).