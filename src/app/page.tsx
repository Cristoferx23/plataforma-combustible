import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCombustibleData, getVehiculosData, getMantenibilidadData } from "@/lib/google-sheets";
import { AlertCircle, FileText, Droplet, Calculator } from "lucide-react";
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Suspense } from "react";

async function DashboardStats() {
  const combustible = await getCombustibleData();
  const vehiculos = await getVehiculosData();
  const mantenimientos = await getMantenibilidadData();

  // Estadísticas básicas
  const totalLitros = combustible.reduce((acc: number, item: any) => acc + parseFloat(item.Consumo_litros || '0'), 0);
  const totalGasto = combustible.reduce((acc: number, item: any) => acc + parseFloat(item.Costo_Total || '0'), 0);
  
  // Alertas de mantenimiento
  const mantenimientosAlertas = vehiculos.filter((v: any) => {
    const kmActual = parseInt(v.Km_Actual || '0');
    const kmProx = parseInt(v.Siguiente_Mto_Km || '0');
    return kmProx > 0 && (kmProx - kmActual) < 1000; // Alerta si faltan menos de 1000km
  });

  return (
    <>
      {mantenimientosAlertas.length > 0 && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Atención Requerida</AlertTitle>
          <AlertDescription>
            Hay {mantenimientosAlertas.length} vehículo(s) próximos a requerir mantenimiento (menos de 1000km restantes).
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Vehículos</CardTitle>
            <Calculator className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vehiculos.length}</div>
            <p className="text-xs text-muted-foreground">Activos en la flota</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Litros Consumidos</CardTitle>
            <Droplet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalLitros.toLocaleString()} L</div>
            <p className="text-xs text-muted-foreground">En total registrado</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gasto Total Combustible</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalGasto.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Moneda local</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Registros Históricos</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{combustible.length}</div>
            <p className="text-xs text-muted-foreground">Cargas almacenadas</p>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 mt-4">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Últimos Registros de Combustible</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {combustible.slice(-5).reverse().map((c: any, i: number) => (
                <div key={i} className="flex items-center border-b pb-2 last:border-0 last:pb-0">
                  <div className="ml-4 space-y-1">
                    <p className="text-sm font-medium leading-none">{c.Matricula} - {c['Destino / Ruta']}</p>
                    <p className="text-sm text-muted-foreground">
                      {c.Fecha_Hora}
                    </p>
                  </div>
                  <div className="ml-auto font-medium text-right">
                    <div className="text-green-500">{c.Consumo_litros} L</div>
                    <div className="text-xs text-muted-foreground">${c.Costo_Total}</div>
                  </div>
                </div>
              ))}
              {combustible.length === 0 && <p className="text-sm text-muted-foreground">No hay registros</p>}
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Mantenimientos Recientes</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
              {mantenimientos.slice(-5).reverse().map((m: any, i: number) => (
                <div key={i} className="flex items-center border-b pb-2 last:border-0 last:pb-0">
                  <div className="ml-4 space-y-1">
                    <p className="text-sm font-medium leading-none">{m.Matricula}</p>
                    <p className="text-sm text-muted-foreground">
                      {m.Tipo_Mantenimiento}
                    </p>
                  </div>
                  <div className="ml-auto font-medium text-destructive">
                    -${m.Costo}
                  </div>
                </div>
              ))}
              {mantenimientos.length === 0 && <p className="text-sm text-muted-foreground">No hay mantenimientos</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

export default function Dashboard() {
  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2 mb-4">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard de Flota</h2>
        <div className="flex items-center space-x-2">
          <Link href="/combustible">
            <Button><Droplet className="mr-2 h-4 w-4" /> Registrar Carga</Button>
          </Link>
        </div>
      </div>

      <Suspense fallback={
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1,2,3,4].map(i => (
            <Card key={i} className="animate-pulse">
              <div className="h-24 bg-muted"></div>
            </Card>
          ))}
        </div>
      }>
        <DashboardStats />
      </Suspense>
    </div>
  );
}
