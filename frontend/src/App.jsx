import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  FileText, 
  Activity, 
  Settings, 
  Home, 
  Briefcase, 
  Printer, 
  Save, 
  User, 
  AlertTriangle, 
  CheckCircle, 
  Menu, 
  FileCheck, 
  History, 
  Clock, 
  Lock, 
  FileSpreadsheet, 
  Server, 
  ClipboardCheck, 
  Users, 
  Trash2, 
  Database, 
  Plus, 
  X, 
  LogIn, 
  Key, 
  Eye, 
  Smartphone, 
  QrCode, 
  Edit2, 
  XCircle,
  LogOut
} from 'lucide-react';

const API_URL = "http://127.0.0.1:8000/api";

// ==========================================
// 1. UTILIDADES Y CONSTANTES
// ==========================================

const STORAGE_KEY_SERVICES = 'byteboss_services_list';

const getDefaultServices = () => {
  const stored = localStorage.getItem(STORAGE_KEY_SERVICES);
  return stored ? JSON.parse(stored) : [
    'Consulta General', 
    'Odontología', 
    'Laboratorio', 
    'Emergencia', 
    'Ginecología',
    'Pediatría',
    'Administración'
  ];
};

// Plantillas para el Módulo SGSI (Editor de Tablas)
const SGSI_TEMPLATES = {
  rat: {
    title: "Registro de Actividades de Tratamiento (RAT)",
    headers: ['Actividad', 'Finalidad', 'Categoría Datos', 'Base Legal', 'Destinatarios', 'Plazo'],
    defaultData: [
      ['Gestión de Personal', 'Pago de Nómina', 'Datos Personales', 'Contrato Laboral', 'Bancos / IESS', '10 años'],
      ['Atención Pacientes', 'Historial Clínico', 'Datos Sensibles (Salud)', 'Ley Derechos Paciente', 'Doctores', '7 años']
    ]
  },
  riesgos: {
    title: "Matriz de Riesgos LDPD",
    headers: ['Riesgo', 'Activo Afectado', 'Probabilidad (1-5)', 'Impacto (1-5)', 'Nivel Riesgo', 'Tratamiento'],
    defaultData: [
      ['Fuga de Información', 'Base de Datos Pacientes', '3', '5', 'CRÍTICO', 'Cifrado de disco'],
      ['Ransomware', 'Servidor Principal', '4', '5', 'CRÍTICO', 'Backup Offline diario']
    ]
  },
  activos: {
    title: "Inventario de Activos de Información",
    headers: ['ID', 'Activo', 'Tipo', 'Propietario', 'Confidencialidad', 'Integridad', 'Disponibilidad'],
    defaultData: [
      ['A-01', 'Servidor de Archivos', 'Hardware', 'Dpto. TI', 'ALTA', 'ALTA', 'ALTA'],
      ['A-02', 'Expedientes Físicos', 'Físico', 'Recepción', 'ALTA', 'MEDIA', 'BAJA']
    ]
  },
  soa: {
    title: "Declaración de Aplicabilidad (SoA)",
    headers: ['Control ISO 27001', 'Descripción', '¿Aplica?', 'Justificación / Estado'],
    defaultData: [
      ['A.5.1', 'Políticas de seguridad', 'SI', 'Documentadas y aprobadas'],
      ['A.9.2', 'Gestión de accesos', 'SI', 'Usuarios únicos con contraseña robusta'],
      ['A.12.3', 'Copias de seguridad', 'SI', 'Backup automático en la nube']
    ]
  },
  eipd: {
    title: "Evaluación de Impacto (EIPD)",
    headers: ['Fase del Análisis', 'Descripción del Análisis', 'Resultado / Conclusión'],
    defaultData: [
      ['1. Necesidad', 'Tratamiento de datos sensibles a gran escala', 'NECESARIO'],
      ['2. Riesgos', 'Posible discriminación o daño moral por fuga', 'ALTO'],
      ['3. Medidas', 'Seudonimización, cifrado y NDA firmado', 'RIESGO MITIGADO']
    ]
  }
};

// ==========================================
// 2. CAPA DE SERVICIOS (API)
// ==========================================

const api = {
  // --- Autenticación ---
  login: async (creds) => {
    const res = await fetch(`${API_URL}/login`, { 
      method: 'POST', 
      headers: {'Content-Type': 'application/json'}, 
      body: JSON.stringify(creds) 
    });
    if (!res.ok) { 
        const err = await res.json(); 
        throw new Error(err.detail || 'Error de credenciales'); 
    }
    return await res.json();
  },
  
  verifyMfaLogin: async (data) => {
    const res = await fetch(`${API_URL}/login/verify-mfa`, { 
      method: 'POST', 
      headers: {'Content-Type': 'application/json'}, 
      body: JSON.stringify(data) 
    });
    if (!res.ok) throw new Error('Código inválido o expirado');
    return await res.json();
  },
  
  // --- Configuración MFA ---
  setupMfa: async (userId) => {
    const res = await fetch(`${API_URL}/mfa/setup/${userId}`);
    return await res.json();
  },
  
  enableMfa: async (data) => {
    const res = await fetch(`${API_URL}/mfa/enable`, { 
      method: 'POST', 
      headers: {'Content-Type': 'application/json'}, 
      body: JSON.stringify(data) 
    });
    if (!res.ok) throw new Error('Código incorrecto');
    return await res.json();
  },

  // --- Datos Generales y Configuración ---
  getStats: async () => {
    const res = await fetch(`${API_URL}/dashboard-stats`);
    return await res.json();
  },
  
  getConfig: async () => {
    const res = await fetch(`${API_URL}/config`);
    return await res.json();
  },
  
  saveConfig: async (data) => {
    const response = await fetch(`${API_URL}/config`, { 
      method: 'POST', 
      headers: {'Content-Type': 'application/json'}, 
      body: JSON.stringify(data) 
    });
    return await response.json();
  },
  
  // --- Gestión de Usuarios ---
  getUsers: async () => {
    const res = await fetch(`${API_URL}/users`);
    return await res.json();
  },
  
  createUser: async (data) => {
    const res = await fetch(`${API_URL}/users`, { 
      method: 'POST', 
      headers: {'Content-Type': 'application/json'}, 
      body: JSON.stringify(data) 
    });
    return await res.json();
  },
  
  deleteUser: async (id) => {
    const res = await fetch(`${API_URL}/users/${id}`, { method: 'DELETE' });
    return await res.json();
  },
  
  // --- Generadores de Documentos ---
  genConsent: async (data) => {
    const res = await fetch(`${API_URL}/generate-consent`, { 
      method: 'POST', 
      headers: {'Content-Type': 'application/json'}, 
      body: JSON.stringify(data) 
    });
    return await res.json();
  },
  
  genPolicy: async (data) => {
    const res = await fetch(`${API_URL}/generate-policy`, { 
      method: 'POST', 
      headers: {'Content-Type': 'application/json'}, 
      body: JSON.stringify(data) 
    });
    return await res.json();
  },
  
  genSGSI: async (data) => {
    const res = await fetch(`${API_URL}/generate-sgsi`, { 
      method: 'POST', 
      headers: {'Content-Type': 'application/json'}, 
      body: JSON.stringify(data) 
    });
    return await res.json();
  },
  
  getHistory: async () => {
    const res = await fetch(`${API_URL}/consents`);
    return await res.json();
  },
};

// ==========================================
// 3. COMPONENTES DE INTERFAZ (UI)
// ==========================================

const Button = ({ children, onClick, variant = 'primary', className = '', icon: Icon, disabled = false, size = "normal" }) => {
  const styles = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white",
    secondary: "bg-white hover:bg-gray-50 text-gray-700 border border-gray-300",
    danger: "bg-red-50 hover:bg-red-100 text-red-600 border border-red-200",
    success: "bg-green-600 hover:bg-green-700 text-white",
    ghost: "bg-transparent hover:bg-gray-100 text-gray-600 border border-transparent shadow-none"
  };
  
  const sizes = { 
    normal: "px-4 py-2", 
    small: "px-3 py-1.5 text-sm" 
  };
  
  return (
    <button 
      onClick={onClick} 
      disabled={disabled} 
      className={`flex items-center justify-center rounded-lg font-medium transition-all duration-200 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${sizes[size]} ${styles[variant]} ${className}`}
    >
      {Icon && <Icon size={size === 'small' ? 14 : 18} className="mr-2" />}
      {children}
    </button>
  );
};

const Card = ({ title, children, className = '', headerAction }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden ${className}`}>
    {title && (
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        {headerAction}
      </div>
    )}
    <div className="p-6">{children}</div>
  </div>
);

const InputGroup = ({ label, name, value, onChange, placeholder, required = false, type = "text", disabled = false }) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-gray-700 mb-1">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <input 
      type={type}
      name={name} 
      value={value} 
      onChange={onChange} 
      required={required} 
      placeholder={placeholder} 
      disabled={disabled}
      className={`w-full px-4 py-2 border rounded-lg outline-none transition-colors ${
        disabled 
          ? 'bg-gray-50 text-gray-500 border-gray-200 cursor-not-allowed' 
          : 'bg-white border-gray-300 focus:ring-2 focus:ring-blue-500 text-gray-900'
      }`} 
    />
  </div>
);

// ==========================================
// 4. MÓDULOS Y PANTALLAS
// ==========================================

// --- PANTALLA DE LOGIN ---
const LoginScreen = ({ onLogin }) => {
  const [creds, setCreds] = useState({ username: '', password: '' });
  const [mfaStep, setMfaStep] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [tempUserId, setTempUserId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCredentials = async (e) => {
    e.preventDefault(); 
    setError(''); 
    setLoading(true);
    try {
      const res = await api.login(creds);
      if (res.status === 'mfa_required') { 
        setTempUserId(res.user_id); 
        setMfaStep(true); 
      } else { 
        onLogin(res); 
      }
    } catch (err) { 
      setError(err.message); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleMfa = async (e) => {
    e.preventDefault(); 
    setError(''); 
    setLoading(true);
    try { 
      const res = await api.verifyMfaLogin({ user_id: tempUserId, token: mfaCode }); 
      onLogin(res); 
    } catch (err) { 
      setError("Código incorrecto o expirado."); 
    } finally { 
      setLoading(false); 
    }
  };

  return (
    <div className="min-h-screen bg-[#1a237e] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield size={32} className="text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">ByteBoss<span className="text-blue-600">EC</span></h1>
          <p className="text-sm text-gray-500 mt-1">Sistema de Gestión LDPD & SGSI</p>
        </div>
        
        {!mfaStep ? (
          <form onSubmit={handleCredentials}>
            <InputGroup label="Usuario" name="username" value={creds.username} onChange={e => setCreds({...creds, username: e.target.value})} placeholder="admin" />
            <InputGroup type="password" label="Contraseña" name="password" value={creds.password} onChange={e => setCreds({...creds, password: e.target.value})} />
            
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded flex items-center">
                <AlertTriangle size={16} className="mr-2 flex-shrink-0"/>
                {error}
              </div>
            )}
            
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">
              {loading ? 'Verificando...' : 'Iniciar Sesión'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleMfa}>
            <div className="text-center mb-6">
              <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-blue-600">
                <Smartphone size={24} />
              </div>
              <h3 className="text-gray-800 font-bold">Verificación de 2 Pasos</h3>
              <p className="text-xs text-gray-500 mt-1">Ingrese el código de Google Authenticator</p>
            </div>
            
            <input 
              className="w-full text-center text-2xl tracking-widest py-3 border border-gray-300 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 outline-none" 
              maxLength={6} 
              value={mfaCode} 
              onChange={e => setMfaCode(e.target.value.replace(/\D/g,''))} 
              autoFocus 
              placeholder="000 000"
            />
            
            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded text-center">
                {error}
              </div>
            )}
            
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors">
              {loading ? 'Validando...' : 'Verificar Código'}
            </button>
            
            <button type="button" onClick={() => setMfaStep(false)} className="w-full mt-3 text-sm text-gray-500 hover:text-gray-800 underline">
              Volver al inicio
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

// --- MÓDULO CONSENTIMIENTOS ---
const ConsentGenerator = () => {
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [services, setServices] = useState([]);
  const [formData, setFormData] = useState({ 
    patientName: '', 
    patientId: '', 
    serviceType: '', 
    date: new Date().toISOString().split('T')[0], 
    doctor: '' 
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    // Cargar historial
    api.getHistory().then(setHistory).catch(console.error);
    
    // Cargar doctores
    api.getUsers().then(users => {
      const docs = users.filter(u => u.role === 'Doctor' || u.role === 'Especialista' || u.role === 'admin');
      setDoctors(docs);
    }).catch(console.error);
    
    // Cargar servicios
    setServices(getDefaultServices());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.genConsent(formData);
      setLoading(false);
      if (res.success) {
          // Intentar abrir el archivo
          if (window.electronAPI) {
            window.electronAPI.openFile(res.file_path);
          } else {
            alert("Archivo generado: " + res.file_path);
          }
          // Recargar historial para que aparezca el nuevo
          api.getHistory().then(setHistory);
          // Limpiar formulario
          setFormData(prev => ({...prev, patientName: '', patientId: ''}));
      }
    } catch(e) { 
      setLoading(false);
      alert("Error al generar documento: " + e.message);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Columna Izquierda: Formulario */}
      <div className="lg:col-span-2">
        <Card title="Nueva Autorización / Consentimiento">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputGroup required label="Nombre del Titular (Cliente/Paciente)" name="patientName" value={formData.patientName} onChange={(e) => setFormData({...formData, patientName: e.target.value})} placeholder="Ej: Juan Pérez" />
              <InputGroup required label="Cédula / RUC" name="patientId" value={formData.patientId} onChange={(e) => setFormData({...formData, patientId: e.target.value})} placeholder="Ej: 0999999999" />
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Responsable de Atención *</label>
                <div className="relative">
                  <select 
                    value={formData.doctor} 
                    onChange={(e) => setFormData({...formData, doctor: e.target.value})} 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-blue-500 outline-none" 
                    required
                  >
                    <option value="">Seleccione un profesional...</option>
                    {doctors.map(d => <option key={d.id} value={d.full_name}>{d.full_name}</option>)}
                    <option value="Otro">Otro (Escribir a mano)</option>
                  </select>
                </div>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Área / Servicio</label>
                <select 
                  value={formData.serviceType} 
                  onChange={(e) => setFormData({...formData, serviceType: e.target.value})} 
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Seleccione...</option>
                  {services.map((svc, idx) => (<option key={idx} value={svc}>{svc}</option>))}
                </select>
              </div>
            </div>
            
            <InputGroup label="Fecha" name="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} />
            
            <Button type="submit" icon={Printer} disabled={loading} className="w-full mt-4">
              {loading ? 'Generando Documento...' : 'Generar PDF'}
            </Button>
          </form>
        </Card>
      </div>

      {/* Columna Derecha: HISTORIAL */}
      <div className="lg:col-span-1">
        <Card 
          title="Historial Reciente" 
          className="h-full flex flex-col" 
          headerAction={<Button size="small" variant="ghost" icon={History} onClick={loadData} />}
        >
            <div className="flex-1 overflow-y-auto max-h-[500px] space-y-2 pr-1 custom-scrollbar">
                {history.length > 0 ? history.map((item) => (
                    <div key={item.id} className="p-3 border border-gray-100 rounded-lg hover:bg-blue-50 hover:border-blue-200 transition-all flex justify-between items-center group bg-white">
                        <div className="overflow-hidden mr-2">
                            <p className="font-bold text-sm text-gray-800 truncate">{item.patient_name}</p>
                            <p className="text-xs text-gray-500 flex items-center">
                              <Clock size={10} className="mr-1"/>{item.date}
                            </p>
                        </div>
                        <Button size="small" variant="secondary" icon={FileCheck} onClick={() => window.electronAPI && window.electronAPI.openFile(item.file_path)}>
                          Abrir
                        </Button>
                    </div>
                )) : (
                  <div className="text-center py-10 text-gray-400">
                    <History size={32} className="mx-auto mb-2 opacity-20"/>
                    <p>No hay documentos recientes</p>
                  </div>
                )}
            </div>
        </Card>
      </div>
    </div>
  );
};

// --- MÓDULO SGSI (EDITOR DE TABLAS) ---
const SGSIModule = () => {
    const [loading, setLoading] = useState(false);
    const [config, setConfig] = useState({});
    
    // Estado del editor
    const [activeDoc, setActiveDoc] = useState(null);
    const [tableData, setTableData] = useState([]);

    useEffect(() => { 
        api.getConfig().then(res => { 
            if(res) setConfig(prev => ({...prev, ...res})); 
        }); 
    }, []);

    // Abrir Editor
    const handleOpenEditor = (docId) => {
      setTableData(SGSI_TEMPLATES[docId].defaultData);
      setActiveDoc(docId);
    };

    const handleCloseEditor = () => {
      setActiveDoc(null);
      setTableData([]);
    };

    // Operaciones en Tabla
    const handleCellChange = (rowIndex, colIndex, val) => {
      const newData = [...tableData];
      newData[rowIndex][colIndex] = val;
      setTableData(newData);
    };

    const handleAddRow = () => {
      const emptyRow = new Array(SGSI_TEMPLATES[activeDoc].headers.length).fill('');
      setTableData([...tableData, emptyRow]);
    };

    const handleDeleteRow = (idx) => {
      const newData = tableData.filter((_, i) => i !== idx);
      setTableData(newData);
    };

    const handleGenerate = async () => {
        if (!config.company_name) { 
          alert("⚠️ Error: Configure los datos de la empresa en 'Ajustes' primero."); 
          return; 
        }
        setLoading(true);
        try {
          const res = await api.genSGSI({ 
            company_name: config.company_name, 
            ciso_name: config.ciso_name || "N/A", 
            scope: "Global", 
            doc_type: activeDoc, 
            table_data: tableData 
          });
          
          if (res.success && window.electronAPI) { 
             window.electronAPI.openFile(res.file_path); 
             handleCloseEditor(); 
          }
        } catch (e) { 
          alert("Error generando archivo SGSI"); 
        } finally { 
          setLoading(false); 
        }
    };

    // Renderizar Editor (Modal Overlay)
    if (activeDoc) {
      const tpl = SGSI_TEMPLATES[activeDoc];
      return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-xl w-full max-w-6xl h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Header Modal */}
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
              <div>
                <h3 className="font-bold text-xl text-gray-800">{tpl.title}</h3>
                <p className="text-sm text-gray-500">Edite la información antes de generar el reporte PDF.</p>
              </div>
              <button onClick={handleCloseEditor} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                <X size={24}/>
              </button>
            </div>
            
            {/* Cuerpo Modal (Tabla) */}
            <div className="flex-1 overflow-auto p-4 bg-slate-50">
              <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-blue-600 text-white sticky top-0 z-10">
                    <tr>
                      {tpl.headers.map((h,i) => <th key={i} className="p-3 text-left border-r border-blue-500 last:border-0">{h}</th>)}
                      <th className="p-3 w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableData.map((row, r) => (
                      <tr key={r} className="hover:bg-blue-50/50 border-b last:border-0">
                        {row.map((cell, c) => (
                          <td key={c} className="p-1 border-r last:border-0">
                            <input 
                              className="w-full p-2 outline-none bg-transparent hover:bg-white focus:bg-white focus:ring-2 focus:ring-blue-200 rounded transition-all" 
                              value={cell} 
                              onChange={e => handleCellChange(r, c, e.target.value)}
                            />
                          </td>
                        ))}
                        <td className="p-1 text-center">
                          <button onClick={() => handleDeleteRow(r)} className="text-gray-400 hover:text-red-500 transition-colors p-1">
                            <Trash2 size={16}/>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <Button onClick={handleAddRow} variant="secondary" className="mt-4 w-full border-dashed border-2" icon={Plus}>
                Agregar Nueva Fila
              </Button>
            </div>
            
            {/* Footer Modal */}
            <div className="p-4 border-t bg-white flex justify-end gap-3">
              <Button variant="secondary" onClick={handleCloseEditor}>Cancelar</Button>
              <Button onClick={handleGenerate} icon={Printer} disabled={loading}>
                {loading ? 'Procesando...' : 'Generar Documento Final'}
              </Button>
            </div>
          </div>
        </div>
      );
    }

    // Renderizar Grid de Tarjetas
    return (
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
         {[
           {id: 'rat', title: 'Registro Actividades', desc: 'Mapa de procesos y datos (Art. 49).', icon: FileText}, 
           {id: 'riesgos', title: 'Matriz Riesgos', desc: 'Análisis de impacto y probabilidad.', icon: FileSpreadsheet},
           {id: 'activos', title: 'Inventario Activos', desc: 'Hardware, Software y Bases de Datos.', icon: Server}, 
           {id: 'soa', title: 'Declaración SoA', desc: 'Controles ISO 27001 aplicados.', icon: ClipboardCheck},
           {id: 'eipd', title: 'Evaluación Impacto', desc: 'Para datos sensibles o gran escala.', icon: AlertTriangle}
         ].map(d => (
           <div 
             key={d.id} 
             onClick={() => handleOpenEditor(d.id)} 
             className="border border-gray-200 rounded-xl p-6 hover:border-blue-500 cursor-pointer bg-white group hover:shadow-lg transition-all flex flex-col justify-between h-48"
           >
             <div className="flex justify-between items-start">
               <div className="p-3 bg-blue-50 rounded-xl text-blue-600 group-hover:scale-110 transition-transform">
                 <d.icon size={28}/>
               </div>
               <div className="text-gray-300 group-hover:text-blue-500 transition-colors">
                 <Edit2 size={20} />
               </div>
             </div>
             
             <div>
                <h4 className="font-bold text-gray-800 text-lg mb-1">{d.title}</h4>
                <p className="text-sm text-gray-500 leading-tight">{d.desc}</p>
             </div>
             
             <div className="text-xs font-semibold text-blue-600 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
               Click para editar tabla →
             </div>
           </div>
         ))}
       </div>
    );
};

// --- MÓDULO AJUSTES ---
const SettingsModule = ({ user, isFirstRun, onConfigSaved }) => {
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [config, setConfig] = useState({ company_name: '', company_id: '', address: '', email: '', representative: '', ciso_name: '' });
  const [users, setUsers] = useState([]);
  const [newUser, setNewUser] = useState({ full_name: '', role: 'Doctor' });
  const [services, setServices] = useState([]);
  const [newService, setNewService] = useState('');
  
  // MFA
  const [mfaSetup, setMfaSetup] = useState(null);
  const [mfaVerifyCode, setMfaVerifyCode] = useState('');

  useEffect(() => { 
    loadData(); 
    setServices(getDefaultServices()); 
    if(isFirstRun) setIsEditing(true); 
  }, [isFirstRun]);

  const loadData = () => {
    api.getConfig().then(data => { if(data) setConfig(prev => ({...prev, ...data})); }).catch(console.error);
    api.getUsers().then(setUsers).catch(console.error);
  };

  const handleEditToggle = () => setIsEditing(!isEditing);

  const handleSaveConfig = async () => {
    setLoading(true);
    try {
      const payload = { 
        company_name: config.company_name||"", 
        company_id: config.company_id||"", 
        address: config.address||"", 
        email: config.email||"", 
        representative: config.representative||"", 
        ciso_name: config.ciso_name||"" 
      };
      const res = await api.saveConfig(payload);
      if(res.success) { 
        alert("✅ Configuración guardada correctamente."); 
        setIsEditing(false); 
        if(isFirstRun && onConfigSaved) onConfigSaved(); 
      }
    } catch(e) { 
      alert("Error de conexión"); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleAddUser = async () => { 
    if(!newUser.full_name) return; 
    try { 
      await api.createUser({...newUser, username: newUser.full_name.replace(/\s+/g,'').toLowerCase(), password:'123'}); 
      loadData(); 
      alert(`Usuario creado: ${newUser.full_name}\nContraseña temporal: 123`); 
      setNewUser({ full_name: '', role: 'Doctor' });
    } catch (e) { console.error(e); } 
  };
  
  const handleDeleteUser = async (id) => { 
    if(window.confirm("¿Eliminar usuario?")) { await api.deleteUser(id); loadData(); }
  };
  
  const handleAddService = () => { 
    if(!newService.trim()) return; 
    const n = [...services, newService.trim()]; 
    setServices(n); 
    localStorage.setItem(STORAGE_KEY_SERVICES, JSON.stringify(n)); 
    setNewService(''); 
  };
  
  const handleDeleteService = (idx) => { 
    if(window.confirm("¿Eliminar departamento?")) { 
      const n = services.filter((_,i)=>i!==idx); 
      setServices(n); 
      localStorage.setItem(STORAGE_KEY_SERVICES, JSON.stringify(n)); 
    }
  };
  
  const startMfa = async () => { 
    try { const d = await api.setupMfa(user.user_id); setMfaSetup(d); } 
    catch (e) { alert("Error iniciando MFA"); } 
  };
  
  const confirmMfa = async () => { 
    try { await api.enableMfa({user_id: user.user_id, token: mfaVerifyCode}); alert("✅ MFA Activado"); setMfaSetup(null); } 
    catch (e) { alert("❌ Código incorrecto"); }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-6">
        <Card 
          title="Datos de la Organización" 
          headerAction={
            !isFirstRun && (
              <button onClick={handleEditToggle} className={`text-sm px-3 py-1 rounded transition-colors ${isEditing ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                {isEditing ? 'Cancelar' : 'Editar'}
              </button>
            )
          }
        >
          <div className="space-y-2">
            <InputGroup disabled={!isEditing} label="Razón Social" name="company_name" value={config.company_name} onChange={e=>setConfig({...config, company_name:e.target.value})}/>
            <InputGroup disabled={!isEditing} label="RUC / ID" name="company_id" value={config.company_id} onChange={e=>setConfig({...config, company_id:e.target.value})}/>
            <InputGroup disabled={!isEditing} label="Dirección" name="address" value={config.address} onChange={e=>setConfig({...config, address:e.target.value})}/>
            <InputGroup disabled={!isEditing} label="Representante Legal" name="representative" value={config.representative} onChange={e=>setConfig({...config, representative:e.target.value})}/>
            <InputGroup disabled={!isEditing} label="Oficial Seguridad (CISO)" name="ciso_name" value={config.ciso_name} onChange={e=>setConfig({...config, ciso_name:e.target.value})}/>
            {isEditing && <Button onClick={handleSaveConfig} disabled={loading} className="w-full mt-4" icon={Save}>{loading?'Guardando...':'Guardar Cambios'}</Button>}
          </div>
        </Card>
        
        {!isEditing && (
          <Card title="Seguridad de la Cuenta">
            <p className="text-sm text-gray-600 mb-4">Proteja el acceso administrativo con Doble Factor.</p>
            {!mfaSetup ? (
              <Button onClick={startMfa} icon={QrCode} className="w-full">Configurar Google Authenticator</Button> 
            ) : (
              <div className="text-center p-4 bg-gray-50 rounded-lg border">
                <p className="text-xs font-bold mb-2">Escanee con la App:</p>
                <img src={mfaSetup.qr_code} className="mx-auto w-32 border bg-white p-1 rounded"/>
                <input className="border p-2 w-full text-center mt-3 rounded outline-none focus:ring-2 focus:ring-blue-500" placeholder="Código 6 dígitos" maxLength={6} value={mfaVerifyCode} onChange={e=>setMfaVerifyCode(e.target.value)}/>
                <div className="flex gap-2 mt-3">
                  <Button size="small" onClick={confirmMfa} className="flex-1">Activar</Button>
                  <Button size="small" variant="secondary" onClick={()=>setMfaSetup(null)}>Cancelar</Button>
                </div>
              </div>
            )}
          </Card>
        )}
      </div>
      
      <div className="space-y-6">
        <Card title="Gestión de Personal">
          <div className="flex gap-2 mb-4">
            <input placeholder="Nombre completo" className="border rounded px-3 py-2 flex-1 outline-none focus:ring-2 focus:ring-blue-500" value={newUser.full_name} onChange={e=>setNewUser({...newUser, full_name:e.target.value})}/>
            <select className="border rounded px-2 outline-none" value={newUser.role} onChange={e=>setNewUser({...newUser, role:e.target.value})}>
              <option value="Doctor">Doctor</option>
              <option value="Recepción">Recepción</option>
              <option value="admin">Admin</option>
            </select>
            <Button onClick={handleAddUser} size="small" icon={User}>+</Button>
          </div>
          <div className="h-64 overflow-auto border rounded-lg p-2 bg-gray-50 custom-scrollbar">
            {users.map(u=>(
              <div key={u.id} className="flex justify-between items-center p-2 border-b last:border-0 hover:bg-white transition-colors">
                <div>
                  <span className="font-bold text-sm block">{u.full_name}</span>
                  <span className="text-xs text-gray-500 uppercase">{u.role}</span>
                </div>
                <button onClick={()=>handleDeleteUser(u.id)} className="text-gray-400 hover:text-red-500 p-1"><Trash2 size={16}/></button>
              </div>
            ))}
          </div>
        </Card>
        
        <Card title="Servicios Médicos / Departamentos">
          <div className="flex gap-2 mb-4">
            <input placeholder="Ej: Rayos X" className="border rounded px-3 py-2 flex-1 outline-none focus:ring-2 focus:ring-blue-500" value={newService} onChange={e=>setNewService(e.target.value)}/>
            <Button onClick={handleAddService} size="small" icon={Plus}>Añadir</Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {services.map((s,i)=>(
              <span key={i} className="bg-white border border-gray-200 px-3 py-1 rounded-full text-sm flex items-center text-gray-700 shadow-sm">
                {s}
                <button onClick={()=>handleDeleteService(i)} className="ml-2 text-gray-400 hover:text-red-500 font-bold"><X size={14}/></button>
              </span>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// --- RESTO (POLÍTICAS Y DASHBOARD) ---
const PoliciesModule = () => {
    const [config, setConfig] = useState({});
    const [loading, setLoading] = useState(false);
    
    useEffect(() => { api.getConfig().then(setConfig); }, []);
    
    const gen = async (type) => { 
        if(!config.company_name) return alert("Configure Ajustes"); 
        setLoading(true); 
        const res = await api.genPolicy({...config, policy_type: type}); 
        setLoading(false); 
        if(res.success && window.electronAPI) window.electronAPI.openFile(res.file_path); 
    };
    
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
                {id: 'privacidad', title: 'Política de Privacidad', desc: 'Cláusulas web y físicas', icon: User},
                {id: 'seguridad', title: 'Manual de Seguridad', desc: 'Medidas técnicas', icon: Shield},
                {id: 'retencion', title: 'Retención de Datos', desc: 'Plazos de conservación', icon: Activity},
                {id: 'confidencialidad', title: 'Acuerdo Confidencialidad', desc: 'Para empleados (NDA)', icon: Lock},
                {id: 'encargado', title: 'Contrato Encargado', desc: 'Para proveedores externos', icon: Briefcase},
            ].map(t => (
                <div key={t.id} className="border border-gray-200 p-5 rounded-xl flex flex-col justify-between bg-white hover:shadow-lg hover:border-blue-400 transition-all group h-40">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors"><t.icon size={20}/></div>
                        <span className="font-bold text-gray-700">{t.title}</span>
                      </div>
                      <p className="text-xs text-gray-500 mb-2">{t.desc}</p>
                    </div>
                    <Button size="small" variant="secondary" onClick={()=>gen(t.id)} disabled={loading} icon={Printer} className="w-full">
                      {loading ? '...' : 'Generar PDF'}
                    </Button>
                </div>
            ))}
        </div>
    );
};

const DashboardHome = ({ userRole }) => {
  const [stats, setStats] = useState({ consents: 0, policies: 0, users: 0, risk_level: '...' });
  useEffect(() => { api.getStats().then(setStats).catch(console.error); }, []);
  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border flex justify-between items-center shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Hola, {userRole === 'admin' ? 'Administrador' : 'Operador'}</h2>
          <p className="text-sm text-gray-500">Bienvenido al panel de control de ByteBossEC.</p>
        </div>
        <div className={`px-4 py-1 rounded-full text-xs font-bold ${userRole === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
          {userRole === 'admin' ? 'ACCESO TOTAL' : 'ACCESO LIMITADO'}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card title="Documentos Generados"><h2 className="text-3xl font-bold text-blue-600">{stats.consents}</h2></Card>
        {userRole === 'admin' && (
          <>
            <Card title="Políticas Activas"><h2 className="text-3xl font-bold text-green-600">{stats.policies}</h2></Card>
            <Card title="Usuarios Activos"><h2 className="text-3xl font-bold text-purple-600">{stats.users}</h2></Card>
            <Card title="Nivel de Riesgo"><h2 className="text-3xl font-bold text-gray-600">{stats.risk_level}</h2></Card>
          </>
        )}
      </div>
    </div>
  );
};

// ==========================================
// 5. LAYOUT PRINCIPAL
// ==========================================

export default function App() {
  const [auth, setAuth] = useState(false);
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('home');
  const [isFirstRun, setIsFirstRun] = useState(false);

  const handleLogin = async (u) => {
    setAuth(true); 
    setUser(u);
    try { 
      const cfg = await api.getConfig(); 
      // Si no hay empresa configurada y es admin, forzar setup
      if((!cfg || !cfg.company_name) && u.role === 'admin') { 
        setIsFirstRun(true); 
        setTab('settings'); 
      } else { 
        setTab('home'); 
      }
    } catch { 
      setTab('home'); 
    }
  };

  if (!auth) return <LoginScreen onLogin={handleLogin} />;

  // Mapeo de roles para permisos
  const roleMap = { 'admin': 'admin', 'Recepción': 'operador', 'Doctor': 'operador' };
  const role = roleMap[user.role] || 'operador';
  
  // Menú dinámico según rol
  const menu = [
    { id: 'home', label: 'Inicio', icon: Home, roles: ['admin', 'operador'] },
    { id: 'consent', label: 'Consentimientos', icon: User, roles: ['admin', 'operador'] },
    { id: 'policies', label: 'Políticas', icon: FileText, roles: ['admin'] },
    { id: 'sgsi', label: 'SGSI', icon: Shield, roles: ['admin'] },
    { id: 'settings', label: 'Ajustes', icon: Settings, roles: ['admin'] },
  ].filter(i => i.roles.includes(role));

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-gray-900 overflow-hidden">
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#1a237e] text-white flex flex-col shadow-xl z-20">
        <div className="p-6 border-b border-blue-900/50 flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center"><Shield size={20}/></div>
          <span className="font-bold text-lg tracking-tight">ByteBoss<span className="text-blue-400">EC</span></span>
        </div>
        
        <nav className="flex-1 py-6 px-3 space-y-2">
          {menu.map(i => (
            <button 
              key={i.id} 
              onClick={() => setTab(i.id)} 
              className={`w-full flex items-center p-3 rounded-lg transition-all duration-200 ${
                tab === i.id 
                  ? 'bg-blue-600 shadow-lg text-white' 
                  : 'text-blue-100 hover:bg-blue-800/50 hover:text-white'
              }`}
            >
              <i.icon size={22} className="mr-3" />
              <span className="font-medium">{i.label}</span>
            </button>
          ))}
        </nav>
        
        <div className="p-4 border-t border-blue-900/50">
            <div className="flex items-center gap-3 p-3 bg-blue-900/30 rounded-xl">
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center font-bold text-white uppercase text-lg border-2 border-blue-400">
                {user.username.charAt(0)}
              </div>
              <div className="overflow-hidden flex-1">
                <p className="text-sm font-bold truncate text-white">{user.username}</p>
                <p className="text-xs text-blue-300 uppercase">{user.role}</p>
              </div>
              <button 
                onClick={() => setAuth(false)} 
                className="text-gray-400 hover:text-red-400 transition-colors p-1" 
                title="Cerrar Sesión"
              >
                <LogOut size={18}/>
              </button>
            </div>
        </div>
      </aside>
      
      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-8 py-4 shadow-sm z-10 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              {menu.find(n => n.id === tab)?.icon && React.createElement(menu.find(n => n.id === tab).icon, {size: 24, className: "text-blue-600"})}
              {menu.find(n => n.id === tab)?.label}
            </h1>
            <div className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full border">
              v1.0.0 - Licencia Corporativa
            </div>
        </header>
        
        <div className="flex-1 overflow-y-auto p-8 bg-slate-50">
            <div className="max-w-7xl mx-auto animate-fade-in">
              {tab === 'settings' ? <SettingsModule user={user} isFirstRun={isFirstRun} onConfigSaved={()=>{setIsFirstRun(false); setTab('home');}} /> : 
               tab === 'home' ? <DashboardHome userRole={role}/> :
               tab === 'consent' ? <ConsentGenerator /> :
               tab === 'policies' ? <PoliciesModule /> :
               tab === 'sgsi' ? <SGSIModule /> : null}
            </div>
        </div>
      </main>
    </div>
  );
}