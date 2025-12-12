# Avance Semana 3: Módulo Core y Estructura

## Estructura del Repositorio
Se ha organizado el proyecto en dos directorios principales para desacoplar la arquitectura:
- `/backend`: Contiene la lógica API (FastAPI) y el nuevo módulo **Core**.
- `/frontend`: Contiene la interfaz de usuario (React + Electron).
- `.gitignore`: Configurado para excluir `node_modules`, `__pycache__` y archivos `.db`.

## Desarrollo del Módulo Core (`backend/app/core_logic.py`)
Se implementó la clase `LDPDValidator` que centraliza las reglas de negocio para los consentimientos:
1.  **Seguridad:** Método `sanitize()` que elimina caracteres especiales para prevenir inyección de código.
2.  **Calidad:** Nombres descriptivos y principio de Responsabilidad Única.
3.  **Validación:** Reglas estrictas para cédulas y nombres antes de permitir la generación de documentos.