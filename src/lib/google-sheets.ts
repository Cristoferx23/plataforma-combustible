async function fetchFromAppsScript(action: string, row?: any) {
  const url = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL;
  if (!url) {
    console.warn("⚠️ No URL found in NEXT_PUBLIC_APPS_SCRIPT_URL.");
    return { success: false, data: [] };
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      cache: "no-store",
      body: JSON.stringify({ action, row })
    });
    const result = await res.json();
    return result;
  } catch (err) {
    console.error("Error connected to Apps Script:", err);
    return { success: false, data: [] };
  }
}

export async function getCombustibleData() {
  const result = await fetchFromAppsScript("getCombustible");
  if (!result || !result.success) return [];
  return result.data.map((r: any) => ({
      ...r,
      'Litros / 100 Km': r['Litros / 100 Km'] || '0',
      'Destino / Ruta': r['Destino / Ruta'] || ''
  }));
}

export async function addCombustibleRecord(data: any) {
  const result = await fetchFromAppsScript("addCombustible", data);
  // La lógica de Apps Script ya debería manejar el guardado
  return result.success;
}

export async function getVehiculosData() {
  const result = await fetchFromAppsScript("getVehiculos");
  if (!result || !result.success) return [];
  return result.data;
}

export async function addVehiculoRecord(data: any) {
  const result = await fetchFromAppsScript("addVehiculo", data);
  return result.success;
}

export async function getMantenibilidadData() {
  const result = await fetchFromAppsScript("getMantenimientos");
  if (!result || !result.success) return [];
  return result.data.map((r: any) => ({
      ...r,
      'Tipo_Mantenimiento': r.Tipo_Mantenimiento || '',
      'Descripcion': r.Descripcion || ''
  }));
}

export async function addMantenimientoRecord(data: any) {
  const result = await fetchFromAppsScript("addMantenimiento", data);
  return result.success;
}
