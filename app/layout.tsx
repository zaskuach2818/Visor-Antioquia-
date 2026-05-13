import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'Visor Estadistico - Poblacion Indigena | Gobernacion de Antioquia',
  description: 'Sistema de Informacion de Pueblos Indigenas de Antioquia - Gerencia Indigena',
  icons: {
    icon: '/gobernacion.png',
    apple: '/gobernacion.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className="bg-slate-50">
      <body className="font-sans antialiased bg-slate-50">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
