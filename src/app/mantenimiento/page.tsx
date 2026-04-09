import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getMantenibilidadData, addMantenimientoRecord, getVehiculosData } from "@/lib/google-sheets";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Wrench, CheckCircle } from "lucide-react";
import { Suspense } from "react";
import { revalidatePath } from "next/cache";

async function submitMantenimiento(formData: FormData) {
  "use server";
  const data = {
    Fecha: formData.get("fecha"),
    Matricula: formData.get("matricula"),
    Tipo_Mantenimiento: formData.get("tipo"),
    Descripcion: formData.get("notas"),
    Costo: formData.get("costo")
  };
  await addMantenimientoRecord(data);
  revalidatePath("/mantenimiento");
  revalidatePath("/");
}

async function MantenimientoFormSelector() {
  const vehiculos = await getVehiculosData();
  return (
    <>
      <select id="matricula" name="matricula" className="flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50" required>
        <option value="">Seleccionar...</option>
        {vehiculos.map((v: any, i: number) => (
          <option key={i} value={v.Matricula}>{v.Matricula} - {v.Marca}</option>
        ))}
      </select>
    </>
  );
}

async function MantenimientoList() {
  const mantenimientos = await getMantenibilidadData();
  
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Fecha</TableHead>
          <TableHead>Matrícula</TableHead>
          <TableHead>Tipo de Servicio</TableHead>
          <TableHead>Descripción / Notas</TableHead>
          <TableHead>Costo</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {mantenimientos.map((m: any, i: number) => (
          <TableRow key={i}>
            <TableCell>{m.Fecha}</TableCell>
            <TableCell className="font-medium">{m.Matricula}</TableCell>
            <TableCell>{m.Tipo_Mantenimiento}</TableCell>
            <TableCell>{m.Descripcion}</TableCell>
            <TableCell className="text-destructive">${m.Costo}</TableCell>
          </TableRow>
        ))}
        {mantenimientos.length === 0 && (
          <TableRow>
            <TableCell colSpan={5} className="text-center text-muted-foreground py-4">No hay mantenimientos registrados</TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

export default function MantenimientoPage() {
  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Registro de Mantenimientos</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-7 lg:grid-cols-7">
        
        {/* Formulario de Mantenimiento */}
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Registrar Servicio</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={submitMantenimiento} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="matricula">Vehículo (Matrícula)</Label>
                <Suspense fallback={<div className="h-9 w-full bg-muted animate-pulse rounded-md"></div>}>
                  <MantenimientoFormSelector />
                </Suspense>
              </div>
              <div className="space-y-2">
                <Label htmlFor="fecha">Fecha del Servicio</Label>
                <Input id="fecha" name="fecha" type="date" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tipo">Tipo de Mantenimiento</Label>
                <Input id="tipo" name="tipo" placeholder="Ej: Cambio de aceite..." required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="costo">Costo Total ($)</Label>
                <Input id="costo" name="costo" type="number" step="0.01" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notas">Descripción / Notas</Label>
                <Input id="notas" name="notas" placeholder="Detalles del servicio..." required />
              </div>
              <Button type="submit" className="w-full mt-4">
                <CheckCircle className="mr-2 h-4 w-4" /> Guardar Mantenimiento
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Historial */}
        <Card className="col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Wrench className="mr-2 h-5 w-5" />
              Historial de Servicios
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div className="flex justify-center p-8 text-muted-foreground">Cargando historial...</div>}>
              <MantenimientoList />
            </Suspense>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
