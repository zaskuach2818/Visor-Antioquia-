import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import type { PoblacionIndigena } from './data';

interface Indicadores {
  totalPoblacion: number;
  poblacion2025: number;
  totalFamilias: number;
  familias2025: number;
  numeroResguardos: number;
  areaTotal: number;
}

interface DatosAgrupados {
  porEtnia: { etnia: string; personas: number; personas2025: number; familias: number }[];
  porSubregion: { subregion: string; personas: number; personas2025: number }[];
}

// Colores institucionales DANE
const COLORES = {
  azulOscuro: 'FF1A365D',      // Azul institucional oscuro
  azulMedio: 'FF2B6CB0',       // Azul medio
  azulClaro: 'FF4299E1',       // Azul claro
  grisOscuro: 'FF2D3748',      // Gris oscuro para texto
  grisMedio: 'FF718096',       // Gris medio
  grisClaro: 'FFE2E8F0',       // Gris claro para fondos
  blanco: 'FFFFFFFF',
  verde: 'FF38A169',           // Verde para indicadores positivos
  naranja: 'FFDD6B20',         // Naranja para alertas
  fondoTarjeta: 'FFF7FAFC',    // Fondo suave para tarjetas
};

export async function exportarExcelDANE(
  data: PoblacionIndigena[],
  indicadores: Indicadores,
  datosAgrupados: DatosAgrupados,
  filtros: { etnia: string; subregion: string; municipio: string }
) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Visor Estadístico - Estilo';
  workbook.created = new Date();

  // ===== HOJA PRINCIPAL: VISOR =====
  const visor = workbook.addWorksheet('VISOR ESTADÍSTICO', {
    properties: { tabColor: { argb: COLORES.azulOscuro } },
    views: [{ showGridLines: false }]
  });

  // Configurar anchos de columna
  visor.columns = [
    { width: 3 },   // A - margen
    { width: 18 },  // B
    { width: 18 },  // C
    { width: 18 },  // D
    { width: 18 },  // E
    { width: 18 },  // F
    { width: 18 },  // G
    { width: 18 },  // H
    { width: 18 },  // I
    { width: 18 },  // J
    { width: 18 },  // K
    { width: 3 },   // L - margen
  ];

  // ===== ENCABEZADO INSTITUCIONAL =====
  // Fila 1-2: Espacio superior
  visor.getRow(1).height = 10;
  visor.getRow(2).height = 10;

  // Fila 3-4: Título principal
  visor.mergeCells('B3:K3');
  const tituloCell = visor.getCell('B3');
  tituloCell.value = 'DEPARTAMENTO ADMINISTRATIVO NACIONAL DE ESTADÍSTICA - DANE';
  tituloCell.font = { name: 'Arial', size: 14, bold: true, color: { argb: COLORES.blanco } };
  tituloCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.azulOscuro } };
  tituloCell.alignment = { horizontal: 'center', vertical: 'middle' };
  visor.getRow(3).height = 35;

  visor.mergeCells('B4:K4');
  const subtituloCell = visor.getCell('B4');
  subtituloCell.value = 'VISOR ESTADÍSTICO DE POBLACIÓN INDÍGENA';
  subtituloCell.font = { name: 'Arial', size: 12, bold: true, color: { argb: COLORES.blanco } };
  subtituloCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.azulMedio } };
  subtituloCell.alignment = { horizontal: 'center', vertical: 'middle' };
  visor.getRow(4).height = 28;

  // Fila 5: Subtítulo con periodo
  visor.mergeCells('B5:K5');
  const periodoCell = visor.getCell('B5');
  periodoCell.value = 'Información de Etnias y Pueblos Indígenas | Periodo: 2018-2025';
  periodoCell.font = { name: 'Arial', size: 10, italic: true, color: { argb: COLORES.grisOscuro } };
  periodoCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.grisClaro } };
  periodoCell.alignment = { horizontal: 'center', vertical: 'middle' };
  visor.getRow(5).height = 22;

  // Fila 6: Espacio
  visor.getRow(6).height = 15;

  // ===== FILTROS APLICADOS =====
  visor.mergeCells('B7:K7');
  const filtrosHeader = visor.getCell('B7');
  filtrosHeader.value = '📊 FILTROS APLICADOS';
  filtrosHeader.font = { name: 'Arial', size: 10, bold: true, color: { argb: COLORES.azulOscuro } };
  filtrosHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F4F8' } };
  filtrosHeader.alignment = { horizontal: 'left', vertical: 'middle' };
  visor.getRow(7).height = 24;

  // Mostrar filtros
  visor.mergeCells('B8:D8');
  visor.getCell('B8').value = `Etnia: ${filtros.etnia}`;
  visor.getCell('B8').font = { name: 'Arial', size: 9, color: { argb: COLORES.grisOscuro } };

  visor.mergeCells('E8:G8');
  visor.getCell('E8').value = `Subregión: ${filtros.subregion}`;
  visor.getCell('E8').font = { name: 'Arial', size: 9, color: { argb: COLORES.grisOscuro } };

  visor.mergeCells('H8:K8');
  visor.getCell('H8').value = `Municipio: ${filtros.municipio}`;
  visor.getCell('H8').font = { name: 'Arial', size: 9, color: { argb: COLORES.grisOscuro } };

  visor.getRow(8).height = 20;

  // Fila 9: Espacio
  visor.getRow(9).height = 15;

  // ===== TARJETAS DE INDICADORES =====
  visor.mergeCells('B10:K10');
  const indicadoresHeader = visor.getCell('B10');
  indicadoresHeader.value = '📈 INDICADORES PRINCIPALES';
  indicadoresHeader.font = { name: 'Arial', size: 11, bold: true, color: { argb: COLORES.azulOscuro } };
  indicadoresHeader.alignment = { horizontal: 'left', vertical: 'middle' };
  visor.getRow(10).height = 26;

  // Fila 11-14: Tarjetas de indicadores (primera fila de tarjetas)
  const tarjetas = [
    { label: 'TOTAL POBLACIÓN', value: indicadores.totalPoblacion.toLocaleString('es-CO'), col: 'B', endCol: 'C', color: COLORES.azulOscuro },
    { label: 'POBLACIÓN 2025', value: indicadores.poblacion2025.toLocaleString('es-CO'), col: 'D', endCol: 'E', color: COLORES.verde },
    { label: 'TOTAL FAMILIAS', value: indicadores.totalFamilias.toLocaleString('es-CO'), col: 'F', endCol: 'G', color: COLORES.azulMedio },
    { label: 'FAMILIAS 2025', value: indicadores.familias2025.toLocaleString('es-CO'), col: 'H', endCol: 'I', color: COLORES.azulClaro },
  ];

  tarjetas.forEach((tarjeta) => {
    // Merge para el label
    visor.mergeCells(`${tarjeta.col}11:${tarjeta.endCol}11`);
    const labelCell = visor.getCell(`${tarjeta.col}11`);
    labelCell.value = tarjeta.label;
    labelCell.font = { name: 'Arial', size: 8, bold: true, color: { argb: COLORES.blanco } };
    labelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: tarjeta.color } };
    labelCell.alignment = { horizontal: 'center', vertical: 'middle' };
    labelCell.border = {
      top: { style: 'thin', color: { argb: tarjeta.color } },
      left: { style: 'thin', color: { argb: tarjeta.color } },
      right: { style: 'thin', color: { argb: tarjeta.color } },
    };

    // Merge para el valor
    visor.mergeCells(`${tarjeta.col}12:${tarjeta.endCol}13`);
    const valueCell = visor.getCell(`${tarjeta.col}12`);
    valueCell.value = tarjeta.value;
    valueCell.font = { name: 'Arial', size: 20, bold: true, color: { argb: tarjeta.color } };
    valueCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.fondoTarjeta } };
    valueCell.alignment = { horizontal: 'center', vertical: 'middle' };
    valueCell.border = {
      bottom: { style: 'thin', color: { argb: tarjeta.color } },
      left: { style: 'thin', color: { argb: tarjeta.color } },
      right: { style: 'thin', color: { argb: tarjeta.color } },
    };
  });

  visor.getRow(11).height = 22;
  visor.getRow(12).height = 25;
  visor.getRow(13).height = 25;

  // Fila 14: Espacio
  visor.getRow(14).height = 10;

  // Segunda fila de tarjetas
  const tarjetas2 = [
    { label: 'N° RESGUARDOS', value: indicadores.numeroResguardos.toString(), col: 'B', endCol: 'C', color: COLORES.naranja },
    { label: 'ÁREA TOTAL (Has)', value: indicadores.areaTotal.toLocaleString('es-CO'), col: 'D', endCol: 'F', color: COLORES.azulOscuro },
  ];

  tarjetas2.forEach((tarjeta) => {
    visor.mergeCells(`${tarjeta.col}15:${tarjeta.endCol}15`);
    const labelCell = visor.getCell(`${tarjeta.col}15`);
    labelCell.value = tarjeta.label;
    labelCell.font = { name: 'Arial', size: 8, bold: true, color: { argb: COLORES.blanco } };
    labelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: tarjeta.color } };
    labelCell.alignment = { horizontal: 'center', vertical: 'middle' };
    labelCell.border = {
      top: { style: 'thin', color: { argb: tarjeta.color } },
      left: { style: 'thin', color: { argb: tarjeta.color } },
      right: { style: 'thin', color: { argb: tarjeta.color } },
    };

    visor.mergeCells(`${tarjeta.col}16:${tarjeta.endCol}17`);
    const valueCell = visor.getCell(`${tarjeta.col}16`);
    valueCell.value = tarjeta.value;
    valueCell.font = { name: 'Arial', size: 20, bold: true, color: { argb: tarjeta.color } };
    valueCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.fondoTarjeta } };
    valueCell.alignment = { horizontal: 'center', vertical: 'middle' };
    valueCell.border = {
      bottom: { style: 'thin', color: { argb: tarjeta.color } },
      left: { style: 'thin', color: { argb: tarjeta.color } },
      right: { style: 'thin', color: { argb: tarjeta.color } },
    };
  });

  visor.getRow(15).height = 22;
  visor.getRow(16).height = 25;
  visor.getRow(17).height = 25;

  // Fila 18: Espacio
  visor.getRow(18).height = 20;

  // ===== TABLAS DE DATOS PARA GRÁFICOS =====

  // Tabla: Población por Etnia
  visor.mergeCells('B19:E19');
  const tablaEtniaHeader = visor.getCell('B19');
  tablaEtniaHeader.value = '📊 POBLACIÓN POR ETNIA';
  tablaEtniaHeader.font = { name: 'Arial', size: 10, bold: true, color: { argb: COLORES.blanco } };
  tablaEtniaHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.azulOscuro } };
  tablaEtniaHeader.alignment = { horizontal: 'center', vertical: 'middle' };
  visor.getRow(19).height = 24;

  // Encabezados de tabla etnia
  const headerRowEtnia = 20;
  ['ETNIA', 'PERSONAS', 'PERS. 2025', 'FAMILIAS'].forEach((header, idx) => {
    const col = String.fromCharCode(66 + idx); // B, C, D, E
    const cell = visor.getCell(`${col}${headerRowEtnia}`);
    cell.value = header;
    cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: COLORES.blanco } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.azulMedio } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = {
      top: { style: 'thin', color: { argb: COLORES.grisClaro } },
      bottom: { style: 'thin', color: { argb: COLORES.grisClaro } },
      left: { style: 'thin', color: { argb: COLORES.grisClaro } },
      right: { style: 'thin', color: { argb: COLORES.grisClaro } },
    };
  });
  visor.getRow(headerRowEtnia).height = 22;

  // Datos de tabla etnia
  datosAgrupados.porEtnia.forEach((item, idx) => {
    const row = headerRowEtnia + 1 + idx;
    const isEven = idx % 2 === 0;

    visor.getCell(`B${row}`).value = item.etnia;
    visor.getCell(`C${row}`).value = item.personas;
    visor.getCell(`D${row}`).value = item.personas2025;
    visor.getCell(`E${row}`).value = item.familias;

    ['B', 'C', 'D', 'E'].forEach((col) => {
      const cell = visor.getCell(`${col}${row}`);
      cell.font = { name: 'Arial', size: 9, color: { argb: COLORES.grisOscuro } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isEven ? COLORES.fondoTarjeta : COLORES.blanco } };
      cell.alignment = { horizontal: col === 'B' ? 'left' : 'right', vertical: 'middle' };
      cell.border = {
        bottom: { style: 'thin', color: { argb: COLORES.grisClaro } },
        left: { style: 'thin', color: { argb: COLORES.grisClaro } },
        right: { style: 'thin', color: { argb: COLORES.grisClaro } },
      };
      if (col !== 'B') {
        cell.numFmt = '#,##0';
      }
    });
    visor.getRow(row).height = 20;
  });

  // Tabla: Población por Subregión
  const startRowSubregion = 19;
  visor.mergeCells('G19:J19');
  const tablaSubregionHeader = visor.getCell('G19');
  tablaSubregionHeader.value = '📊 POBLACIÓN POR SUBREGIÓN';
  tablaSubregionHeader.font = { name: 'Arial', size: 10, bold: true, color: { argb: COLORES.blanco } };
  tablaSubregionHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.azulOscuro } };
  tablaSubregionHeader.alignment = { horizontal: 'center', vertical: 'middle' };

  // Encabezados de tabla subregion
  ['SUBREGIÓN', 'PERSONAS', 'PERS. 2025', 'VAR %'].forEach((header, idx) => {
    const col = String.fromCharCode(71 + idx); // G, H, I, J
    const cell = visor.getCell(`${col}${headerRowEtnia}`);
    cell.value = header;
    cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: COLORES.blanco } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.azulMedio } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = {
      top: { style: 'thin', color: { argb: COLORES.grisClaro } },
      bottom: { style: 'thin', color: { argb: COLORES.grisClaro } },
      left: { style: 'thin', color: { argb: COLORES.grisClaro } },
      right: { style: 'thin', color: { argb: COLORES.grisClaro } },
    };
  });

  // Datos de tabla subregion
  datosAgrupados.porSubregion.forEach((item, idx) => {
    const row = headerRowEtnia + 1 + idx;
    const isEven = idx % 2 === 0;
    const variacion = ((item.personas2025 - item.personas) / item.personas * 100).toFixed(1);

    visor.getCell(`G${row}`).value = item.subregion;
    visor.getCell(`H${row}`).value = item.personas;
    visor.getCell(`I${row}`).value = item.personas2025;
    visor.getCell(`J${row}`).value = `${variacion}%`;

    ['G', 'H', 'I', 'J'].forEach((col) => {
      const cell = visor.getCell(`${col}${row}`);
      cell.font = { name: 'Arial', size: 9, color: { argb: col === 'J' && parseFloat(variacion) > 0 ? COLORES.verde : COLORES.grisOscuro } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isEven ? COLORES.fondoTarjeta : COLORES.blanco } };
      cell.alignment = { horizontal: col === 'G' ? 'left' : 'right', vertical: 'middle' };
      cell.border = {
        bottom: { style: 'thin', color: { argb: COLORES.grisClaro } },
        left: { style: 'thin', color: { argb: COLORES.grisClaro } },
        right: { style: 'thin', color: { argb: COLORES.grisClaro } },
      };
      if (col === 'H' || col === 'I') {
        cell.numFmt = '#,##0';
      }
    });
    visor.getRow(row).height = 20;
  });

  // Calcular la última fila de datos
  const ultimaFilaDatos = Math.max(
    headerRowEtnia + datosAgrupados.porEtnia.length,
    headerRowEtnia + datosAgrupados.porSubregion.length
  );

  // ===== NOTA METODOLÓGICA =====
  const notaRow = ultimaFilaDatos + 3;
  visor.mergeCells(`B${notaRow}:K${notaRow}`);
  const notaHeader = visor.getCell(`B${notaRow}`);
  notaHeader.value = '📋 NOTA METODOLÓGICA';
  notaHeader.font = { name: 'Arial', size: 9, bold: true, color: { argb: COLORES.azulOscuro } };
  notaHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.grisClaro } };
  notaHeader.alignment = { horizontal: 'left', vertical: 'middle' };
  visor.getRow(notaRow).height = 22;

  visor.mergeCells(`B${notaRow + 1}:K${notaRow + 2}`);
  const notaTexto = visor.getCell(`B${notaRow + 1}`);
  notaTexto.value = 'Los datos presentados corresponden a información oficial de población indígena recopilada entre 2018-2025. Los datos marcados como "preliminares" están sujetos a revisión. Fuente: DANE - Dirección de Censos y Demografía.';
  notaTexto.font = { name: 'Arial', size: 8, italic: true, color: { argb: COLORES.grisMedio } };
  notaTexto.alignment = { horizontal: 'left', vertical: 'top', wrapText: true };
  visor.getRow(notaRow + 1).height = 18;
  visor.getRow(notaRow + 2).height = 18;

  // ===== PIE DE PÁGINA =====
  const pieRow = notaRow + 4;
  visor.mergeCells(`B${pieRow}:K${pieRow}`);
  const pieCell = visor.getCell(`B${pieRow}`);
  pieCell.value = `Generado: ${new Date().toLocaleDateString('es-CO', { day: '2-digit', month: 'long', year: 'numeric' })} | DANE Colombia | www.dane.gov.co`;
  pieCell.font = { name: 'Arial', size: 8, color: { argb: COLORES.grisMedio } };
  pieCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.azulOscuro } };
  pieCell.font = { name: 'Arial', size: 8, color: { argb: COLORES.blanco } };
  pieCell.alignment = { horizontal: 'center', vertical: 'middle' };
  visor.getRow(pieRow).height = 24;

  // ===== HOJA DE DATOS (oculta como base de datos) =====
  const datosSheet = workbook.addWorksheet('BASE_DATOS', {
    properties: { tabColor: { argb: COLORES.grisMedio } }
  });

  // Encabezados
  const headers = [
    'ID', 'Etnia', 'Resguardo', 'Subregión', 'Municipio', 'Comunidad',
    'Familias', 'Familias 2025', 'Personas', 'Personas 2025',
    'Área (Has)', 'Acuerdo/Resolución', 'Fecha Actualización',
    'Observaciones'
  ];

  const headerRow = datosSheet.getRow(1);
  headers.forEach((header, idx) => {
    const cell = headerRow.getCell(idx + 1);
    cell.value = header;
    cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: COLORES.blanco } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.azulOscuro } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
  });
  headerRow.height = 25;

  // Datos
  data.forEach((item, idx) => {
    const row = datosSheet.getRow(idx + 2);
    const values = [
      item.id, item.etnia, item.resguardo, item.subregion, item.municipio, item.comunidad,
      item.familias, item.familias2025, item.personas, item.personas2025,
      item.areaHas, item.acuerdoResolucion, item.fechaActualizacion,
      item.observaciones
    ];
    values.forEach((val, colIdx) => {
      const cell = row.getCell(colIdx + 1);
      cell.value = val;
      cell.font = { name: 'Arial', size: 9 };
      cell.alignment = { horizontal: colIdx < 5 ? 'left' : 'right', vertical: 'middle' };
      if (idx % 2 === 0) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.fondoTarjeta } };
      }
    });
    row.height = 20;
  });

  // Ajustar anchos de columna en datos
  datosSheet.columns = [
    { width: 6 },  // ID
    { width: 18 }, // Etnia
    { width: 22 }, // Resguardo
    { width: 14 }, // Subregión
    { width: 16 }, // Municipio
    { width: 12 }, // Familias
    { width: 14 }, // Familias 2025
    { width: 12 }, // Personas
    { width: 14 }, // Personas 2025
    { width: 12 }, // Área
    { width: 24 }, // Acuerdo
    { width: 16 }, // Fecha
    { width: 28 }, // Observaciones
  ];

  // Agregar filtros automáticos
  datosSheet.autoFilter = {
    from: 'A1',
    to: `M${data.length + 1}`
  };

  // ===== HOJA DE TABLAS DINÁMICAS =====
  const pivotSheet = workbook.addWorksheet('TABLAS_RESUMEN', {
    properties: { tabColor: { argb: COLORES.verde } }
  });

  // Tabla resumen por etnia
  pivotSheet.getCell('A1').value = 'RESUMEN POR ETNIA';
  pivotSheet.getCell('A1').font = { name: 'Arial', size: 12, bold: true, color: { argb: COLORES.azulOscuro } };

  ['Etnia', 'Total Personas', 'Personas 2025', 'Total Familias', 'Área (Has)'].forEach((h, i) => {
    const cell = pivotSheet.getCell(2, i + 1);
    cell.value = h;
    cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: COLORES.blanco } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.azulMedio } };
  });

  datosAgrupados.porEtnia.forEach((item, idx) => {
    const row = pivotSheet.getRow(idx + 3);
    const areaEtnia = data.filter(d => d.etnia === item.etnia).reduce((sum, d) => sum + d.areaHas, 0);
    [item.etnia, item.personas, item.personas2025, item.familias, areaEtnia].forEach((val, colIdx) => {
      row.getCell(colIdx + 1).value = val;
      row.getCell(colIdx + 1).font = { name: 'Arial', size: 9 };
    });
  });

  // Tabla resumen por subregión
  const subregionStartRow = datosAgrupados.porEtnia.length + 5;
  pivotSheet.getCell(`A${subregionStartRow}`).value = 'RESUMEN POR SUBREGIÓN';
  pivotSheet.getCell(`A${subregionStartRow}`).font = { name: 'Arial', size: 12, bold: true, color: { argb: COLORES.azulOscuro } };

  ['Subregión', 'Total Personas', 'Personas 2025', 'Variación %'].forEach((h, i) => {
    const cell = pivotSheet.getCell(subregionStartRow + 1, i + 1);
    cell.value = h;
    cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: COLORES.blanco } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.azulMedio } };
  });

  datosAgrupados.porSubregion.forEach((item, idx) => {
    const row = pivotSheet.getRow(subregionStartRow + 2 + idx);
    const variacion = ((item.personas2025 - item.personas) / item.personas * 100).toFixed(1);
    [item.subregion, item.personas, item.personas2025, `${variacion}%`].forEach((val, colIdx) => {
      row.getCell(colIdx + 1).value = val;
      row.getCell(colIdx + 1).font = { name: 'Arial', size: 9 };
    });
  });

  pivotSheet.columns = [
    { width: 20 },
    { width: 15 },
    { width: 15 },
    { width: 15 },
    { width: 15 },
  ];

  // Generar y descargar
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `Visor_Poblacion_Indigena_${new Date().toISOString().split('T')[0]}.xlsx`);
}
