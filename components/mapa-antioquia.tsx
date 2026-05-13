"use client";

import { useMemo } from "react";

interface SubregionData {
  subregion: string;
  personas: number;
  resguardos: number;
}

interface MapaAntioquiaProps {
  datos: SubregionData[];
  subregionSeleccionada: string;
  onSelectSubregion: (subregion: string) => void;
}

// Coordenadas SVG simplificadas de las subregiones de Antioquia
const SUBREGIONES_PATH: Record<string, { path: string; center: { x: number; y: number }; label: string }> = {
  "Urabá": {
    path: "M 50 30 L 120 20 L 140 60 L 130 120 L 80 140 L 40 100 L 30 50 Z",
    center: { x: 85, y: 75 },
    label: "Urabá"
  },
  "Bajo Cauca": {
    path: "M 140 60 L 200 40 L 240 70 L 230 130 L 180 140 L 130 120 Z",
    center: { x: 185, y: 90 },
    label: "Bajo Cauca"
  },
  "Norte": {
    path: "M 80 140 L 130 120 L 180 140 L 190 180 L 150 210 L 100 200 L 80 160 Z",
    center: { x: 135, y: 165 },
    label: "Norte"
  },
  "Nordeste": {
    path: "M 180 140 L 230 130 L 270 160 L 260 220 L 210 230 L 190 180 Z",
    center: { x: 225, y: 180 },
    label: "Nordeste"
  },
  "Occidente": {
    path: "M 40 100 L 80 140 L 80 160 L 100 200 L 90 250 L 50 260 L 20 200 L 25 140 Z",
    center: { x: 60, y: 185 },
    label: "Occidente"
  },
  "Valle de Aburrá": {
    path: "M 100 200 L 150 210 L 160 250 L 140 280 L 100 270 L 90 250 Z",
    center: { x: 125, y: 245 },
    label: "Valle de Aburrá"
  },
  "Oriente": {
    path: "M 150 210 L 190 180 L 210 230 L 230 280 L 180 310 L 160 290 L 160 250 Z",
    center: { x: 190, y: 255 },
    label: "Oriente"
  },
  "Suroeste": {
    path: "M 50 260 L 90 250 L 100 270 L 140 280 L 130 330 L 100 360 L 60 340 L 40 300 Z",
    center: { x: 90, y: 305 },
    label: "Suroeste"
  },
  "Magdalena Medio": {
    path: "M 260 220 L 290 200 L 310 250 L 300 310 L 260 330 L 230 280 Z",
    center: { x: 275, y: 265 },
    label: "Magdalena Medio"
  }
};

// Colores institucionales Gobernacion de Antioquia
const COLORES = {
  verde1: "#006341",  // Verde oscuro principal
  verde2: "#00875A",  // Verde medio
  verde3: "#00A86B",  // Verde claro
  verde4: "#4CAF50",  // Verde suave
  dorado: "#D4AF37",  // Dorado/Oro
  gris: "#64748B",
  blanco: "#FFFFFF",
};

function getColorIntensidad(poblacion: number, maxPoblacion: number): string {
  if (poblacion === 0) return "#E5E7EB";
  const ratio = poblacion / maxPoblacion;
  if (ratio > 0.7) return COLORES.verde1;
  if (ratio > 0.5) return COLORES.verde2;
  if (ratio > 0.3) return COLORES.verde3;
  if (ratio > 0.1) return COLORES.verde4;
  return "#A7F3D0";
}

export function MapaAntioquia({ datos, subregionSeleccionada, onSelectSubregion }: MapaAntioquiaProps) {
  const maxPoblacion = useMemo(() => {
    return Math.max(...datos.map(d => d.personas), 1);
  }, [datos]);

  const datosMap = useMemo(() => {
    const map = new Map<string, SubregionData>();
    datos.forEach(d => map.set(d.subregion, d));
    return map;
  }, [datos]);

  return (
    <div className="relative w-full h-full min-h-[400px] flex flex-col">
      <div className="flex-1 relative">
        <svg
          viewBox="0 0 340 400"
          className="w-full h-full"
          style={{ maxHeight: "350px" }}
        >
          {/* Fondo */}
          <rect x="0" y="0" width="340" height="400" fill="#F0FDF4" rx="8" />
          
          {/* Titulo del mapa */}
          <text x="170" y="15" textAnchor="middle" className="text-xs font-bold" fill={COLORES.verde1}>
            MAPA DE SUBREGIONES
          </text>

          {/* Subregiones */}
          {Object.entries(SUBREGIONES_PATH).map(([subregion, { path, center, label }]) => {
            const data = datosMap.get(subregion);
            const poblacion = data?.personas || 0;
            const isSelected = subregionSeleccionada === subregion;
            const fillColor = isSelected 
              ? COLORES.dorado 
              : getColorIntensidad(poblacion, maxPoblacion);

            return (
              <g
                key={subregion}
                onClick={() => onSelectSubregion(subregionSeleccionada === subregion ? "Todas" : subregion)}
                className="cursor-pointer transition-all duration-200"
                style={{ filter: isSelected ? "drop-shadow(0 4px 6px rgba(0,0,0,0.3))" : undefined }}
              >
                <path
                  d={path}
                  fill={fillColor}
                  stroke={isSelected ? COLORES.verde1 : "#FFFFFF"}
                  strokeWidth={isSelected ? 3 : 1.5}
                  className="hover:opacity-80 transition-opacity"
                />
                {/* Label de la subregion */}
                <text
                  x={center.x}
                  y={center.y - 5}
                  textAnchor="middle"
                  className="text-[8px] font-semibold pointer-events-none"
                  fill={poblacion > maxPoblacion * 0.3 ? "#FFFFFF" : COLORES.verde1}
                >
                  {label}
                </text>
                {/* Poblacion */}
                {poblacion > 0 && (
                  <text
                    x={center.x}
                    y={center.y + 8}
                    textAnchor="middle"
                    className="text-[7px] pointer-events-none"
                    fill={poblacion > maxPoblacion * 0.3 ? "#E5E7EB" : COLORES.gris}
                  >
                    {poblacion.toLocaleString("es-CO")}
                  </text>
                )}
              </g>
            );
          })}

          {/* Brujula simplificada */}
          <g transform="translate(300, 50)">
            <circle cx="0" cy="0" r="15" fill="#FFFFFF" stroke={COLORES.verde1} strokeWidth="1" />
            <path d="M 0 -12 L 3 0 L 0 2 L -3 0 Z" fill={COLORES.verde1} />
            <path d="M 0 12 L 3 0 L 0 -2 L -3 0 Z" fill={COLORES.gris} />
            <text x="0" y="-5" textAnchor="middle" className="text-[6px] font-bold" fill={COLORES.verde1}>N</text>
          </g>
        </svg>
      </div>

      {/* Leyenda */}
      <div className="mt-2 px-2">
        <p className="text-[10px] font-semibold text-[#006341] mb-1">Poblacion Indigena:</p>
        <div className="flex items-center gap-1 flex-wrap">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: COLORES.verde1 }} />
            <span className="text-[9px] text-slate-600">Alta</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: COLORES.verde3 }} />
            <span className="text-[9px] text-slate-600">Media</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: "#A7F3D0" }} />
            <span className="text-[9px] text-slate-600">Baja</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-sm border" style={{ backgroundColor: COLORES.dorado }} />
            <span className="text-[9px] text-slate-600">Seleccionada</span>
          </div>
        </div>
      </div>
    </div>
  );
}
