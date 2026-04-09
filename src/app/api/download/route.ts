import { NextResponse } from 'next/server';
import ExcelJS from 'exceljs';
import { getCombustibleData, getVehiculosData, getMantenibilidadData } from '@/lib/google-sheets';

export async function GET() {
  try {
    const workbook = new ExcelJS.Workbook();
    
    // 1. Hoja Combustible
    const combustible = await getCombustibleData();
    const sheetC = workbook.addWorksheet('Combustible');
    const headersC = ['Fecha_Hora', 'Matricula', 'Consumo_litros', 'Km_Actual', 'Km_anterior', 'Km_recorrido', 'Litros / 100 Km', 'Costo_Total', 'Destino / Ruta'];
    sheetC.addRow(headersC);
    combustible.forEach((row: any) => {
        sheetC.addRow(headersC.map(h => row[h] || ''));
    });

    // 2. Hoja Vehiculos
    const vehiculos = await getVehiculosData();
    const sheetV = workbook.addWorksheet('Vehiculos');
    const headersV = ['Matricula', 'Marca', 'Modelo', 'Año', 'Km_Inicial', 'Km_Actual', 'Siguiente_Mto_Km', 'Siguiente_Mto_Fecha'];
    sheetV.addRow(headersV);
    vehiculos.forEach((row: any) => {
        sheetV.addRow(headersV.map(h => row[h] || ''));
    });

    // 3. Hoja Mantenimientos
    const mantenimientos = await getMantenibilidadData();
    const sheetM = workbook.addWorksheet('Mantenimientos');
    const headersM = ['Fecha', 'Matricula', 'Tipo_Mantenimiento', 'Descripcion', 'Costo'];
    sheetM.addRow(headersM);
    mantenimientos.forEach((row: any) => {
        sheetM.addRow(headersM.map(h => row[h] || ''));
    });

    // Dar formato a encabezados
    workbook.worksheets.forEach(sheet => {
        const headerRow = sheet.getRow(1);
        headerRow.font = { bold: true };
    });

    const buffer = await workbook.xlsx.writeBuffer();

    return new NextResponse(buffer, {
      headers: {
        'Content-Disposition': 'attachment; filename="Reporte_Flota.xlsx"',
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      },
    });
  } catch (error) {
    console.error("Error generating excel:", error);
    return new NextResponse("Error al generar el reporte", { status: 500 });
  }
}
