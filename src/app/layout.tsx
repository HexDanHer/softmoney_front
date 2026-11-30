import type { Metadata } from "next";
import { AuthProvider } from "@/shared/auth/auth-context";
import "@/modules/accounting/accounting.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "SoftMoney | Gestión integral",
  description: "Plataforma unificada de contabilidad, inventario y recursos humanos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
