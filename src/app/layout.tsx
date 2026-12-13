import type { Metadata } from "next";
import { AuthProvider } from "@/shared/auth/auth-context";
import { ACCESS_KEY, API_URL, REFRESH_KEY } from "@/shared/lib/http";
import "./globals.css";

export const metadata: Metadata = {
  title: "SoftMoney | Gestión integral",
  description: "Plataforma unificada de contabilidad, inventario y recursos humanos.",
  icons: { icon: "/icon.webp", apple: "/icon.webp" },
};

// Se ejecuta antes del primer pintado: marca si hay una sesión por restaurar.
const sessionScript = `try{if(localStorage.getItem("${ACCESS_KEY}")||localStorage.getItem("${REFRESH_KEY}"))document.documentElement.dataset.session="1"}catch{}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href={new URL(API_URL).origin} crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: sessionScript }} />
      </head>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
