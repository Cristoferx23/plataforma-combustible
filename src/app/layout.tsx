import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { Fuel, Car, Wrench, Home, FileSpreadsheet } from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Gestión de Flota",
  description: "Plataforma para gestión de combustible y mantenimiento de vehículos",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body className={`${inter.className} min-h-screen bg-background font-sans antialiased flex`}>
        {/* Sidebar */}
        <div className="w-64 border-r bg-card flex flex-col">
          <div className="h-16 flex items-center px-6 border-b font-bold tracking-tight text-lg text-primary">
            <Fuel className="mr-2 h-5 w-5" />
            FlotaManager
          </div>
          <nav className="flex-1 px-4 py-6 space-y-2">
            <Link href="/" className="flex items-center px-4 py-2 text-sm font-medium rounded-md hover:bg-accent hover:text-accent-foreground text-muted-foreground">
              <Home className="mr-3 h-5 w-5" />
              Dashboard
            </Link>
            <Link href="/combustible" className="flex flex-col px-4 py-2 text-sm font-medium rounded-md hover:bg-accent hover:text-accent-foreground text-muted-foreground">
              <div className="flex items-center">
                <Fuel className="mr-3 h-5 w-5" />
                Combustible
              </div>
            </Link>
            <Link href="/vehiculos" className="flex items-center px-4 py-2 text-sm font-medium rounded-md hover:bg-accent hover:text-accent-foreground text-muted-foreground">
              <Car className="mr-3 h-5 w-5" />
              Vehículos
            </Link>
            <Link href="/mantenimiento" className="flex items-center px-4 py-2 text-sm font-medium rounded-md hover:bg-accent hover:text-accent-foreground text-muted-foreground">
              <Wrench className="mr-3 h-5 w-5" />
              Mantenimiento
            </Link>
          </nav>
          
          <div className="p-4 border-t">
            <a 
              href="/api/download" 
              className="flex justify-center items-center w-full px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors"
              download
            >
              <FileSpreadsheet className="mr-2 h-4 w-4" />
              Descargar Excel
            </a>
          </div>
        </div>
        
        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-muted/40">
          {children}
        </main>
      </body>
    </html>
  );
}
