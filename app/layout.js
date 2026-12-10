import "./globals.css";

export const metadata = {
  title: "Verificador de alumnos · Out Chile",
  robots: { index: false, follow: false },
};
export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body><main className="contenedor">{children}</main></body>
    </html>
  );
}
