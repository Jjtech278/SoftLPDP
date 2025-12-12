import re
from datetime import datetime

class LDPDValidator:
    """
    Módulo Core: Lógica de negocio pura para validación de datos.
    **Aplica principios SOLID y sanitización de seguridad**
    """

    def __init__(self):
        # Regex para detectar caracteres peligrosos (XSS/SQL /  Injection)
        self.dangerous_pattern = re.compile(r"[<>{};'\"`]")

    def sanitize(self, text: str) -> str:
        """
        Limpia la entrada eliminando caracteres de script peligrosos.
        Cumple el requisito de Seguridad.
        """
        if not isinstance(text, str):
            return ""
        return self.dangerous_pattern.sub("", text).strip()

    def validate_consent_request(self, data: dict) -> dict:
        """
        Valida la lógica de negocio antes de tocar la Base de Datos.
        """
        # 1. Sanitización
        clean_name = self.sanitize(data.get("patient_name", ""))
        clean_id = self.sanitize(data.get("patient_id", ""))
        
        errors = []

        # 2. Validaciones de Negocio
        if len(clean_name) < 5:
            errors.append("El nombre del paciente es demasiado corto o inválido.")

        # Validación estricta de Cédula (solo números = 10 dígitos)
        if not clean_id.isdigit() or len(clean_id) != 10:
            errors.append("La cédula debe tener 10 dígitos numéricos exactos.")

        if errors:
            return {"valid": False, "errors": errors}

        # 3. Retorno Exitoso (Datos listos para genrar el PDF)
        return {
            "valid": True,
            "sanitized_data": {
                "name": clean_name.upper(),
                "id": clean_id,
                "timestamp": datetime.now().isoformat()
            }
        }

# --- BLOQUE DE TEST (ejecutar en consola) ---
if __name__ == "__main__":
    validator = LDPDValidator()
    
    # Caso 1: Intento de Hackeo
    hack_attempt = {"patient_name": "<script>alert('hack')</script>", "patient_id": "1234567890"}
    print("Prueba Seguridad:", validator.validate_consent_request(hack_attempt))
    
    # Caso 2: Datos Correctos
    good_data = {"patient_name": "Juan Perez", "patient_id": "1710020030"}
    print("Prueba Éxito:", validator.validate_consent_request(good_data))