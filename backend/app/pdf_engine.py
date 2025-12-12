from reportlab.lib.pagesizes import letter, landscape
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib import colors
from xml.sax.saxutils import escape
import os
from datetime import datetime

# --- UTILIDADES ---
def clean_text(text):
    """Limpia caracteres especiales que pueden romper el XML de ReportLab"""
    if text is None: return ""
    return escape(str(text))

# --- MÓDULO 1: SGSI (TABLAS DINÁMICAS Y TÉCNICAS) ---
def create_sgsi_pdf(data):
    """
    Genera documentos técnicos SGSI (Horizontal).
    Recibe 'data' que puede contener 'table_data' personalizado del frontend.
    """
    
    output_dir = os.path.join(os.getcwd(), "generated_docs")
    os.makedirs(output_dir, exist_ok=True)
    
    filename = f"SGSI_{data.doc_type}_{datetime.now().strftime('%Y%m%d%H%M%S')}.pdf"
    file_path = os.path.join(output_dir, filename)

    # Usamos formato Horizontal (Landscape) para las tablas anchas
    doc = SimpleDocTemplate(file_path, pagesize=landscape(letter))
    styles = getSampleStyleSheet()
    story = []

    # 1. Encabezado del Documento
    story.append(Paragraph(f"SISTEMA DE GESTIÓN DE SEGURIDAD (SGSI)", styles['Title']))
    story.append(Spacer(1, 12))
    
    # Datos de la empresa
    empresa_info = [
        [f"Organización: {clean_text(data.company_name)}", f"Fecha: {datetime.now().strftime('%Y-%m-%d')}"],
        [f"Oficial de Seguridad: {clean_text(data.ciso_name)}", f"Alcance: {clean_text(data.scope)}"]
    ]
    t_info = Table(empresa_info, colWidths=[400, 300])
    t_info.setStyle(TableStyle([('ALIGN', (0,0), (-1,-1), 'LEFT'), ('FONTNAME', (0,0), (-1,-1), 'Helvetica-Bold')]))
    story.append(t_info)
    story.append(Spacer(1, 20))

    # 2. Configuración de Datos según Tipo de Documento
    title = ""
    headers = []
    default_data = []

    if data.doc_type == "activos":
        title = "1. INVENTARIO DE ACTIVOS DE INFORMACIÓN"
        headers = ['ID', 'Activo', 'Tipo', 'Propietario', 'Confidencialidad', 'Integridad', 'Disponibilidad']
        default_data = [['A-01', 'Base de Datos Clientes', 'Digital', 'Gerencia', 'ALTA', 'ALTA', 'ALTA']]
        
    elif data.doc_type == "riesgos":
        title = "2. MATRIZ DE RIESGOS LDPD"
        headers = ['Riesgo', 'Descripción', 'Activo', 'Probabilidad', 'Impacto', 'Nivel', 'Tratamiento']
        default_data = [['Fuga', 'Acceso no autorizado', 'BD Clientes', '3', '5', 'CRÍTICO', 'Cifrado']]

    elif data.doc_type == "soa":
        title = "3. DECLARACIÓN DE APLICABILIDAD (SoA)"
        headers = ['Control ISO 27001', 'Descripción', 'Aplica (SI/NO)', 'Justificación / Implementación']
        default_data = [
            ['A.5.1', 'Políticas seguridad', 'SI', 'Documentadas'],
            ['A.9.2', 'Control accesos', 'SI', 'Usuarios únicos']
        ]

    elif data.doc_type == "rat":
        title = "4. REGISTRO DE ACTIVIDADES DE TRATAMIENTO (RAT - Art. 49)"
        headers = ['Actividad', 'Finalidad', 'Categoría Datos', 'Base Legal', 'Destinatarios', 'Plazo']
        default_data = [['Gestión Clientes', 'Prestación Servicio', 'Personales', 'Contrato', 'Interno', '5 años']]

    elif data.doc_type == "eipd":
        title = "5. EVALUACIÓN DE IMPACTO (EIPD - Art. 41)"
        headers = ['Fase EIPD', 'Análisis Realizado', 'Conclusión / Resultado']
        default_data = [
            ['Necesidad', 'Tratamiento datos sensibles', 'NECESARIO'],
            ['Riesgos', 'Fuga de información', 'ALTO']
        ]
    
    else:
        title = "Documento Desconocido"
        headers = ["Error"]
        default_data = [["Tipo de documento no válido"]]

    # 3. Construcción de la Tabla Dinámica
    story.append(Paragraph(title, styles['Heading1']))
    story.append(Spacer(1, 10))

    # Lógica Clave: ¿Usamos datos del frontend o por defecto?
    # Verificamos si data tiene el atributo table_data y si tiene contenido
    body_data = []
    if hasattr(data, 'table_data') and data.table_data and len(data.table_data) > 0:
        # Limpiar datos entrantes por si acaso
        body_data = [[clean_text(cell) for cell in row] for row in data.table_data]
    else:
        body_data = default_data

    # Unir cabeceras + cuerpo
    table_content = [headers] + body_data

    # Crear Tabla
    t = Table(table_content)
    
    # 4. Estilos Profesionales
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.navy),       # Cabecera Azul Oscuro
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),  # Texto Cabecera Blanco
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),              # Centrar todo
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),             # Centrar verticalmente
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),    # Fuente Cabecera
        ('FONTSIZE', (0, 0), (-1, 0), 10),                  # Tamaño Cabecera
        ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
        ('TOPPADDING', (0, 0), (-1, 0), 8),
        
        ('BACKGROUND', (0, 1), (-1, -1), colors.white),     # Fondo Filas Blanco
        ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),       # Rejilla Gris
        ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),        # Fuente Cuerpo
        ('FONTSIZE', (0, 1), (-1, -1), 9),                  # Tamaño Cuerpo
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.whitesmoke]), # Filas alternas (Zebra)
    ]))
    
    story.append(t)
    
    # Pie de página
    story.append(Spacer(1, 30))
    story.append(Paragraph("Generado automáticamente por ByteBossLDPD - Cumplimiento Normativo Ecuador", styles['Italic']))

    doc.build(story)
    return file_path

# --- MÓDULO 2: POLÍTICAS LEGALES (TEXTOS LARGOS MEJORADOS) ---
def create_policy_pdf(data):
    """Genera políticas LDPD detalladas y jurídicamente robustas."""
    output_dir = os.path.join(os.getcwd(), "generated_docs")
    os.makedirs(output_dir, exist_ok=True)
    filename = f"Politica_{clean_text(data.policy_type)}_{datetime.now().strftime('%Y%m%d%H%M%S')}.pdf"
    file_path = os.path.join(output_dir, filename)

    doc = SimpleDocTemplate(file_path, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []

    company = clean_text(data.company_name)
    ruc = clean_text(data.company_id)
    address = clean_text(data.address)
    email = clean_text(data.email)
    rep = clean_text(data.representative)

    # Título Principal
    story.append(Paragraph(f"DOCUMENTO LEGAL - {clean_text(data.policy_type).upper()}", styles['Title']))
    story.append(Spacer(1, 12))
    story.append(Paragraph(f"Responsable del Tratamiento: {company}", styles['Heading2']))
    story.append(Paragraph(f"RUC: {ruc} | Dirección: {address}", styles['Normal']))
    story.append(Spacer(1, 20))

    content_body = ""
    if data.policy_type == "privacidad":
        content_body = f"""
        <b>1. Marco Normativo</b><br/>
        La presente Política de Privacidad se rige por la <b>Ley Orgánica de Protección de Datos Personales (LOPDP)</b> de Ecuador. {company} garantiza la confidencialidad, integridad y disponibilidad de los datos personales.<br/><br/>
        
        <b>2. Responsable del Tratamiento</b><br/>
        La entidad responsable es {company}, representada por {rep}. Para cualquier consulta sobre protección de datos, puede escribir a: {email}.<br/><br/>
        
        <b>3. Finalidad y Base Legitimadora</b><br/>
        Tratamos sus datos para la prestación de servicios de salud, gestión administrativa y facturación. La base legal es la ejecución de un contrato (prestación de servicios) y el cumplimiento de obligaciones legales (normativa sanitaria).<br/><br/>
        
        <b>4. Derechos del Titular (Derechos ARCO)</b><br/>
        El titular tiene derecho a Acceder, Rectificar, Eliminar y Oponerse al tratamiento de sus datos, así como a la portabilidad y a no ser objeto de decisiones automatizadas.<br/><br/>
        
        <b>5. Transferencias Internacionales</b><br/>
        {company} no realiza transferencias internacionales de datos salvo que se utilicen proveedores de nube certificados que cumplan con estándares adecuados de protección.
        """
        
    elif data.policy_type == "retencion":
        content_body = f"""
        <b>POLÍTICA DE RETENCIÓN Y ELIMINACIÓN DE DATOS</b><br/><br/>
        <b>1. Objetivo</b><br/>
        Establecer los plazos máximos de conservación de la información conforme al principio de limitación del plazo de conservación (Art. 10 LOPDP).<br/><br/>
        
        <b>2. Tabla de Plazos de Conservación</b><br/>
        - <b>Historias Clínicas:</b> Mínimo 7 años contados desde la última actuación profesional (Norma Técnica del MSP).<br/>
        - <b>Facturas y Datos Contables:</b> 7 años (Código Tributario).<br/>
        - <b>Datos de Empleados (Ex-colaboradores):</b> 10 años (Código del Trabajo/IESS).<br/>
        - <b>Videovigilancia:</b> 30 días máximo, salvo requerimiento judicial.<br/><br/>
        
        <b>3. Protocolo de Eliminación Segura</b><br/>
        Una vez cumplido el plazo, los documentos físicos serán triturados y los archivos digitales eliminados de forma irreversible mediante borrado seguro o sobreescritura.
        """
        
    elif data.policy_type == "seguridad":
        content_body = f"""
        <b>DECLARACIÓN DE MEDIDAS DE SEGURIDAD (SGSI)</b><br/><br/>
        <b>1. Compromiso</b><br/>
        {company} implementa medidas técnicas, organizativas y jurídicas para garantizar un nivel de seguridad adecuado al riesgo, conforme al Art. 40 de la LOPDP.<br/><br/>
        
        <b>2. Control de Accesos</b><br/>
        El acceso a las historias clínicas y datos sensibles está restringido estrictamente al personal médico y administrativo autorizado, mediante credenciales únicas y contraseñas robustas.<br/><br/>
        
        <b>3. Copias de Respaldo (Backup)</b><br/>
        Se realizan copias de seguridad periódicas cifradas para garantizar la disponibilidad y resiliencia de los datos ante incidentes físicos o técnicos.<br/><br/>
        
        <b>4. Notificación de Brechas</b><br/>
        En caso de vulneración de seguridad que entrañe riesgo para los derechos de los titulares, se notificará a la Autoridad de Protección de Datos en un plazo máximo de 72 horas.
        """
        
    elif data.policy_type == "confidencialidad":
        content_body = f"""
        <b>ACUERDO DE CONFIDENCIALIDAD Y NO DIVULGACIÓN (NDA)</b><br/><br/>
        <b>1. Objeto</b><br/>
        El presente acuerdo vincula a todo el personal (empleados, médicos, pasantes) que preste servicios en {company}.<br/><br/>
        
        <b>2. Deber de Secreto (Art. 47 LOPDP)</b><br/>
        El COLABORADOR se obliga a mantener el más estricto secreto y confidencialidad respecto a los datos personales, diagnósticos y tratamientos a los que tenga acceso. Esta obligación subsistirá <b>aún después de finalizar</b> la relación laboral o contractual.<br/><br/>
        
        <b>3. Prohibiciones Expresas</b><br/>
        Queda prohibido: copiar bases de datos, enviar información de pacientes por canales no seguros (WhatsApp personal), o divulgar datos a terceros no autorizados.<br/><br/>
        
        <b>4. Sanciones</b><br/>
        El incumplimiento será causal de visto bueno (despido) sin perjuicio de las acciones civiles y penales correspondientes.
        """
        
    elif data.policy_type == "encargado":
        content_body = f"""
        <b>CONTRATO DE ENCARGO DE TRATAMIENTO DE DATOS</b><br/><br/>
        <b>1. Partes Intervinientes</b><br/>
        De una parte, {company} (RESPONSABLE) y de otra, el Proveedor de Servicios (ENCARGADO).<br/><br/>
        
        <b>2. Objeto del Encargo</b><br/>
        El ENCARGADO tratará datos personales únicamente para prestar el servicio contratado (ej. Contabilidad, Laboratorio, Software), siguiendo las instrucciones documentadas del RESPONSABLE.<br/><br/>
        
        <b>3. Obligaciones del Encargado (Art. 35 LOPDP)</b><br/>
        - Garantizar que las personas autorizadas se comprometan a respetar la confidencialidad.<br/>
        - Implementar medidas de seguridad apropiadas.<br/>
        - No subcontratar ninguna parte del servicio sin autorización escrita previa.<br/>
        - Suprimir o devolver todos los datos personales una vez finalice la prestación de servicios.<br/><br/>
        
        <b>4. Derecho de Auditoría</b><br/>
        El RESPONSABLE podrá realizar auditorías para verificar el cumplimiento de estas obligaciones.
        """
    else:
        content_body = "Tipo de política no especificado o plantilla no encontrada."

    story.append(Paragraph(content_body.strip(), styles['Normal']))
    story.append(Spacer(1, 40))
    
    # Firmas
    story.append(Paragraph("_____________________________", styles['Normal']))
    story.append(Paragraph(f"Firma del Representante: {rep}", styles['Normal']))
    story.append(Paragraph(f"Por: {company}", styles['Italic']))

    doc.build(story)
    return file_path

# --- MÓDULO 3: CONSENTIMIENTOS (CANVAS DIRECTO) ---
def create_consent_pdf(data):
    """Genera Consentimiento Informado / Autorización de Uso de Datos."""
    output_dir = os.path.join(os.getcwd(), "generated_docs")
    os.makedirs(output_dir, exist_ok=True)
    filename = f"Autorizacion_{clean_text(data.patient_id)}_{datetime.now().strftime('%Y%m%d%H%M%S')}.pdf"
    file_path = os.path.join(output_dir, filename)

    c = canvas.Canvas(file_path, pagesize=letter)
    width, height = letter

   # Encabezado (Sin "Clínica Central")
    c.setFont("Helvetica-Bold", 16)
    # Aquí podríamos usar el nombre de la empresa si lo tuviéramos en 'data', 
    # pero como este endpoint es ligero, pondremos un título genérico o el nombre del sistema
    c.drawString(50, height - 50, "DOCUMENTO DE AUTORIZACIÓN") 

    c.setFont("Helvetica", 10)
    c.drawString(50, height - 70, "Cumplimiento Ley Orgánica de Protección de Datos Personales (LOPDP)")
    c.line(50, height - 80, width - 50, height - 80)

    # Título y Datos
    c.setFont("Helvetica-Bold", 14)
    c.drawCentredString(width / 2, height - 120, "CONSENTIMIENTO INFORMADO / AUTORIZACIÓN")
    c.drawCentredString(width / 2, height - 140, f"Área/Servicio: {clean_text(data.service_type)}")

    text_obj = c.beginText(50, height - 180)
    text_obj.setFont("Helvetica", 12)
    text_obj.setLeading(18) 

    texto_legal = f"""
    Yo, {clean_text(data.patient_name)}, con identificación {clean_text(data.patient_id)} (en adelante el TITULAR),
    
    Declaro haber sido informado/a detalladamente por: {clean_text(data.doctor)} (RESPONSABLE),
    sobre la finalidad del tratamiento de mis datos personales en la fecha {clean_text(data.date)}.

    Comprendo los derechos que me asisten según la normativa vigente.
    Por medio de la presente, AUTORIZO de manera libre, específica, informada e inequívoca
    el tratamiento de mis datos para los fines propios de la relación contractual o de servicio.
    """

    for line in texto_legal.split('\n'):
        text_obj.textLine(line.strip())

    c.drawText(text_obj)

    # Firmas (Neutras)
    y_firmas = height - 500
    c.line(50, y_firmas, 250, y_firmas)
    c.drawString(50, y_firmas - 15, "Firma del Titular")
    c.drawString(50, y_firmas - 30, f"ID: {clean_text(data.patient_id)}")

    c.line(350, y_firmas, 550, y_firmas)
    c.drawString(350, y_firmas - 15, "Firma del Responsable")
    c.drawString(350, y_firmas - 30, f"{clean_text(data.doctor)}")

    c.setFont("Helvetica-Oblique", 8)
    c.drawCentredString(width / 2, 30, "Generado automáticamente por ByteBossLDPD Desktop")

    c.save()
    return file_path