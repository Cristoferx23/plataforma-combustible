import { sql } from '@vercel/postgres';

export interface Vehiculo {
  id?: number;
  matricula: string;
  marca: string;
  modelo: string;
  ano: string;
  km_inicial: string;
  km_actual: string;
  siguiente_mto_km: string;
  siguiente_mto_fecha: string;
}

export interface Combustible {
  id?: number;
  fecha_hora: string;
  matricula: string;
  litros: string;
  km_actual: string;
  km_anterior: string;
  km_recorrido: string;
  rendimiento: string;
  costo: string;
  destino: string;
}

export interface Mantenimiento {
  id?: number;
  fecha: string;
  matricula: string;
  tipo: string;
  descripcion: string;
  costo: string;
}

// Función para inicializar las tablas (Ejecutar una vez o en el primer render)
export async function initDatabase() {
  try {
    // Tabla Vehiculos
    await sql`
      CREATE TABLE IF NOT EXISTS vehiculos (
        id SERIAL PRIMARY KEY,
        matricula TEXT UNIQUE NOT NULL,
        marca TEXT,
        modelo TEXT,
        ano TEXT,
        km_inicial TEXT,
        km_actual TEXT,
        siguiente_mto_km TEXT,
        siguiente_mto_fecha TEXT
      );
    `;

    // Tabla Combustible
    await sql`
      CREATE TABLE IF NOT EXISTS combustible (
        id SERIAL PRIMARY KEY,
        fecha_hora TEXT,
        matricula TEXT REFERENCES vehiculos(matricula),
        litros TEXT,
        km_actual TEXT,
        km_anterior TEXT,
        km_recorrido TEXT,
        rendimiento TEXT,
        costo TEXT,
        destino TEXT
      );
    `;

    // Tabla Mantenimientos
    await sql`
      CREATE TABLE IF NOT EXISTS mantenimientos (
        id SERIAL PRIMARY KEY,
        fecha TEXT,
        matricula TEXT REFERENCES vehiculos(matricula),
        tipo TEXT,
        descripcion TEXT,
        costo TEXT
      );
    `;
    console.log("✅ Tablas SQL inicializadas correctamente");
  } catch (error) {
    console.error("⚠️ Error inicializando base de datos:", error);
  }
}

// --- VEHICULOS ---
export async function getVehiculos() {
  try {
    const { rows } = await sql`SELECT * FROM vehiculos ORDER BY matricula ASC`;
    return rows;
  } catch (e) {
    console.error(e);
    return [];
  }
}

export async function addVehiculo(v: Vehiculo) {
  await sql`
    INSERT INTO vehiculos (matricula, marca, modelo, ano, km_inicial, km_actual, siguiente_mto_km, siguiente_mto_fecha)
    VALUES (${v.matricula}, ${v.marca}, ${v.modelo}, ${v.ano}, ${v.km_inicial}, ${v.km_actual}, ${v.siguiente_mto_km}, ${v.siguiente_mto_fecha})
    ON CONFLICT (matricula) DO UPDATE SET 
      marca = EXCLUDED.marca,
      modelo = EXCLUDED.modelo,
      km_actual = EXCLUDED.km_actual;
  `;
}

export async function updateVehiculoKm(matricula: string, kmActual: string) {
  await sql`
    UPDATE vehiculos SET km_actual = ${kmActual} WHERE matricula = ${matricula}
  `;
}

// --- COMBUSTIBLE ---
export async function getCombustible() {
  try {
    const { rows } = await sql`SELECT * FROM combustible ORDER BY id DESC`;
    return rows;
  } catch (e) {
    console.error(e);
    return [];
  }
}

export async function addCombustible(c: Combustible) {
  await sql`
    INSERT INTO combustible (fecha_hora, matricula, litros, km_actual, km_anterior, km_recorrido, rendimiento, costo, destino)
    VALUES (${c.fecha_hora}, ${c.matricula}, ${c.litros}, ${c.km_actual}, ${c.km_anterior}, ${c.km_recorrido}, ${c.rendimiento}, ${c.costo}, ${c.destino})
  `;
  // Actualizar el vehículo automáticamente
  await updateVehiculoKm(c.matricula, c.km_actual);
}

// --- MANTENIMIENTOS ---
export async function getMantenimientos() {
  try {
    const { rows } = await sql`SELECT * FROM mantenimientos ORDER BY id DESC`;
    return rows;
  } catch (e) {
    console.error(e);
    return [];
  }
}

export async function addMantenimiento(m: Mantenimiento) {
  await sql`
    INSERT INTO mantenimientos (fecha, matricula, tipo, descripcion, costo)
    VALUES (${m.fecha}, ${m.matricula}, ${m.tipo}, ${m.descripcion}, ${m.costo})
  `;
}
