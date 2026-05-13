"use client";

import { useState, useMemo, useEffect } from "react";
import {
  poblacionIndigenaData as initialData,
  etnias as initialEtnias,
  subregiones,
  municipios as initialMunicipios,
} from "@/lib/data";
import { exportarExcelGobernacion } from "@/lib/excel-export-gobernacion";
import { 
  loadRegistros, 
  saveRegistro, 
  deleteRegistro, 
  deleteRegistros,
  loadAdmins,
  addAdmin,
  deleteAdmin,
  loadConfig,
  updateConfig,
  type RegistroIndigena as SupabaseRegistro
} from "@/lib/supabase-queries";
import { MapaAntioquia } from "@/components/mapa-antioquia";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import {
  Users,
  Home,
  MapPin,
  LandPlot,
  TrendingUp,
  Filter,
  FileSpreadsheet,
  Map,
  LogIn,
  LogOut,
  Settings,
  Eye,
  Database,
  Upload,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

// Tipos
interface RegistroIndigena {
  id: number;
  etnia: string;
  subregion: string;
  municipio: string;
  comunidad: string;
  resguardo: string;
  personas: number;
  personas2025: number;
  familias: number;
  familias2025: number;
  areaHas: number;
  acuerdoResolucion: string;
  fechaActualizacion: string;
  observaciones: string;
}

interface ConfiguracionVisor {
  titulo: string;
  subtitulo: string;
  notaMetodologica: string;
  mostrarMapa: boolean;
  mostrarGraficos: boolean;
  mostrarTabla: boolean;
}

// Colores institucionales Gobernacion de Antioquia (nuevos)
const COLORES = {
  verdePrincipal: "#018d38",
  verdeOscuro: "#0b5640",
  blanco: "#ffffff",
  verdeMenta: "#3af9a2",
  azul: "#3561ab",
  azulClaro: "#8fcaf0",
  naranja: "#f28e18",
  morado: "#8b4a97",
  mostaza: "#b0942b",
};

const COLORES_GRAFICO = [
  COLORES.verdePrincipal,
  COLORES.verdeOscuro,
  COLORES.azul,
  COLORES.naranja,
  COLORES.morado,
  COLORES.mostaza,
];

const CONFIG_INICIAL: ConfiguracionVisor = {
  titulo: "VISOR ESTADISTICO DE POBLACION INDIGENA",
  subtitulo: "Sistema de Informacion de Pueblos Indigenas de Antioquia",
  notaMetodologica: "Los datos presentados corresponden a informacion oficial de poblacion indigena del Departamento de Antioquia. Fuente: Gerencia Indigena - Secretaria de Inclusion Social y Familia, Gobernacion de Antioquia.",
  mostrarMapa: true,
  mostrarGraficos: true,
  mostrarTabla: true,
};

const DEFAULT_ADMINS = [
  { username: "admin", password: "admin123" },
];

const loadStorageValue = <T,>(key: string): T | null => {
  if (typeof window === "undefined") return null;
  const item = window.localStorage.getItem(key);
  if (!item) return null;
  try {
    return JSON.parse(item) as T;
  } catch {
    return null;
  }
};

export function VisorGobernacion() {
  // Estado de autenticacion
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [adminUsers, setAdminUsers] = useState< { username: string; password: string }[] >(() => {
    return loadStorageValue< { username: string; password: string }[] >( "adminUsers" ) ?? DEFAULT_ADMINS;
  });
  const [newAdminUsername, setNewAdminUsername] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [newAdminError, setNewAdminError] = useState("");
  const [selectedRecordIds, setSelectedRecordIds] = useState<number[]>([]);

  // Estado de datos
  const [draftData, setDraftData] = useState<RegistroIndigena[]>(() => {
    return loadStorageValue<RegistroIndigena[]>("draftData") ?? initialData.map((item, idx) => ({ ...item, id: idx + 1 }));
  });
  const [publishedData, setPublishedData] = useState<RegistroIndigena[]>(() => {
    return loadStorageValue<RegistroIndigena[]>("publishedData") ?? initialData.map((item, idx) => ({ ...item, id: idx + 1 }));
  });
  const [isPublished, setIsPublished] = useState<boolean>(() => {
    const stored = loadStorageValue<boolean>("isPublished");
    return typeof stored === "boolean" ? stored : true;
  });
  const [lastPublished, setLastPublished] = useState<Date | null>(() => {
    const stored = loadStorageValue<string>("lastPublished");
    return stored ? new Date(stored) : new Date();
  });

  // Estado de configuracion
  const [config, setConfig] = useState<ConfiguracionVisor>(CONFIG_INICIAL);

  // Estado de filtros
  const [filtroEtnia, setFiltroEtnia] = useState("Todas");
  const [filtroSubregion, setFiltroSubregion] = useState("Todas");
  const [filtroMunicipio, setFiltroMunicipio] = useState("Todos");

  // Estado de UI
  const [isExporting, setIsExporting] = useState(false);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<RegistroIndigena | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "warning" } | null>(null);
  const [previewMode, setPreviewMode] = useState<"published" | "draft">("draft");
  const [isLoading, setIsLoading] = useState(true);

  // Cargar datos iniciales desde Supabase
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setIsLoading(true);
        const [draftData, publishedData, admins, config] = await Promise.all([
          loadRegistros("draft"),
          loadRegistros("published"),
          loadAdmins(),
          loadConfig(),
        ]);

        setDraftData(draftData);
        setPublishedData(publishedData);
        setAdminUsers(admins.map((a) => ({ username: a.username, password: a.password })));
        
        if (config) {
          setConfig({
            titulo: config.titulo,
            subtitulo: config.subtitulo,
            notaMetodologica: config.notaMetodologica,
            mostrarMapa: config.mostrarMapa,
            mostrarGraficos: config.mostrarGraficos,
            mostrarTabla: config.mostrarTabla,
          });
        }
      } catch (error: any) {
        console.error("Error cargando datos de Supabase:", error, {
          message: error?.message,
          status: error?.status,
          details: JSON.stringify(error, Object.getOwnPropertyNames(error))
        });
        showToast("Error cargando datos (ver consola)", "error");
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, []);

  // Guardar draftData en Supabase
  useEffect(() => {
    if (draftData.length > 0 && !isLoading) {
      // Los cambios se guardan directamente en Supabase cuando se ejecutan handleSaveRecord, etc.
    }
  }, [draftData, isLoading]);

  // Guardar publishedData en Supabase
  useEffect(() => {
    if (publishedData.length > 0 && !isLoading) {
      // Los cambios se guardan directamente en Supabase cuando se ejecutan handlePublish, etc.
    }
  }, [publishedData, isLoading]);

  // Guardar lastPublished en Supabase

  // Datos activos segun rol y modo
  const datosActivos = useMemo(() => {
    if (isAdmin && previewMode === "draft") {
      return draftData;
    }
    return isPublished ? publishedData : [];
  }, [isAdmin, previewMode, draftData, publishedData, isPublished]);

  // Datos filtrados
  const datosFiltrados = useMemo(() => {
    return datosActivos.filter((item) => {
      const matchEtnia = filtroEtnia === "Todas" || item.etnia === filtroEtnia;
      const matchSubregion = filtroSubregion === "Todas" || item.subregion === filtroSubregion;
      const matchMunicipio = filtroMunicipio === "Todos" || item.municipio === filtroMunicipio;
      return matchEtnia && matchSubregion && matchMunicipio;
    });
  }, [datosActivos, filtroEtnia, filtroSubregion, filtroMunicipio]);

  // Etnias dinamicas
  const etnias = useMemo(() => {
    return [...new Set(datosActivos.map((d) => d.etnia))];
  }, [datosActivos]);

  // Municipios disponibles segun subregion
  const municipiosDisponibles = useMemo(() => {
    if (filtroSubregion === "Todas") {
      return [...new Set(datosActivos.map((d) => d.municipio))];
    }
    return [...new Set(datosActivos.filter((d) => d.subregion === filtroSubregion).map((d) => d.municipio))];
  }, [datosActivos, filtroSubregion]);

  // Indicadores
  const indicadores = useMemo(() => {
    const totalPoblacion = datosFiltrados.reduce((sum, item) => sum + item.personas, 0);
    const poblacion2025 = datosFiltrados.reduce((sum, item) => sum + item.personas2025, 0);
    const totalFamilias = datosFiltrados.reduce((sum, item) => sum + item.familias, 0);
    const familias2025 = datosFiltrados.reduce((sum, item) => sum + item.familias2025, 0);
    const numeroResguardos = datosFiltrados.length;
    const areaTotal = datosFiltrados.reduce((sum, item) => sum + item.areaHas, 0);
    return { totalPoblacion, poblacion2025, totalFamilias, familias2025, numeroResguardos, areaTotal };
  }, [datosFiltrados]);

  // Datos agrupados para graficos
  const datosAgrupados = useMemo(() => {
    const etniasUnicas = [...new Set(datosFiltrados.map((d) => d.etnia))];
    const subregionesUnicas = [...new Set(datosFiltrados.map((d) => d.subregion))];

    const porEtnia = etniasUnicas.map((etnia) => {
      const items = datosFiltrados.filter((d) => d.etnia === etnia);
      return {
        etnia,
        personas: items.reduce((sum, item) => sum + item.personas, 0),
        personas2025: items.reduce((sum, item) => sum + item.personas2025, 0),
        familias: items.reduce((sum, item) => sum + item.familias, 0),
      };
    }).filter((d) => d.personas > 0);

    const porSubregion = subregionesUnicas.map((subregion) => {
      const items = datosFiltrados.filter((d) => d.subregion === subregion);
      return {
        subregion,
        personas: items.reduce((sum, item) => sum + item.personas, 0),
        personas2025: items.reduce((sum, item) => sum + item.personas2025, 0),
        resguardos: items.length,
      };
    }).filter((d) => d.personas > 0);

    return { porEtnia, porSubregion };
  }, [datosFiltrados]);

  // Datos para el mapa
  const datosParaMapa = useMemo(() => {
    return subregiones.map((subregion) => {
      const items = datosActivos.filter((d) =>
        d.subregion === subregion &&
        (filtroEtnia === "Todas" || d.etnia === filtroEtnia)
      );
      return {
        subregion,
        personas: items.reduce((sum, item) => sum + item.personas, 0),
        resguardos: items.length,
      };
    });
  }, [datosActivos, filtroEtnia]);

  // Mostrar toast
  const showToast = (message: string, type: "success" | "error" | "warning") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Login
  const handleLogin = () => {
    const user = adminUsers.find(
      (admin) => admin.username === username && admin.password === password
    );

    if (user) {
      setIsAdmin(true);
      setShowLoginModal(false);
      setLoginError("");
      setUsername("");
      setPassword("");
      showToast("Sesion iniciada como administrador", "success");
    } else {
      setLoginError("Usuario o contrasena incorrectos");
    }
  };

  const handleAddAdmin = async () => {
    setNewAdminError("");
    const usernameTrimmed = newAdminUsername.trim();

    if (!usernameTrimmed || !newAdminPassword) {
      setNewAdminError("Ingrese usuario y contrasena para el nuevo administrador.");
      return;
    }

    if (adminUsers.some((admin) => admin.username === usernameTrimmed)) {
      setNewAdminError("El usuario ya existe.");
      return;
    }

    try {
      await addAdmin(usernameTrimmed, newAdminPassword);
      setAdminUsers((prev) => [
        ...prev,
        { username: usernameTrimmed, password: newAdminPassword },
      ]);
      setNewAdminUsername("");
      setNewAdminPassword("");
      showToast("Administrador agregado exitosamente", "success");
    } catch (error) {
      console.error("Error agregando admin:", error);
      showToast("Error agregando administrador", "error");
    }
  };

  const handleDeleteAdmin = async (usernameToDelete: string) => {
    if (adminUsers.length <= 1) {
      showToast("Debe existir al menos un administrador", "error");
      return;
    }
    
    try {
      await deleteAdmin(usernameToDelete);
      setAdminUsers((prev) => prev.filter((admin) => admin.username !== usernameToDelete));
      showToast("Administrador eliminado", "success");
    } catch (error) {
      console.error("Error eliminando admin:", error);
      showToast("Error eliminando administrador", "error");
    }
  };

  // Publicar datos
  const handlePublish = async () => {
    try {
      // Cambiar estado de draft a published en Supabase
      await Promise.all(
        draftData.map((record) =>
          saveRegistro({ ...record, estado: "published" })
        )
      );
      setPublishedData([...draftData]);
      setLastPublished(new Date());
      showToast("Datos publicados correctamente", "success");
    } catch (error) {
      console.error("Error publicando:", error);
      showToast("Error publicando datos", "error");
    }
  };

  // Despublicar
  const handleUnpublish = () => {
    if (confirm("¿Despublicar los datos? Los visitantes no veran información.")) {
      setPublishedData([]);
      showToast("Datos despublicados", "warning");
    }
  };

  // Logout
  const handleLogout = () => {
    setIsAdmin(false);
    showToast("Sesion cerrada", "success");
  };

  // Guardar registro
  const handleSaveRecord = async (record: RegistroIndigena) => {
    try {
      if (editingRecord) {
        await saveRegistro({ ...record, estado: "draft" });
        setDraftData((prev) =>
          prev.map((r) => (r.id === record.id ? record : r))
        );
        showToast("Registro actualizado", "success");
      } else {
        const newRecord = await saveRegistro({ ...record, id: undefined as any, estado: "draft" });
        if (newRecord) {
          setDraftData((prev) => [...prev, newRecord]);
        }
        showToast("Registro agregado", "success");
      }
      setShowRecordModal(false);
      setEditingRecord(null);
    } catch (error) {
      console.error("Error guardando registro:", error);
      showToast("Error guardando registro", "error");
    }
  };

  // Eliminar registro
  const handleDeleteRecord = async (id: number) => {
    if (confirm("Esta seguro de eliminar este registro?")) {
      try {
        await deleteRegistro(id);
        setDraftData((prev) => prev.filter((r) => r.id !== id));
        setSelectedRecordIds((prev) => prev.filter((selectedId) => selectedId !== id));
        showToast("Registro eliminado", "success");
      } catch (error) {
        console.error("Error eliminando registro:", error);
        showToast("Error eliminando registro", "error");
      }
    }
  };

  const handleToggleSelectRecord = (id: number) => {
    setSelectedRecordIds((prev) =>
      prev.includes(id) ? prev.filter((selectedId) => selectedId !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = () => {
    if (selectedRecordIds.length === draftData.length) {
      setSelectedRecordIds([]);
    } else {
      setSelectedRecordIds(draftData.map((record) => record.id));
    }
  };

  const handleDeleteSelectedRecords = async () => {
    if (selectedRecordIds.length === 0) {
      showToast("No hay registros seleccionados.", "error");
      return;
    }

    if (confirm(`¿Eliminar ${selectedRecordIds.length} registro(s) seleccionado(s)?`)) {
      try {
        await deleteRegistros(selectedRecordIds);
        setDraftData((prev) => prev.filter((record) => !selectedRecordIds.includes(record.id)));
        setSelectedRecordIds([]);
        showToast("Registros eliminados", "success");
      } catch (error) {
        console.error("Error eliminando registros:", error);
        showToast("Error eliminando registros", "error");
      }
    }
  };

  // Exportar Excel
  const handleExportar = async () => {
    setIsExporting(true);
    try {
      await exportarExcelGobernacion(
        datosFiltrados,
        indicadores,
        datosAgrupados,
        { etnia: filtroEtnia, subregion: filtroSubregion, municipio: filtroMunicipio }
      );
      showToast("Excel exportado correctamente", "success");
    } catch (error) {
      console.error("Error al exportar:", error);
      showToast("Error al exportar Excel", "error");
    } finally {
      setIsExporting(false);
    }
  };

  // Resetear filtros
  const resetearFiltros = () => {
    setFiltroEtnia("Todas");
    setFiltroSubregion("Todas");
    setFiltroMunicipio("Todos");
  };

  // Seleccionar subregion desde mapa
  const handleSelectSubregionMapa = (subregion: string) => {
    setFiltroSubregion(subregion);
    setFiltroMunicipio("Todos");
  };

  // Verificar si hay cambios sin publicar
  const hasUnpublishedChanges = useMemo(() => {
    return JSON.stringify(draftData) !== JSON.stringify(publishedData);
  }, [draftData, publishedData]);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Indicador de carga */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]">
          <div className="bg-white p-8 rounded-lg shadow-xl text-center">
            <div className="animate-spin h-12 w-12 border-4 border-[#018d38] border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-slate-700">Cargando datos...</p>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 px-4 py-3 rounded-lg shadow-lg z-50 flex items-center gap-2 text-white transition-all ${
            toast.type === "success" ? "bg-[#018d38]" : toast.type === "error" ? "bg-red-600" : "bg-[#f28e18]"
          }`}
        >
          {toast.type === "success" ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          {toast.message}
        </div>
      )}

      {/* Login Modal */}
      <Dialog open={showLoginModal} onOpenChange={setShowLoginModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex flex-col items-center mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-[#018d38] to-[#0b5640] rounded-full flex items-center justify-center mb-3">
                <span className="text-white font-bold text-2xl">A</span>
              </div>
              <DialogTitle className="text-[#018d38]">Acceso Administrador</DialogTitle>
              <p className="text-sm text-slate-500 mt-1">Panel de gestion del visor</p>
            </div>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Usuario</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ingrese su usuario"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Contrasena</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingrese su contrasena"
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              />
            </div>
            {loginError && <p className="text-red-500 text-sm text-center">{loginError}</p>}
          </div>
          <DialogFooter className="flex-col gap-2 sm:flex-col">
            <Button onClick={handleLogin} className="w-full bg-gradient-to-r from-[#018d38] to-[#0b5640] hover:opacity-90">
              <LogIn className="h-4 w-4 mr-2" />
              Iniciar Sesion
            </Button>
            <Button variant="outline" onClick={() => setShowLoginModal(false)} className="w-full">
              Continuar como visitante
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Record Modal */}
      <RecordModal
        open={showRecordModal}
        onClose={() => {
          setShowRecordModal(false);
          setEditingRecord(null);
        }}
        record={editingRecord}
        onSave={handleSaveRecord}
      />

      {/* Header Institucional */}
      <header className="bg-gradient-to-r from-[#018d38] to-[#0b5640] text-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 overflow-hidden shadow-lg bg-white rounded-2xl">
                <img
                  src="/gobernacion.png"
                  alt="Logo Gobernación de Antioquia"
                  className="w-full h-full object-contain p-1"
                />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-wide">GOBERNACION DE ANTIOQUIA</h1>
                <p className="text-[#3af9a2] text-sm mt-0.5">Piensa en Grande</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {isAdmin ? (
                <>
                  <span className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-[#3af9a2] text-[#0b5640] rounded-full text-sm font-medium">
                    <Settings className="h-4 w-4" />
                    Administrador
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    className="text-white hover:bg-white/10"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Salir
                  </Button>
                </>
              ) : (
                <>
                  <span className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-white/15 text-white rounded-full text-sm">
                    <Eye className="h-4 w-4" />
                    Visitante
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowLoginModal(true)}
                    className="text-white hover:bg-white/10 border border-white/30"
                  >
                    <LogIn className="h-4 w-4 mr-2" />
                    Admin
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Barra de titulo */}
      <div className="bg-[#0b5640] text-white py-4">
        <div className="container mx-auto px-4 text-center">
          <div className="flex justify-center mb-3">
            <div className="w-24 h-24 overflow-hidden rounded-3xl bg-white shadow-lg">
              <img
                src="/gobernacion.png"
                alt="Icono del visor"
                className="w-full h-full object-contain p-2"
              />
            </div>
          </div>
          <h2 className="text-lg font-semibold">{config.titulo}</h2>
          <p className="text-[#3af9a2] text-sm">{config.subtitulo}</p>
        </div>
      </div>

      {/* Panel de Administracion */}
      {isAdmin && (
        <div className="bg-gradient-to-r from-[#018d38]/5 to-[#3af9a2]/5 border-b-2 border-[#018d38]">
          <div className="container mx-auto px-4 py-4">
            <Tabs defaultValue="datos" className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-4">
                <TabsTrigger value="datos" className="flex items-center gap-2">
                  <Database className="h-4 w-4" />
                  Gestion de Datos
                </TabsTrigger>
                <TabsTrigger value="config" className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Configuracion
                </TabsTrigger>
                <TabsTrigger value="administradores" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Administradores
                </TabsTrigger>
                <TabsTrigger value="preview" className="flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Vista Previa
                </TabsTrigger>
              </TabsList>

              {/* Tab: Gestion de Datos */}
              <TabsContent value="datos" className="space-y-4">
                {/* Estado de publicacion */}
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-[#018d38] text-base">Estado de Publicacion</CardTitle>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                        isPublished ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                      }`}>
                        {isPublished ? "Publicado" : "Borrador"}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div>
                        <span className="text-xs text-slate-500">Registros en borrador</span>
                        <p className="text-xl font-bold text-slate-700">{draftData.length}</p>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500">Registros publicados</span>
                        <p className="text-xl font-bold text-slate-700">{publishedData.length}</p>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500">Ultima publicacion</span>
                        <p className="text-xl font-bold text-slate-700">
                          {lastPublished ? lastPublished.toLocaleDateString("es-CO") : "Nunca"}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <Button
                        onClick={handlePublish}
                        className="flex-1 bg-gradient-to-r from-[#018d38] to-[#0b5640] hover:opacity-90"
                        disabled={!hasUnpublishedChanges && isPublished}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {hasUnpublishedChanges ? "Publicar Cambios" : "Publicar"}
                      </Button>
                      {isPublished && (
                        <Button variant="outline" onClick={handleUnpublish} className="border-red-500 text-red-500 hover:bg-red-50">
                          <X className="h-4 w-4 mr-2" />
                          Despublicar
                        </Button>
                      )}
                    </div>
                    {hasUnpublishedChanges && (
                      <p className="text-xs text-[#f28e18] mt-2 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        Hay cambios sin publicar
                      </p>
                    )}
                  </CardContent>
                </Card>

                {/* Tabla de registros */}
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <CardTitle className="text-[#018d38] text-base">Registros ({draftData.length})</CardTitle>
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleDeleteSelectedRecords}
                          className="text-red-500 border-red-200 hover:bg-red-50"
                          disabled={selectedRecordIds.length === 0}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Eliminar seleccionados
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => {
                            setEditingRecord(null);
                            setShowRecordModal(true);
                          }}
                          className="bg-[#3af9a2] text-[#0b5640] hover:bg-[#3af9a2]/80"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Agregar Registro
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
                      <table className="w-full text-sm">
                        <thead className="sticky top-0">
                          <tr className="bg-[#018d38] text-white">
                            <th className="px-3 py-2 text-left">
                              <input
                                type="checkbox"
                                checked={selectedRecordIds.length === draftData.length && draftData.length > 0}
                                onChange={handleToggleSelectAll}
                                className="accent-[#018d38]"
                              />
                            </th>
                            <th className="px-3 py-2 text-left">Etnia</th>
                            <th className="px-3 py-2 text-left">Resguardo</th>
                            <th className="px-3 py-2 text-left">Subregion</th>
                            <th className="px-3 py-2 text-left">Municipio</th>
                            <th className="px-3 py-2 text-left">Comunidad</th>
                            <th className="px-3 py-2 text-right">Personas</th>
                            <th className="px-3 py-2 text-right">Familias</th>
                            <th className="px-3 py-2 text-center">Acciones</th>
                          </tr>
                        </thead>
                        <tbody>
                          {draftData.map((item, idx) => (
                            <tr key={item.id} className={idx % 2 === 0 ? "bg-green-50" : "bg-white"}>
                              <td className="px-3 py-2">
                                <input
                                  type="checkbox"
                                  checked={selectedRecordIds.includes(item.id)}
                                  onChange={() => handleToggleSelectRecord(item.id)}
                                  className="accent-[#018d38]"
                                />
                              </td>
                              <td className="px-3 py-2">{item.etnia}</td>
                              <td className="px-3 py-2 font-medium">{item.resguardo}</td>
                              <td className="px-3 py-2">{item.subregion}</td>
                              <td className="px-3 py-2">{item.municipio}</td>
                              <td className="px-3 py-2">{item.comunidad}</td>
                              <td className="px-3 py-2 text-right">{item.personas.toLocaleString("es-CO")}</td>
                              <td className="px-3 py-2 text-right">{item.familias.toLocaleString("es-CO")}</td>
                              <td className="px-3 py-2">
                                <div className="flex justify-center gap-1">
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    className="h-7 w-7 text-[#3561ab] hover:bg-[#3561ab]/10"
                                    onClick={() => {
                                      setEditingRecord(item);
                                      setShowRecordModal(true);
                                    }}
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </Button>
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    className="h-7 w-7 text-red-500 hover:bg-red-50"
                                    onClick={() => handleDeleteRecord(item.id)}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Tab: Configuracion */}
              <TabsContent value="config">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-[#018d38] text-base">Configuracion del Visor</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Titulo Principal</Label>
                        <Input
                          value={config.titulo}
                          onChange={(e) => setConfig({ ...config, titulo: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Subtitulo</Label>
                        <Input
                          value={config.subtitulo}
                          onChange={(e) => setConfig({ ...config, subtitulo: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Nota Metodologica</Label>
                      <Textarea
                        value={config.notaMetodologica}
                        onChange={(e) => setConfig({ ...config, notaMetodologica: e.target.value })}
                        rows={3}
                      />
                    </div>
                    <div className="flex flex-wrap gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={config.mostrarMapa}
                          onChange={(e) => setConfig({ ...config, mostrarMapa: e.target.checked })}
                          className="w-4 h-4 accent-[#018d38]"
                        />
                        Mostrar Mapa
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={config.mostrarGraficos}
                          onChange={(e) => setConfig({ ...config, mostrarGraficos: e.target.checked })}
                          className="w-4 h-4 accent-[#018d38]"
                        />
                        Mostrar Graficos
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={config.mostrarTabla}
                          onChange={(e) => setConfig({ ...config, mostrarTabla: e.target.checked })}
                          className="w-4 h-4 accent-[#018d38]"
                        />
                        Mostrar Tabla
                      </label>
                    </div>
                    <Button className="bg-gradient-to-r from-[#018d38] to-[#0b5640]" onClick={() => showToast("Configuracion guardada", "success")}>
                      <Save className="h-4 w-4 mr-2" />
                      Guardar Configuracion
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Tab: Administradores */}
              <TabsContent value="administradores">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-[#018d38] text-base">Administradores</CardTitle>
                      <span className="text-sm text-slate-500">Guardados en el navegador</span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-slate-600">
                      Aquí puedes crear nuevos administradores para el visor. Los usuarios se almacenan en localStorage y permanecen en este navegador.
                    </p>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-[#018d38] text-white">
                            <th className="px-3 py-2 text-left">Usuario</th>
                            <th className="px-3 py-2 text-right">Acciones</th>
                          </tr>
                        </thead>
                        <tbody>
                          {adminUsers.map((admin, index) => (
                            <tr key={admin.username} className={index % 2 === 0 ? "bg-green-50" : "bg-white"}>
                              <td className="px-3 py-2">{admin.username}</td>
                              <td className="px-3 py-2 text-right">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-red-500 hover:bg-red-50"
                                  onClick={() => handleDeleteAdmin(admin.username)}
                                  disabled={adminUsers.length <= 1}
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Eliminar
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                      <div className="space-y-2">
                        <Label htmlFor="new-admin-username">Nuevo usuario</Label>
                        <Input
                          id="new-admin-username"
                          value={newAdminUsername}
                          onChange={(e) => setNewAdminUsername(e.target.value)}
                          placeholder="Nombre de usuario"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="new-admin-password">Contraseña</Label>
                        <Input
                          id="new-admin-password"
                          type="password"
                          value={newAdminPassword}
                          onChange={(e) => setNewAdminPassword(e.target.value)}
                          placeholder="Contraseña"
                        />
                      </div>
                      <div className="space-y-2">
                        <Button
                          className="w-full bg-gradient-to-r from-[#018d38] to-[#0b5640]"
                          onClick={handleAddAdmin}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Agregar Administrador
                        </Button>
                      </div>
                    </div>
                    {newAdminError && (
                      <p className="text-sm text-red-600">{newAdminError}</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Tab: Vista Previa */}
              <TabsContent value="preview">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-[#018d38] text-base">Vista Previa para Visitantes</CardTitle>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-slate-600">Ver:</span>
                        <Select value={previewMode} onValueChange={(v) => setPreviewMode(v as "published" | "draft")}>
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="draft">Borrador</SelectItem>
                            <SelectItem value="published">Publicado</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {previewMode === "published" && !isPublished ? (
                      <div className="text-center py-8 text-slate-500">
                        <Eye className="h-12 w-12 mx-auto mb-3 opacity-30" />
                        <p>No hay datos publicados</p>
                        <p className="text-sm">Los visitantes veran este mensaje</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-4 gap-3">
                        {[
                          { label: "Poblacion", value: indicadores.totalPoblacion },
                          { label: "Familias", value: indicadores.totalFamilias },
                          { label: "Resguardos", value: indicadores.numeroResguardos },
                          { label: "Area (Has)", value: indicadores.areaTotal },
                        ].map((kpi) => (
                          <div key={kpi.label} className="bg-gradient-to-br from-[#018d38] to-[#0b5640] text-white p-3 rounded-lg text-center">
                            <span className="text-xs opacity-80">{kpi.label}</span>
                            <p className="text-xl font-bold">{kpi.value.toLocaleString("es-CO")}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      )}

      {/* Contenido principal - Vista de datos */}
      {(!isAdmin || (isAdmin && datosActivos.length > 0)) && datosActivos.length > 0 ? (
        <main className="container mx-auto px-4 py-6">
          {/* Filtros */}
          <Card className="mb-6 border-l-4 border-l-[#018d38]">
            <CardHeader className="pb-3">
              <CardTitle className="text-[#018d38] flex items-center gap-2 text-base">
                <Filter className="h-5 w-5" />
                Filtros de Consulta
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Etnia</label>
                  <Select value={filtroEtnia} onValueChange={setFiltroEtnia}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar etnia" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Todas">Todas las etnias</SelectItem>
                      {etnias.map((etnia) => (
                        <SelectItem key={etnia} value={etnia}>{etnia}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Subregion</label>
                  <Select
                    value={filtroSubregion}
                    onValueChange={(value) => {
                      setFiltroSubregion(value);
                      setFiltroMunicipio("Todos");
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar subregion" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Todas">Todas las subregiones</SelectItem>
                      {subregiones.map((sub) => (
                        <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Municipio</label>
                  <Select value={filtroMunicipio} onValueChange={setFiltroMunicipio}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar municipio" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Todos">Todos los municipios</SelectItem>
                      {municipiosDisponibles.map((mun) => (
                        <SelectItem key={mun} value={mun}>{mun}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end gap-2">
                  <Button
                    variant="outline"
                    onClick={resetearFiltros}
                    className="flex-1 border-[#018d38] text-[#018d38] hover:bg-[#018d38] hover:text-white"
                  >
                    Limpiar
                  </Button>
                  <Button
                    onClick={handleExportar}
                    disabled={isExporting}
                    className="flex-1 bg-[#3af9a2] hover:bg-[#3af9a2]/80 text-[#0b5640]"
                  >
                    {isExporting ? "Exportando..." : (
                      <>
                        <FileSpreadsheet className="h-4 w-4 mr-2" />
                        Excel
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tarjetas de Indicadores */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-6">
            <Card className="bg-gradient-to-br from-[#018d38] to-[#0b5640] text-white">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="h-4 w-4 text-[#3af9a2]" />
                  <span className="text-xs text-[#3af9a2] uppercase tracking-wide">Total Poblacion</span>
                </div>
                <p className="text-2xl font-bold">{indicadores.totalPoblacion.toLocaleString("es-CO")}</p>
              </CardContent>
            </Card>

            <Card className="bg-[#0b5640] text-white">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-4 w-4 text-[#3af9a2]" />
                  <span className="text-xs text-[#3af9a2] uppercase tracking-wide">Poblacion 2025</span>
                </div>
                <p className="text-2xl font-bold">{indicadores.poblacion2025.toLocaleString("es-CO")}</p>
              </CardContent>
            </Card>

            <Card className="bg-[#3561ab] text-white">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Home className="h-4 w-4 text-[#8fcaf0]" />
                  <span className="text-xs text-[#8fcaf0] uppercase tracking-wide">Total Familias</span>
                </div>
                <p className="text-2xl font-bold">{indicadores.totalFamilias.toLocaleString("es-CO")}</p>
              </CardContent>
            </Card>

            <Card className="bg-[#f28e18] text-white">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Home className="h-4 w-4 text-white/80" />
                  <span className="text-xs text-white/80 uppercase tracking-wide">Familias 2025</span>
                </div>
                <p className="text-2xl font-bold">{indicadores.familias2025.toLocaleString("es-CO")}</p>
              </CardContent>
            </Card>

            <Card className="bg-[#8b4a97] text-white">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="h-4 w-4 text-white/80" />
                  <span className="text-xs text-white/80 uppercase tracking-wide">Resguardos</span>
                </div>
                <p className="text-2xl font-bold">{indicadores.numeroResguardos}</p>
              </CardContent>
            </Card>

            <Card className="bg-[#b0942b] text-white">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <LandPlot className="h-4 w-4 text-white/80" />
                  <span className="text-xs text-white/80 uppercase tracking-wide">Area (Has)</span>
                </div>
                <p className="text-2xl font-bold">{indicadores.areaTotal.toLocaleString("es-CO")}</p>
              </CardContent>
            </Card>
          </div>

          {/* Mapa y Grafico de Subregiones */}
          {config.mostrarMapa && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Card className="border-t-4 border-t-[#018d38]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-[#018d38] text-base flex items-center gap-2">
                    <Map className="h-5 w-5" />
                    Mapa de Poblacion Indigena por Subregion
                  </CardTitle>
                  <p className="text-xs text-slate-500">Haz clic en una subregion para filtrar</p>
                </CardHeader>
                <CardContent>
                  <MapaAntioquia
                    datos={datosParaMapa}
                    subregionSeleccionada={filtroSubregion}
                    onSelectSubregion={handleSelectSubregionMapa}
                  />
                </CardContent>
              </Card>

              <Card className="border-t-4 border-t-[#3af9a2]">
                <CardHeader>
                  <CardTitle className="text-[#018d38] text-base">Distribucion por Subregion</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={datosAgrupados.porSubregion} layout="vertical" margin={{ left: 80, right: 20, top: 10, bottom: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis type="number" tick={{ fontSize: 11 }} />
                        <YAxis type="category" dataKey="subregion" tick={{ fontSize: 11 }} width={75} />
                        <Tooltip formatter={(value: number) => value.toLocaleString("es-CO")} />
                        <Legend />
                        <Bar dataKey="personas" name="Total Personas" fill="#018d38" radius={[0, 4, 4, 0]} />
                        <Bar dataKey="personas2025" name="Personas 2025" fill="#3af9a2" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Graficos de Etnias */}
          {config.mostrarGraficos && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Card className="border-t-4 border-t-[#018d38]">
                <CardHeader>
                  <CardTitle className="text-[#018d38] text-base">Poblacion por Etnia</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={datosAgrupados.porEtnia} layout="vertical" margin={{ left: 100, right: 20, top: 10, bottom: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis type="number" tick={{ fontSize: 11 }} />
                        <YAxis type="category" dataKey="etnia" tick={{ fontSize: 11 }} width={95} />
                        <Tooltip formatter={(value: number) => value.toLocaleString("es-CO")} />
                        <Legend />
                        <Bar dataKey="personas" name="Total Personas" fill="#018d38" radius={[0, 4, 4, 0]} />
                        <Bar dataKey="personas2025" name="Personas 2025" fill="#0b5640" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-t-4 border-t-[#3561ab]">
                <CardHeader>
                  <CardTitle className="text-[#018d38] text-base">Familias por Etnia</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={datosAgrupados.porEtnia}
                          dataKey="familias"
                          nameKey="etnia"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          label={({ etnia, percent }) => `${etnia}: ${(percent * 100).toFixed(0)}%`}
                          labelLine={{ stroke: "#64748B" }}
                        >
                          {datosAgrupados.porEtnia.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORES_GRAFICO[index % COLORES_GRAFICO.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => value.toLocaleString("es-CO") + " familias"} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Tabla de Datos */}
          {config.mostrarTabla && (
            <Card className="border-t-4 border-t-[#018d38]">
              <CardHeader>
                <CardTitle className="text-[#018d38] text-base">Detalle de Resguardos Indigenas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[#018d38] text-white">
                        <th className="px-3 py-2 text-left font-semibold">Etnia</th>
                        <th className="px-3 py-2 text-left font-semibold">Resguardo</th>
                        <th className="px-3 py-2 text-left font-semibold">Subregion</th>
                        <th className="px-3 py-2 text-left font-semibold">Municipio</th>
                        <th className="px-3 py-2 text-right font-semibold">Familias</th>
                        <th className="px-3 py-2 text-right font-semibold">Personas</th>
                        <th className="px-3 py-2 text-right font-semibold">Area (Has)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {datosFiltrados.map((item, idx) => (
                        <tr key={item.id} className={idx % 2 === 0 ? "bg-green-50" : "bg-white"}>
                          <td className="px-3 py-2 text-slate-700">{item.etnia}</td>
                          <td className="px-3 py-2 text-slate-700 font-medium">{item.resguardo}</td>
                          <td className="px-3 py-2 text-slate-600">{item.subregion}</td>
                          <td className="px-3 py-2 text-slate-600">{item.municipio}</td>
                          <td className="px-3 py-2 text-right text-slate-700">{item.familias.toLocaleString("es-CO")}</td>
                          <td className="px-3 py-2 text-right text-slate-700 font-medium">{item.personas.toLocaleString("es-CO")}</td>
                          <td className="px-3 py-2 text-right text-slate-600">{item.areaHas.toLocaleString("es-CO")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Nota metodologica */}
          <Card className="mt-6 bg-green-50 border-l-4 border-l-[#b0942b]">
            <CardContent className="py-4">
              <p className="text-sm text-slate-600">
                <span className="font-semibold text-[#018d38]">Nota metodologica:</span> {config.notaMetodologica}
              </p>
            </CardContent>
          </Card>
        </main>
      ) : (
        <main className="container mx-auto px-4 py-16">
          <div className="text-center text-slate-500">
            <Database className="h-16 w-16 mx-auto mb-4 opacity-30" />
            <h3 className="text-xl font-medium text-slate-600 mb-2">No hay datos disponibles</h3>
            <p>Los datos aun no han sido publicados por el administrador.</p>
          </div>
        </main>
      )}

      {/* Footer */}
      <footer className="bg-gradient-to-r from-[#018d38] to-[#0b5640] text-white py-4 mt-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm">Gobernacion de Antioquia - Secretaria de Inclusion Social y Familia</p>
          <p className="text-xs text-[#3af9a2] mt-1">Gerencia Indigena | www.antioquia.gov.co</p>
        </div>
      </footer>
    </div>
  );
}

// Componente Modal para agregar/editar registros
function RecordModal({
  open,
  onClose,
  record,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  record: RegistroIndigena | null;
  onSave: (record: RegistroIndigena) => void;
}) {
  const [form, setForm] = useState<RegistroIndigena>({
    id: 0,
    etnia: "",
    subregion: "",
    municipio: "",
    comunidad: "",
    resguardo: "",
    personas: 0,
    personas2025: 0,
    familias: 0,
    familias2025: 0,
    areaHas: 0,
    acuerdoResolucion: "",
    fechaActualizacion: "",
    observaciones: "",
  });

  useEffect(() => {
    if (record) {
      setForm(record);
    } else {
      setForm({
        id: 0,
        etnia: "",
        subregion: "",
        municipio: "",
        comunidad: "",
        resguardo: "",
        personas: 0,
        personas2025: 0,
        familias: 0,
        familias2025: 0,
        areaHas: 0,
        acuerdoResolucion: "",
        fechaActualizacion: "",
        observaciones: "",
      });
    }
  }, [record, open]);

  const handleSubmit = () => {
    if (!form.etnia || !form.resguardo || !form.subregion || !form.municipio || !form.comunidad) {
      return;
    }
    onSave(form);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-[#018d38]">
            {record ? "Editar Registro" : "Agregar Nuevo Registro"}
          </DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-4">
          <div className="space-y-2">
            <Label>Etnia *</Label>
            <Input value={form.etnia} onChange={(e) => setForm({ ...form, etnia: e.target.value })} placeholder="Ej: Embera" />
          </div>
          <div className="space-y-2">
            <Label>Resguardo *</Label>
            <Input value={form.resguardo} onChange={(e) => setForm({ ...form, resguardo: e.target.value })} placeholder="Nombre del resguardo" />
          </div>
          <div className="space-y-2">
            <Label>Subregion *</Label>
            <Select value={form.subregion} onValueChange={(v) => setForm({ ...form, subregion: v })}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar" />
              </SelectTrigger>
              <SelectContent>
                {subregiones.map((sub) => (
                  <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Municipio *</Label>
            <Input value={form.municipio} onChange={(e) => setForm({ ...form, municipio: e.target.value })} placeholder="Nombre del municipio" />
          </div>
          <div className="space-y-2">
            <Label>Comunidad *</Label>
            <Input value={form.comunidad} onChange={(e) => setForm({ ...form, comunidad: e.target.value })} placeholder="Nombre de la comunidad" />
          </div>
          <div className="space-y-2">
            <Label>Personas</Label>
            <Input type="number" value={form.personas} onChange={(e) => setForm({ ...form, personas: parseInt(e.target.value) || 0 })} />
          </div>
          <div className="space-y-2">
            <Label>Personas 2025</Label>
            <Input type="number" value={form.personas2025} onChange={(e) => setForm({ ...form, personas2025: parseInt(e.target.value) || 0 })} />
          </div>
          <div className="space-y-2">
            <Label>Familias</Label>
            <Input type="number" value={form.familias} onChange={(e) => setForm({ ...form, familias: parseInt(e.target.value) || 0 })} />
          </div>
          <div className="space-y-2">
            <Label>Familias 2025</Label>
            <Input type="number" value={form.familias2025} onChange={(e) => setForm({ ...form, familias2025: parseInt(e.target.value) || 0 })} />
          </div>
          <div className="space-y-2">
            <Label>Area (Has)</Label>
            <Input type="number" value={form.areaHas} onChange={(e) => setForm({ ...form, areaHas: parseFloat(e.target.value) || 0 })} />
          </div>
          <div className="space-y-2">
            <Label>Acuerdo/Resolucion</Label>
            <Input value={form.acuerdoResolucion} onChange={(e) => setForm({ ...form, acuerdoResolucion: e.target.value })} placeholder="Ej: Resolución 045 de 2018" />
          </div>
          <div className="space-y-2">
            <Label>Fecha Actualizacion</Label>
            <Input type="date" value={form.fechaActualizacion} onChange={(e) => setForm({ ...form, fechaActualizacion: e.target.value })} />
          </div>
          <div className="space-y-2 col-span-2">
            <Label>Observaciones</Label>
            <Textarea value={form.observaciones} onChange={(e) => setForm({ ...form, observaciones: e.target.value })} placeholder="Observaciones adicionales" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSubmit} className="bg-gradient-to-r from-[#018d38] to-[#0b5640]">
            <Save className="h-4 w-4 mr-2" />
            {record ? "Guardar Cambios" : "Agregar Registro"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
