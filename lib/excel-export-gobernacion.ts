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
  porSubregion: { subregion: string; personas: number; personas2025: number; resguardos: number }[];
}

// Colores institucionales Gobernacion de Antioquia
const COLORES = {
  verdePrincipal: 'FF006341',    // Verde oscuro principal
  verdeSecundario: 'FF00875A',   // Verde medio
  verdeClaro: 'FF00A86B',        // Verde claro
  dorado: 'FFD4AF37',            // Dorado/Oro institucional
  grisOscuro: 'FF1E293B',        // Gris oscuro para texto
  grisMedio: 'FF64748B',         // Gris medio
  grisClaro: 'FFE2E8F0',         // Gris claro para fondos
  blanco: 'FFFFFFFF',
  fondoVerde: 'FFF0FDF4',        // Fondo verde muy suave
  fondoDorado: 'FFFFFBEB',       // Fondo dorado muy suave
};

export async function exportarExcelGobernacion(
  data: PoblacionIndigena[],
  indicadores: Indicadores,
  datosAgrupados: DatosAgrupados,
  filtros: { etnia: string; subregion: string; municipio: string }
) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Gobernacion de Antioquia - Gerencia Indigena';
  workbook.created = new Date();

  // ===== HOJA PRINCIPAL: VISOR =====
  const visor = workbook.addWorksheet('VISOR ESTADISTICO', {
    properties: { tabColor: { argb: COLORES.verdePrincipal } },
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
  visor.getRow(1).height = 10;
  visor.getRow(2).height = 10;

  // Fila 3: Titulo principal
  visor.mergeCells('B3:K3');
  const tituloCell = visor.getCell('B3');
  tituloCell.value = 'GOBERNACION DE ANTIOQUIA';
  tituloCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: COLORES.blanco } };
  tituloCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.verdePrincipal } };
  tituloCell.alignment = { horizontal: 'center', vertical: 'middle' };
  visor.getRow(3).height = 40;

  // Fila 4: Subtitulo
  visor.mergeCells('B4:K4');
  const subtituloCell = visor.getCell('B4');
  subtituloCell.value = 'Secretaria de Gobierno - Gerencia Indigena';
  subtituloCell.font = { name: 'Arial', size: 11, bold: true, color: { argb: COLORES.blanco } };
  subtituloCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.verdeSecundario } };
  subtituloCell.alignment = { horizontal: 'center', vertical: 'middle' };
  visor.getRow(4).height = 28;

  // Fila 5: Titulo del reporte
  visor.mergeCells('B5:K5');
  const reporteCell = visor.getCell('B5');
  reporteCell.value = 'VISOR ESTADISTICO DE POBLACION INDIGENA';
  reporteCell.font = { name: 'Arial', size: 12, bold: true, color: { argb: COLORES.grisOscuro } };
  reporteCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.dorado } };
  reporteCell.alignment = { horizontal: 'center', vertical: 'middle' };
  visor.getRow(5).height = 30;

  // Fila 6: Periodo
  visor.mergeCells('B6:K6');
  const periodoCell = visor.getCell('B6');
  periodoCell.value = 'Sistema de Informacion de Pueblos Indigenas | Periodo: 2018-2025';
  periodoCell.font = { name: 'Arial', size: 10, italic: true, color: { argb: COLORES.grisOscuro } };
  periodoCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.grisClaro } };
  periodoCell.alignment = { horizontal: 'center', vertical: 'middle' };
  visor.getRow(6).height = 22;

  visor.getRow(7).height = 15;

  // ===== FILTROS APLICADOS =====
  visor.mergeCells('B8:K8');
  const filtrosHeader = visor.getCell('B8');
  filtrosHeader.value = 'FILTROS APLICADOS';
  filtrosHeader.font = { name: 'Arial', size: 10, bold: true, color: { argb: COLORES.verdePrincipal } };
  filtrosHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.fondoVerde } };
  filtrosHeader.alignment = { horizontal: 'left', vertical: 'middle' };
  filtrosHeader.border = {
    left: { style: 'thick', color: { argb: COLORES.verdePrincipal } }
  };
  visor.getRow(8).height = 24;

  visor.mergeCells('B9:D9');
  visor.getCell('B9').value = `Etnia: ${filtros.etnia}`;
  visor.getCell('B9').font = { name: 'Arial', size: 9, color: { argb: COLORES.grisOscuro } };

  visor.mergeCells('E9:G9');
  visor.getCell('E9').value = `Subregion: ${filtros.subregion}`;
  visor.getCell('E9').font = { name: 'Arial', size: 9, color: { argb: COLORES.grisOscuro } };

  visor.mergeCells('H9:K9');
  visor.getCell('H9').value = `Municipio: ${filtros.municipio}`;
  visor.getCell('H9').font = { name: 'Arial', size: 9, color: { argb: COLORES.grisOscuro } };

  visor.getRow(9).height = 20;
  visor.getRow(10).height = 15;

  // ===== TARJETAS DE INDICADORES =====
  visor.mergeCells('B11:K11');
  const indicadoresHeader = visor.getCell('B11');
  indicadoresHeader.value = 'INDICADORES PRINCIPALES';
  indicadoresHeader.font = { name: 'Arial', size: 11, bold: true, color: { argb: COLORES.verdePrincipal } };
  indicadoresHeader.alignment = { horizontal: 'left', vertical: 'middle' };
  visor.getRow(11).height = 26;

  // Primera fila de tarjetas
  const tarjetas = [
    { label: 'TOTAL POBLACION', value: indicadores.totalPoblacion.toLocaleString('es-CO'), col: 'B', endCol: 'C', color: COLORES.verdePrincipal },
    { label: 'POBLACION 2025', value: indicadores.poblacion2025.toLocaleString('es-CO'), col: 'D', endCol: 'E', color: COLORES.verdeSecundario },
    { label: 'TOTAL FAMILIAS', value: indicadores.totalFamilias.toLocaleString('es-CO'), col: 'F', endCol: 'G', color: COLORES.verdeClaro },
    { label: 'FAMILIAS 2025', value: indicadores.familias2025.toLocaleString('es-CO'), col: 'H', endCol: 'I', color: COLORES.dorado, textColor: COLORES.grisOscuro },
  ];

  tarjetas.forEach((tarjeta) => {
    visor.mergeCells(`${tarjeta.col}12:${tarjeta.endCol}12`);
    const labelCell = visor.getCell(`${tarjeta.col}12`);
    labelCell.value = tarjeta.label;
    labelCell.font = { name: 'Arial', size: 8, bold: true, color: { argb: tarjeta.textColor || COLORES.blanco } };
    labelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: tarjeta.color } };
    labelCell.alignment = { horizontal: 'center', vertical: 'middle' };
    labelCell.border = {
      top: { style: 'thin', color: { argb: tarjeta.color } },
      left: { style: 'thin', color: { argb: tarjeta.color } },
      right: { style: 'thin', color: { argb: tarjeta.color } },
    };

    visor.mergeCells(`${tarjeta.col}13:${tarjeta.endCol}14`);
    const valueCell = visor.getCell(`${tarjeta.col}13`);
    valueCell.value = tarjeta.value;
    valueCell.font = { name: 'Arial', size: 20, bold: true, color: { argb: tarjeta.color } };
    valueCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.fondoVerde } };
    valueCell.alignment = { horizontal: 'center', vertical: 'middle' };
    valueCell.border = {
      bottom: { style: 'thin', color: { argb: tarjeta.color } },
      left: { style: 'thin', color: { argb: tarjeta.color } },
      right: { style: 'thin', color: { argb: tarjeta.color } },
    };
  });

  visor.getRow(12).height = 22;
  visor.getRow(13).height = 25;
  visor.getRow(14).height = 25;
  visor.getRow(15).height = 10;

  // Segunda fila de tarjetas
  const tarjetas2 = [
    { label: 'N RESGUARDOS', value: indicadores.numeroResguardos.toString(), col: 'B', endCol: 'C', color: COLORES.dorado, textColor: COLORES.grisOscuro },
    { label: 'AREA TOTAL (Has)', value: indicadores.areaTotal.toLocaleString('es-CO'), col: 'D', endCol: 'F', color: COLORES.verdePrincipal },
  ];

  tarjetas2.forEach((tarjeta) => {
    visor.mergeCells(`${tarjeta.col}16:${tarjeta.endCol}16`);
    const labelCell = visor.getCell(`${tarjeta.col}16`);
    labelCell.value = tarjeta.label;
    labelCell.font = { name: 'Arial', size: 8, bold: true, color: { argb: tarjeta.textColor || COLORES.blanco } };
    labelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: tarjeta.color } };
    labelCell.alignment = { horizontal: 'center', vertical: 'middle' };
    labelCell.border = {
      top: { style: 'thin', color: { argb: tarjeta.color } },
      left: { style: 'thin', color: { argb: tarjeta.color } },
      right: { style: 'thin', color: { argb: tarjeta.color } },
    };

    visor.mergeCells(`${tarjeta.col}17:${tarjeta.endCol}18`);
    const valueCell = visor.getCell(`${tarjeta.col}17`);
    valueCell.value = tarjeta.value;
    valueCell.font = { name: 'Arial', size: 20, bold: true, color: { argb: tarjeta.color } };
    valueCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.fondoVerde } };
    valueCell.alignment = { horizontal: 'center', vertical: 'middle' };
    valueCell.border = {
      bottom: { style: 'thin', color: { argb: tarjeta.color } },
      left: { style: 'thin', color: { argb: tarjeta.color } },
      right: { style: 'thin', color: { argb: tarjeta.color } },
    };
  });

  visor.getRow(16).height = 22;
  visor.getRow(17).height = 25;
  visor.getRow(18).height = 25;
  visor.getRow(19).height = 20;

  // ===== TABLAS DE DATOS =====

  // Tabla: Poblacion por Etnia
  visor.mergeCells('B20:E20');
  const tablaEtniaHeader = visor.getCell('B20');
  tablaEtniaHeader.value = 'POBLACION POR ETNIA';
  tablaEtniaHeader.font = { name: 'Arial', size: 10, bold: true, color: { argb: COLORES.blanco } };
  tablaEtniaHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.verdePrincipal } };
  tablaEtniaHeader.alignment = { horizontal: 'center', vertical: 'middle' };
  visor.getRow(20).height = 24;

  const headerRowEtnia = 21;
  ['ETNIA', 'PERSONAS', 'PERS. 2025', 'FAMILIAS'].forEach((header, idx) => {
    const col = String.fromCharCode(66 + idx);
    const cell = visor.getCell(`${col}${headerRowEtnia}`);
    cell.value = header;
    cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: COLORES.blanco } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.verdeSecundario } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = {
      top: { style: 'thin', color: { argb: COLORES.grisClaro } },
      bottom: { style: 'thin', color: { argb: COLORES.grisClaro } },
      left: { style: 'thin', color: { argb: COLORES.grisClaro } },
      right: { style: 'thin', color: { argb: COLORES.grisClaro } },
    };
  });
  visor.getRow(headerRowEtnia).height = 22;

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
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isEven ? COLORES.fondoVerde : COLORES.blanco } };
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

  // Tabla: Poblacion por Subregion
  visor.mergeCells('G20:K20');
  const tablaSubregionHeader = visor.getCell('G20');
  tablaSubregionHeader.value = 'POBLACION POR SUBREGION';
  tablaSubregionHeader.font = { name: 'Arial', size: 10, bold: true, color: { argb: COLORES.blanco } };
  tablaSubregionHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.verdePrincipal } };
  tablaSubregionHeader.alignment = { horizontal: 'center', vertical: 'middle' };

  ['SUBREGION', 'PERSONAS', 'PERS. 2025', 'RESGUARDOS', 'VAR %'].forEach((header, idx) => {
    const col = String.fromCharCode(71 + idx);
    const cell = visor.getCell(`${col}${headerRowEtnia}`);
    cell.value = header;
    cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: COLORES.blanco } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.verdeSecundario } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = {
      top: { style: 'thin', color: { argb: COLORES.grisClaro } },
      bottom: { style: 'thin', color: { argb: COLORES.grisClaro } },
      left: { style: 'thin', color: { argb: COLORES.grisClaro } },
      right: { style: 'thin', color: { argb: COLORES.grisClaro } },
    };
  });

  datosAgrupados.porSubregion.forEach((item, idx) => {
    const row = headerRowEtnia + 1 + idx;
    const isEven = idx % 2 === 0;
    const variacion = ((item.personas2025 - item.personas) / item.personas * 100).toFixed(1);

    visor.getCell(`G${row}`).value = item.subregion;
    visor.getCell(`H${row}`).value = item.personas;
    visor.getCell(`I${row}`).value = item.personas2025;
    visor.getCell(`J${row}`).value = item.resguardos;
    visor.getCell(`K${row}`).value = `${variacion}%`;

    ['G', 'H', 'I', 'J', 'K'].forEach((col) => {
      const cell = visor.getCell(`${col}${row}`);
      cell.font = { name: 'Arial', size: 9, color: { argb: col === 'K' && parseFloat(variacion) > 0 ? COLORES.verdePrincipal : COLORES.grisOscuro } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isEven ? COLORES.fondoVerde : COLORES.blanco } };
      cell.alignment = { horizontal: col === 'G' ? 'left' : 'right', vertical: 'middle' };
      cell.border = {
        bottom: { style: 'thin', color: { argb: COLORES.grisClaro } },
        left: { style: 'thin', color: { argb: COLORES.grisClaro } },
        right: { style: 'thin', color: { argb: COLORES.grisClaro } },
      };
      if (col === 'H' || col === 'I' || col === 'J') {
        cell.numFmt = '#,##0';
      }
    });
    visor.getRow(row).height = 20;
  });

  const ultimaFilaDatos = Math.max(
    headerRowEtnia + datosAgrupados.porEtnia.length,
    headerRowEtnia + datosAgrupados.porSubregion.length
  );

  // ===== NOTA METODOLOGICA =====
  const notaRow = ultimaFilaDatos + 3;
  visor.mergeCells(`B${notaRow}:K${notaRow}`);
  const notaHeader = visor.getCell(`B${notaRow}`);
  notaHeader.value = 'NOTA METODOLOGICA';
  notaHeader.font = { name: 'Arial', size: 9, bold: true, color: { argb: COLORES.verdePrincipal } };
  notaHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.fondoDorado } };
  notaHeader.alignment = { horizontal: 'left', vertical: 'middle' };
  notaHeader.border = {
    left: { style: 'thick', color: { argb: COLORES.dorado } }
  };
  visor.getRow(notaRow).height = 22;

  visor.mergeCells(`B${notaRow + 1}:K${notaRow + 2}`);
  const notaTexto = visor.getCell(`B${notaRow + 1}`);
  notaTexto.value = 'Los datos presentados corresponden a informacion oficial de poblacion indigena del Departamento de Antioquia, periodo 2018-2025. Fuente: Gerencia Indigena - Secretaria de Gobierno, Gobernacion de Antioquia.';
  notaTexto.font = { name: 'Arial', size: 8, italic: true, color: { argb: COLORES.grisMedio } };
  notaTexto.alignment = { horizontal: 'left', vertical: 'top', wrapText: true };
  visor.getRow(notaRow + 1).height = 18;
  visor.getRow(notaRow + 2).height = 18;

  // ===== PIE DE PAGINA =====
  const pieRow = notaRow + 4;
  visor.mergeCells(`B${pieRow}:K${pieRow}`);
  const pieCell = visor.getCell(`B${pieRow}`);
  pieCell.value = `Generado: ${new Date().toLocaleDateString('es-CO', { day: '2-digit', month: 'long', year: 'numeric' })} | Gobernacion de Antioquia | www.antioquia.gov.co`;
  pieCell.font = { name: 'Arial', size: 8, color: { argb: COLORES.blanco } };
  pieCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.verdePrincipal } };
  pieCell.alignment = { horizontal: 'center', vertical: 'middle' };
  visor.getRow(pieRow).height = 24;

  // ===== HOJA DE DATOS =====
  const datosSheet = workbook.addWorksheet('BASE_DATOS', {
    properties: { tabColor: { argb: COLORES.grisMedio } }
  });

  const headers = [
    'ID', 'Etnia', 'Resguardo', 'Subregion', 'Municipio', 'Comunidad',
    'Familias', 'Familias 2025', 'Personas', 'Personas 2025',
    'Area (Has)', 'Acuerdo/Resolucion', 'Fecha Actualizacion',
    'Observaciones'
  ];

  const headerRow = datosSheet.getRow(1);
  headers.forEach((header, idx) => {
    const cell = headerRow.getCell(idx + 1);
    cell.value = header;
    cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: COLORES.blanco } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.verdePrincipal } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
  });
  headerRow.height = 25;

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
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.fondoVerde } };
      }
    });
    row.height = 20;
  });

  datosSheet.columns = [
    { width: 6 },
    { width: 18 },
    { width: 22 },
    { width: 14 },
    { width: 16 },
    { width: 12 },
    { width: 14 },
    { width: 12 },
    { width: 14 },
    { width: 12 },
    { width: 24 },
    { width: 16 },
    { width: 28 },
  ];

  datosSheet.autoFilter = {
    from: 'A1',
    to: `M${data.length + 1}`
  };

  // ===== HOJA DE TABLAS RESUMEN =====
  const pivotSheet = workbook.addWorksheet('TABLAS_RESUMEN', {
    properties: { tabColor: { argb: COLORES.dorado } }
  });

  pivotSheet.getCell('A1').value = 'RESUMEN POR ETNIA';
  pivotSheet.getCell('A1').font = { name: 'Arial', size: 12, bold: true, color: { argb: COLORES.verdePrincipal } };

  ['Etnia', 'Total Personas', 'Personas 2025', 'Total Familias', 'Area (Has)'].forEach((h, i) => {
    const cell = pivotSheet.getCell(2, i + 1);
    cell.value = h;
    cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: COLORES.blanco } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.verdeSecundario } };
  });

  datosAgrupados.porEtnia.forEach((item, idx) => {
    const row = pivotSheet.getRow(idx + 3);
    const areaEtnia = data.filter(d => d.etnia === item.etnia).reduce((sum, d) => sum + d.areaHas, 0);
    [item.etnia, item.personas, item.personas2025, item.familias, areaEtnia].forEach((val, colIdx) => {
      row.getCell(colIdx + 1).value = val;
      row.getCell(colIdx + 1).font = { name: 'Arial', size: 9 };
      if (idx % 2 === 0) {
        row.getCell(colIdx + 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.fondoVerde } };
      }
    });
  });

  const subregionStartRow = datosAgrupados.porEtnia.length + 5;
  pivotSheet.getCell(`A${subregionStartRow}`).value = 'RESUMEN POR SUBREGION';
  pivotSheet.getCell(`A${subregionStartRow}`).font = { name: 'Arial', size: 12, bold: true, color: { argb: COLORES.verdePrincipal } };

  ['Subregion', 'Total Personas', 'Personas 2025', 'N Resguardos', 'Variacion %'].forEach((h, i) => {
    const cell = pivotSheet.getCell(subregionStartRow + 1, i + 1);
    cell.value = h;
    cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: COLORES.blanco } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.verdeSecundario } };
  });

  datosAgrupados.porSubregion.forEach((item, idx) => {
    const row = pivotSheet.getRow(subregionStartRow + 2 + idx);
    const variacion = ((item.personas2025 - item.personas) / item.personas * 100).toFixed(1);
    [item.subregion, item.personas, item.personas2025, item.resguardos, `${variacion}%`].forEach((val, colIdx) => {
      row.getCell(colIdx + 1).value = val;
      row.getCell(colIdx + 1).font = { name: 'Arial', size: 9 };
      if (idx % 2 === 0) {
        row.getCell(colIdx + 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORES.fondoVerde } };
      }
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
  const fecha = new Date().toISOString().split('T')[0];
  saveAs(blob, `Visor_Indigena_Antioquia_${fecha}.xlsx`);
}
