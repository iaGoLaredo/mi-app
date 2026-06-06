import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Campus Padelprix 2026",
};

const menu = [
  { href: "/", label: "🏠 Inicio" },
  { href: "/inscritos", label: "👦 Inscritos" },
  { href: "/semanas", label: "📅 Semanas" },
  { href: "/comedor", label: "🍽️ Comedor" },
  { href: "/autobus", label: "🚌 Autobús" },
  { href: "/pagos", label: "💶 Pagos" },
  { href: "/alergias", label: "⚠️ Alergias" },
  { href: "/grupos", label: "👥 Grupos" },
  { href: "/mensajes", label: "💬 Mensajes" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="flex min-h-screen bg-gray-100">
        <aside className="w-56 bg-green-700 text-white flex flex-col p-4 gap-2 min-h-screen">
          <div className="mb-6">
            <h1 className="text-xl font-bold">🎾 Padelprix</h1>
            <p className="text-green-200 text-sm">Campus 2026</p>
          </div>
          {menu.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3 py-2 rounded-lg hover:bg-green-600 transition text-sm font-medium"
            >
              {item.label}
            </Link>
          ))}
        </aside>
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </body>
    </html>
  );
}