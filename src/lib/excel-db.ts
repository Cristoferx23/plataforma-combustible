import ExcelJS from 'exceljs';
import path from 'path';
import fs from 'fs';

const EXCEL_PATH = path.join(process.cwd(), 'datos_flota.xlsx');

const SHEETS = {
  Combustible: ['Fecha_Hora', 'Matricula', 'Consumo_litros', 'Km_Actual', 'Km_anterior', 'Km_recorrido', 'Litros / 100 Km', 'Costo_Total', 'Destino / Ruta'],
  Vehiculos: ['Matricula', 'Marca', 'Modelo', 'Año', 'Km_Inicial', 'Km_Actual', 'Siguiente_Mto_Km', 'Siguiente_Mto_Fecha'],
  Mantenimientos: ['Fecha', 'Matricula', 'Tipo_Mantenimiento', 'Descripcion', 'Costo']
};

export async function initExcel() {
  if (fs.existsSync(EXCEL_PATH)) return;

  const workbook = new ExcelJS.Workbook();
  
  // Crear hojas con encabezados
  for (const [name, headers] of Object.entries(SHEETS)) {
    const sheet = workbook.addWorksheet(name);
    sheet.addRow(headers);
    // Dar formato a los encabezados
    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4472C4' }
    };
  }

  await workbook.xlsx.writeFile(EXCEL_PATH);
  console.log("✅ Archivo Excel inicializado en:", EXCEL_PATH);
}

export async function getRows(sheetName: string) {
  await initExcel();
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(EXCEL_PATH);
  const sheet = workbook.getWorksheet(sheetName);
  
  if (!sheet) return [];

  const rows: any[] = [];
  const headers: string[] = SHEETS[sheetName as keyof typeof SHEETS];

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // Saltar encabezados
    const obj: any = {};
    headers.forEach((header, index) => {
        const cell = row.getCell(index + 1);
        obj[header] = cell.value?.toString() || '';
    });
    rows.push(obj);
  });

  return rows;
}

export async function addRow(sheetName: string, data: any) {
  await initExcel();
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(EXCEL_PATH);
  const sheet = workbook.getWorksheet(sheetName);
  
  if (!sheet) throw new Error(`Hoja ${sheetName} no encontrada`);

  const headers: string[] = SHEETS[sheetName as keyof typeof SHEETS];
  const newRow = headers.map(h => data[h] || '');
  sheet.addRow(newRow);

  await workbook.xlsx.writeFile(EXCEL_PATH);
  return true;
}

// Lógica para actualizar el kilometraje actual del vehículo cuando se registra combustible
export async function updateVehicleKm(matricula: string, newKm: string) {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(EXCEL_PATH);
    const sheet = workbook.getWorksheet('Vehiculos');
    if (!sheet) return;

    let found = false;
    sheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;
        if (row.getCell(1).value?.toString() === matricula) {
            row.getCell(6).value = newKm; // Columna Km_Actual
            found = true;
        }
    });

    if (found) {
        await workbook.xlsx.writeFile(EXCEL_PATH);
    }
}
