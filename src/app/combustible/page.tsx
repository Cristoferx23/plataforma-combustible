import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getCombustibleData, addCombustibleRecord, getVehiculosData } from "@/lib/google-sheets";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Droplet } from "lucide-react";
import { Suspense } from "react";
import { revalidatePath } from "next/cache";

async function submitCombustible(formData: FormData) {
  "use server";
  
  const rawDate = formData.get("fecha") as string;
  const formattedDate = rawDate ? new Date(rawDate).toLocaleString('es-MX') : new Date().toLocaleString('es-MX');
  const matricula = formData.get("matricula") as string;
  const litros = parseFloat(formData.get("litros") as string || "0");
  const kmActual = parseInt(formData.get("km_actual") as string || "0");
  const costo = formData.get("costo") as string;
  const destino = formData.get("destino") as string;

  // 1. Obtener datos del vehículo para el cálculo logístico
  const vehiculos = await getVehiculosData();
  const vehiculo = vehiculos.find((v: any) => v.Matricula === matricula);
  
  const kmAnterior = vehiculo ? parseInt(vehiculo.Km_Actual || vehiculo.Km_Inicial || "0") : 0;
  const kmRecorrido = kmActual - kmAnterior;
  
  // Fórmula de rendimiento: (Litros / kmRecorrido) * 100
  let rendimiento = 0;
  if (kmRecorrido > 0) {
      rendimiento = (litros / kmRecorrido) * 100;
  }

  const data = {
    Fecha_Hora: formattedDate,
    Matricula: matricula,
    Consumo_litros: litros.toString(),
    Km_Actual: kmActual.toString(),
    Km_anterior: kmAnterior.toString(),
    Km_recorrido: kmRecorrido.toString(),
    'Litros / 100 Km': rendimiento.toFixed(2),
    Costo_Total: costo,
    'Destino / Ruta': destino
  };

  await addCombustibleRecord(data);
  revalidatePath("/combustible");
  revalidatePath("/");
  revalidatePath("/vehiculos");
}

async function CombustibleList() {
  const data = await getCombustibleData();
  
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Fecha</TableHead>
          <TableHead>Matrícula</TableHead>
          <TableHead>Litros</TableHead>
          <TableHead>Km Recorrido</TableHead>
          <TableHead>L/100Km</TableHead>
          <TableHead>Costo</TableHead>
          <TableHead>Ruta</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[...data].reverse().map((row: any, i: number) => (
          <TableRow key={i}>
            <TableCell className="text-xs">{row.Fecha_Hora}</TableCell>
            <TableCell className="font-medium">{row.Matricula}</TableCell>
            <TableCell>{row.Consumo_litros} L</TableCell>
            <TableCell className="font-bold text-blue-500">{row.Km_recorrido} km</TableCell>
            <TableCell className="font-bold text-green-500">{row['Litros / 100 Km']}</TableCell>
            <TableCell>${row.Costo_Total}</TableCell>
            <TableCell>{row['Destino / Ruta']}</TableCell>
          </TableRow>
        ))}
        {data.length === 0 && (
          <TableRow>
            <TableCell colSpan={7} className="text-center text-muted-foreground py-4">No hay registros de combustible</TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

async function VehicleSelector() {
    const vehiculos = await getVehiculosData();
    return (
        <select name="matricula" id="matricula" className="flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50" required>
            <option value="">Seleccionar...</option>
            {vehiculos.map((v: any, i: number) => (
                <option key={i} value={v.Matricula}>{v.Matricula} - {v.Marca}</option>
            ))}
        </select>
    );
}

export default function CombustiblePage() {
  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Registro de Combustible</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-7 lg:grid-cols-7">
        
        {/* Formulario de Registro */}
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Nueva Carga</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={submitCombustible} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="matricula">Matrícula</Label>
                <Suspense fallback={<div className="h-9 w-full bg-muted animate-pulse rounded-md" />}>
                    <VehicleSelector />
                </Suspense>
              </div>
              <div className="space-y-2">
                <Label htmlFor="fecha">Fecha y Hora</Label>
                <Input id="fecha" name="fecha" type="datetime-local" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="litros">Litros</Label>
                  <Input id="litros" name="litros" type="number" step="0.01" placeholder="0.00" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="costo">Costo total ($)</Label>
                  <Input id="costo" name="costo" type="number" step="0.01" placeholder="0.00" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="km_actual">Km Actual (Odómetro)</Label>
                  <Input id="km_actual" name="km_actual" type="number" placeholder="Ej: 50100" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="destino">Destino/Ruta</Label>
                  <Input id="destino" name="destino" placeholder="Ej: MORELIA" required />
                </div>
              </div>
              <Button type="submit" className="w-full mt-4">
                <Droplet className="mr-2 h-4 w-4" /> Registrar y Calcular
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Historial */}
        <Card className="col-span-5">
          <CardHeader>
            <CardTitle>Historial de Cargas y Rendimiento</CardTitle>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div className="flex justify-center p-8 text-muted-foreground">Cargando registros...</div>}>
              <CombustibleList />
            </Suspense>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
