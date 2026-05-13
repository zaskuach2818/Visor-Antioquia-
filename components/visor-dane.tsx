"use client";

import { useState, useMemo } from "react";
import {
  poblacionIndigenaData,
  etnias,
  subregiones,
  municipios,
} from "@/lib/data";
import { exportarExcelDANE } from "@/lib/excel-export";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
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
} from "recharts";
import {
  Users,
  Home,
  MapPin,
  LandPlot,
  TrendingUp,
  Download,
  Filter,
  FileSpreadsheet,
} from "lucide-react";

const COLORES_GRAFICO = [
  "#1A365D",
  "#2B6CB0",
  "#4299E1",
  "#38A169",
  "#DD6B20",
  "#805AD5",
];

export function VisorDANE() {
  const [filtroEtnia, setFiltroEtnia] = useState("Todas");
  const [filtroSubregion, setFiltroSubregion] = useState("Todas");
  const [filtroMunicipio, setFiltroMunicipio] = useState("Todos");
  const [isExporting, setIsExporting] = useState(false);

  // Datos filtrados
  const datosFiltrados = useMemo(() => {
    return poblacionIndigenaData.filter((item) => {
      const matchEtnia =
        filtroEtnia === "Todas" || item.etnia === filtroEtnia;
      const matchSubregion =
        filtroSubregion === "Todas" || item.subregion === filtroSubregion;
      const matchMunicipio =
        filtroMunicipio === "Todos" || item.municipio === filtroMunicipio;
      return matchEtnia && matchSubregion && matchMunicipio;
    });
  }, [filtroEtnia, filtroSubregion, filtroMunicipio]);

  // Municipios disponibles según subregión
  const municipiosDisponibles = useMemo(() => {
    if (filtroSubregion === "Todas") return municipios;
    return [
      ...new Set(
        poblacionIndigenaData
          .filter((d) => d.subregion === filtroSubregion)
          .map((d) => d.municipio)
      ),
    ];
  }, [filtroSubregion]);

  // Indicadores
  const indicadores = useMemo(() => {
    const totalPoblacion = datosFiltrados.reduce(
      (sum, item) => sum + item.personas,
      0
    );
    const poblacion2025 = datosFiltrados.reduce(
      (sum, item) => sum + item.personas2025,
      0
    );
    const totalFamilias = datosFiltrados.reduce(
      (sum, item) => sum + item.familias,
      0
    );
    const familias2025 = datosFiltrados.reduce(
      (sum, item) => sum + item.familias2025,
      0
    );
    const numeroResguardos = datosFiltrados.length;
    const areaTotal = datosFiltrados.reduce(
      (sum, item) => sum + item.areaHas,
      0
    );

    return {
      totalPoblacion,
      poblacion2025,
      totalFamilias,
      familias2025,
      numeroResguardos,
      areaTotal,
    };
  }, [datosFiltrados]);

  // Datos agrupados para gráficos
  const datosAgrupados = useMemo(() => {
    // Por etnia
    const porEtnia = etnias.map((etnia) => {
      const items = datosFiltrados.filter((d) => d.etnia === etnia);
      return {
        etnia,
        personas: items.reduce((sum, item) => sum + item.personas, 0),
        personas2025: items.reduce((sum, item) => sum + item.personas2025, 0),
        familias: items.reduce((sum, item) => sum + item.familias, 0),
      };
    }).filter((d) => d.personas > 0);

    // Por subregión
    const porSubregion = subregiones.map((subregion) => {
      const items = datosFiltrados.filter((d) => d.subregion === subregion);
      return {
        subregion,
        personas: items.reduce((sum, item) => sum + item.personas, 0),
        personas2025: items.reduce((sum, item) => sum + item.personas2025, 0),
      };
    }).filter((d) => d.personas > 0);

    return { porEtnia, porSubregion };
  }, [datosFiltrados]);

  // Función para exportar
  const handleExportar = async () => {
    setIsExporting(true);
    try {
      await exportarExcelDANE(
        datosFiltrados,
        indicadores,
        datosAgrupados,
        {
          etnia: filtroEtnia,
          subregion: filtroSubregion,
          municipio: filtroMunicipio,
        }
      );
    } catch (error) {
      console.error("Error al exportar:", error);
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

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header Institucional */}
      <header className="bg-[#1A365D] text-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold tracking-wide">
                DEPARTAMENTO ADMINISTRATIVO NACIONAL DE ESTADÍSTICA
              </h1>
              <p className="text-blue-200 text-sm mt-1">DANE - Colombia</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-blue-200">Visor Estadístico</p>
              <p className="text-xs text-blue-300">Población Indígena 2018-2025</p>
            </div>
          </div>
        </div>
      </header>

      {/* Barra de título */}
      <div className="bg-[#2B6CB0] text-white py-3">
        <div className="container mx-auto px-4">
          <h2 className="text-lg font-semibold text-center">
            VISOR ESTADÍSTICO DE POBLACIÓN INDÍGENA
          </h2>
          <p className="text-center text-blue-100 text-sm">
            Etnias y Pueblos Indígenas | Información Censal Oficial
          </p>
        </div>
      </div>

      <main className="container mx-auto px-4 py-6">
        {/* Filtros */}
        <Card className="mb-6 border-l-4 border-l-[#1A365D]">
          <CardHeader className="pb-3">
            <CardTitle className="text-[#1A365D] flex items-center gap-2 text-base">
              <Filter className="h-5 w-5" />
              Segmentadores de Datos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Etnia
                </label>
                <Select value={filtroEtnia} onValueChange={setFiltroEtnia}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar etnia" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Todas">Todas las etnias</SelectItem>
                    {etnias.map((etnia) => (
                      <SelectItem key={etnia} value={etnia}>
                        {etnia}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Subregión
                </label>
                <Select
                  value={filtroSubregion}
                  onValueChange={(value) => {
                    setFiltroSubregion(value);
                    setFiltroMunicipio("Todos");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar subregión" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Todas">Todas las subregiones</SelectItem>
                    {subregiones.map((sub) => (
                      <SelectItem key={sub} value={sub}>
                        {sub}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Municipio
                </label>
                <Select
                  value={filtroMunicipio}
                  onValueChange={setFiltroMunicipio}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar municipio" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Todos">Todos los municipios</SelectItem>
                    {municipiosDisponibles.map((mun) => (
                      <SelectItem key={mun} value={mun}>
                        {mun}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end gap-2">
                <Button
                  variant="outline"
                  onClick={resetearFiltros}
                  className="flex-1"
                >
                  Limpiar
                </Button>
                <Button
                  onClick={handleExportar}
                  disabled={isExporting}
                  className="flex-1 bg-[#38A169] hover:bg-[#2F855A]"
                >
                  {isExporting ? (
                    "Exportando..."
                  ) : (
                    <>
                      <FileSpreadsheet className="h-4 w-4 mr-2" />
                      Excel DANE
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tarjetas de Indicadores */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-6">
          <Card className="bg-[#1A365D] text-white">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-4 w-4 text-blue-200" />
                <span className="text-xs text-blue-200 uppercase tracking-wide">
                  Total Población
                </span>
              </div>
              <p className="text-2xl font-bold">
                {indicadores.totalPoblacion.toLocaleString("es-CO")}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[#38A169] text-white">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-4 w-4 text-green-200" />
                <span className="text-xs text-green-200 uppercase tracking-wide">
                  Población 2025
                </span>
              </div>
              <p className="text-2xl font-bold">
                {indicadores.poblacion2025.toLocaleString("es-CO")}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[#2B6CB0] text-white">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Home className="h-4 w-4 text-blue-200" />
                <span className="text-xs text-blue-200 uppercase tracking-wide">
                  Total Familias
                </span>
              </div>
              <p className="text-2xl font-bold">
                {indicadores.totalFamilias.toLocaleString("es-CO")}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[#4299E1] text-white">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Home className="h-4 w-4 text-blue-100" />
                <span className="text-xs text-blue-100 uppercase tracking-wide">
                  Familias 2025
                </span>
              </div>
              <p className="text-2xl font-bold">
                {indicadores.familias2025.toLocaleString("es-CO")}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[#DD6B20] text-white">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="h-4 w-4 text-orange-200" />
                <span className="text-xs text-orange-200 uppercase tracking-wide">
                  Resguardos
                </span>
              </div>
              <p className="text-2xl font-bold">
                {indicadores.numeroResguardos}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[#1A365D] text-white">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <LandPlot className="h-4 w-4 text-blue-200" />
                <span className="text-xs text-blue-200 uppercase tracking-wide">
                  Área (Has)
                </span>
              </div>
              <p className="text-2xl font-bold">
                {indicadores.areaTotal.toLocaleString("es-CO")}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Gráfico: Población por Etnia */}
          <Card className="border-t-4 border-t-[#1A365D]">
            <CardHeader>
              <CardTitle className="text-[#1A365D] text-base">
                Población por Etnia
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={datosAgrupados.porEtnia}
                    layout="vertical"
                    margin={{ left: 80, right: 20, top: 10, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis
                      type="category"
                      dataKey="etnia"
                      tick={{ fontSize: 11 }}
                      width={75}
                    />
                    <Tooltip
                      formatter={(value: number) =>
                        value.toLocaleString("es-CO")
                      }
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid #E2E8F0",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                    <Bar
                      dataKey="personas"
                      name="Total Personas"
                      fill="#1A365D"
                      radius={[0, 4, 4, 0]}
                    />
                    <Bar
                      dataKey="personas2025"
                      name="Personas 2025"
                      fill="#38A169"
                      radius={[0, 4, 4, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Gráfico: Familias por Etnia */}
          <Card className="border-t-4 border-t-[#2B6CB0]">
            <CardHeader>
              <CardTitle className="text-[#1A365D] text-base">
                Familias por Etnia
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={datosAgrupados.porEtnia}
                    margin={{ left: 20, right: 20, top: 10, bottom: 40 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis
                      dataKey="etnia"
                      tick={{ fontSize: 10, angle: -45, textAnchor: "end" }}
                      height={60}
                    />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      formatter={(value: number) =>
                        value.toLocaleString("es-CO")
                      }
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid #E2E8F0",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar dataKey="familias" name="Total Familias" radius={[4, 4, 0, 0]}>
                      {datosAgrupados.porEtnia.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORES_GRAFICO[index % COLORES_GRAFICO.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Gráfico: Población por Subregión */}
          <Card className="border-t-4 border-t-[#38A169]">
            <CardHeader>
              <CardTitle className="text-[#1A365D] text-base">
                Población por Subregión
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={datosAgrupados.porSubregion}
                    layout="vertical"
                    margin={{ left: 70, right: 20, top: 10, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis
                      type="category"
                      dataKey="subregion"
                      tick={{ fontSize: 11 }}
                      width={65}
                    />
                    <Tooltip
                      formatter={(value: number) =>
                        value.toLocaleString("es-CO")
                      }
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid #E2E8F0",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                    <Bar
                      dataKey="personas"
                      name="Total Personas"
                      fill="#2B6CB0"
                      radius={[0, 4, 4, 0]}
                    />
                    <Bar
                      dataKey="personas2025"
                      name="Personas 2025"
                      fill="#4299E1"
                      radius={[0, 4, 4, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Gráfico: Comparativo Total vs 2025 */}
          <Card className="border-t-4 border-t-[#DD6B20]">
            <CardHeader>
              <CardTitle className="text-[#1A365D] text-base">
                Comparativo: Total vs Proyección 2025
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      {
                        categoria: "Población",
                        total: indicadores.totalPoblacion,
                        año2025: indicadores.poblacion2025,
                      },
                      {
                        categoria: "Familias",
                        total: indicadores.totalFamilias,
                        año2025: indicadores.familias2025,
                      },
                    ]}
                    margin={{ left: 20, right: 20, top: 10, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="categoria" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      formatter={(value: number) =>
                        value.toLocaleString("es-CO")
                      }
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid #E2E8F0",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                    <Bar
                      dataKey="total"
                      name="Total Histórico"
                      fill="#1A365D"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="año2025"
                      name="Año 2025"
                      fill="#38A169"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabla de datos */}
        <Card className="border-t-4 border-t-[#1A365D]">
          <CardHeader>
            <CardTitle className="text-[#1A365D] text-base flex items-center justify-between">
              <span>Detalle por Resguardo</span>
              <span className="text-sm font-normal text-slate-500">
                {datosFiltrados.length} registros
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#1A365D] text-white">
                    <th className="px-3 py-2 text-left">Etnia</th>
                    <th className="px-3 py-2 text-left">Resguardo</th>
                    <th className="px-3 py-2 text-left">Subregión</th>
                    <th className="px-3 py-2 text-left">Municipio</th>                    <th className="px-3 py-2 text-left">Comunidad</th>                    <th className="px-3 py-2 text-right">Familias</th>
                    <th className="px-3 py-2 text-right">Personas</th>
                    <th className="px-3 py-2 text-right">Área (Has)</th>
                  </tr>
                </thead>
                <tbody>
                  {datosFiltrados.map((item, idx) => (
                    <tr
                      key={item.id}
                      className={`border-b border-slate-100 ${
                        idx % 2 === 0 ? "bg-slate-50" : "bg-white"
                      } hover:bg-blue-50 transition-colors`}
                    >
                      <td className="px-3 py-2 font-medium text-[#1A365D]">
                        {item.etnia}
                      </td>
                      <td className="px-3 py-2">{item.resguardo}</td>
                      <td className="px-3 py-2">{item.subregion}</td>
                      <td className="px-3 py-2">{item.municipio}</td>
                      <td className="px-3 py-2">{item.comunidad}</td>
                      <td className="px-3 py-2 text-right">
                        {item.familias.toLocaleString("es-CO")}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {item.personas.toLocaleString("es-CO")}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {item.areaHas.toLocaleString("es-CO")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Nota metodológica */}
        <Card className="mt-6 bg-slate-100 border-none">
          <CardContent className="py-4">
            <h4 className="font-semibold text-[#1A365D] mb-2 text-sm">
              Nota Metodológica
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Los datos presentados corresponden a información oficial de
              población indígena recopilada entre 2018-2025. Los
              datos marcados como &quot;preliminares&quot; están sujetos a revisión.
              Fuente: DANE - Dirección de Censos y Demografía.
            </p>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="bg-[#1A365D] text-white py-4 mt-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm">
            DANE Colombia | www.dane.gov.co | Todos los derechos reservados
          </p>
          <p className="text-xs text-blue-300 mt-1">
            Visor Estadístico de Población Indígena - Versión 1.0
          </p>
        </div>
      </footer>
    </div>
  );
}
