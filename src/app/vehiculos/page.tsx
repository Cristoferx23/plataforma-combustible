import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getVehiculosData, addVehiculoRecord } from "@/lib/google-sheets";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Car, PlusCircle } from "lucide-react";
import { Suspense } from "react";
import { revalidatePath } from "next/cache";

async function submitVehiculo(formData: FormData) {
  "use server";
  const data = {
    Matricula: formData.get("matricula"),
    Marca: formData.get("marca"),
    Modelo: formData.get("modelo"),
    Año: formData.get("ano"),
    Km_Inicial: formData.get("km_inicial"),
    Km_Actual: formData.get("km_inicial"), // El KM actual es igual al inicial al registrar
    Siguiente_Mto_Km: (parseInt(formData.get("km_inicial") as string || "0") + 10000).toString(),
    Siguiente_Mto_Fecha: "Pendiente"
  };
  await addVehiculoRecord(data);
  revalidatePath("/vehiculos");
}

async function VehiculosList() {
  const vehiculos = await getVehiculosData();
  
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Matrícula</TableHead>
          <TableHead>Marca/Modelo</TableHead>
          <TableHead>Año</TableHead>
          <TableHead>Km Inicial</TableHead>
          <TableHead>Último Km Registrado</TableHead>
          <TableHead>Próx. Mantenimiento</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {vehiculos.map((v: any, i: number) => (
          <TableRow key={i}>
            <TableCell className="font-medium">{v.Matricula}</TableCell>
            <TableCell>{v.Marca} {v.Modelo}</TableCell>
            <TableCell>{v.Año}</TableCell>
            <TableCell>{v.Km_Inicial || '0'}</TableCell>
            <TableCell className="font-bold">{v.Km_Actual || '0'}</TableCell>
            <TableCell>
              {v.Siguiente_Mto_Km} km <br/>
              <span className="text-muted-foreground text-xs">{v.Siguiente_Mto_Fecha}</span>
            </TableCell>
          </TableRow>
        ))}
        {vehiculos.length === 0 && (
          <TableRow>
            <TableCell colSpan={6} className="text-center text-muted-foreground py-4">No hay vehículos registrados</TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

export default function VehiculosPage() {
  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Gestión de Vehículos</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-7 lg:grid-cols-7">
        
        {/* Formulario de Alta de Vehículos */}
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Registrar Vehículo</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={submitVehiculo} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="matricula">Matrícula</Label>
                <Input id="matricula" name="matricula" placeholder="Ej: ABC-123" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="marca">Marca</Label>
                  <Input id="marca" name="marca" placeholder="Toyota" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="modelo">Modelo</Label>
                  <Input id="modelo" name="modelo" placeholder="Hilux" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ano">Año</Label>
                  <Input id="ano" name="ano" type="number" placeholder="2024" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="km_inicial">Km Inicial</Label>
                  <Input id="km_inicial" name="km_inicial" type="number" placeholder="0" required />
                </div>
              </div>
              <Button type="submit" className="w-full mt-4">
                <PlusCircle className="mr-2 h-4 w-4" /> Agregar Flota
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Tabla de Vehículos */}
        <Card className="col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Car className="mr-2 h-5 w-5" />
              Flota Actual
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div className="flex justify-center p-8 text-muted-foreground">Cargando vehículos...</div>}>
              <VehiculosList />
            </Suspense>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
