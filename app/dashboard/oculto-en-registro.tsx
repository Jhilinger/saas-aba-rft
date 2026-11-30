'use client'

import { usePathname } from 'next/navigation'

// Mientras se toman datos, el menú se oculta en tabletas y móviles para que la
// pantalla de registro ocupe todo el ancho (se vuelve con «← Volver»). En
// pantallas grandes (xl) se sigue viendo
export default function OcultoEnRegistro({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const enRegistro = pathname.startsWith('/dashboard/tomar-datos/')
  return <div className={enRegistro ? 'hidden xl:contents' : 'contents'}>{children}</div>
}
