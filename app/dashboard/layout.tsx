import { createClient } from '@/utils/supabase/server'
import { puedeDisenar } from './permisos'
import { redirect } from 'next/navigation'
import { logout } from '../logout-action'
import MobileNav from './mobile-nav'
import DesktopSidebarNav from './desktop-sidebar-nav'
import OcultoEnRegistro from './oculto-en-registro'
import AbacontextIcon from '../abacontext-icon'
import { ConfirmProvider } from '../providers/confirm-provider'
import { ToastProvider } from '../providers/toast-provider'
import type { Enlace } from './alumno-nav-utils'
import { ProveedorIdioma } from './textos/cliente'
import { IDIOMA_BASE, idiomaValido, textosDe } from './textos'

function construirEnlaces(rol: string, tambienTerapeuta: boolean): Enlace[] {
  if (rol === 'superadmin') {
    return [
      { href: '/dashboard', label: 'Inicio' },
      { href: '/dashboard/clinicas', label: 'Clínicas' },
      { href: '/dashboard/curriculo', label: 'Currículo Base' },
      { href: '/dashboard/idiomas', label: textosDe(IDIOMA_BASE).idiomas.menu },
    ]
  }

  if (rol === 'clinica_admin') {
    const enlaces: Enlace[] = [
      { href: '/dashboard', label: 'Inicio' },
      { href: '/dashboard/facturacion', label: 'Suscripción', grupo: 'centro' },
      { href: '/dashboard/curriculo-base', label: 'Currículo', grupo: 'centro' },
      { href: '/dashboard/curriculo', label: 'Programas de la clínica', grupo: 'centro' },
      { href: '/dashboard/informes-lote', label: 'Informes en lote', grupo: 'centro' },
      { href: '/dashboard/equipo', label: 'Terapeutas', grupo: 'perfiles' },
      { href: '/dashboard/alumnos', label: 'Alumnos', grupo: 'perfiles' },
      { href: '/dashboard/ayuda', label: 'Ayuda' }
    ]
    if (tambienTerapeuta) {
      enlaces.push(
        { href: '/dashboard/mis-alumnos', label: 'Mis Alumnos', grupo: 'trabajo' },
        { href: '/dashboard/mis-programas', label: 'Mis programas', grupo: 'trabajo' }
      )
    }
    return enlaces
  }

  if (rol === 'terapeuta') {
    return [
      { href: '/dashboard', label: 'Inicio' },
      { href: '/dashboard/mis-alumnos', label: 'Mis Alumnos' },
      { href: '/dashboard/curriculo-base', label: 'Currículo' },
      { href: '/dashboard/mis-programas', label: 'Mis programas' },
      { href: '/dashboard/ayuda', label: 'Ayuda' }
    ]
  }

  return []
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('nombre, rol, activo, tambien_terapeuta, revisa_idioma, clinicas(tipo, idioma)')
    .eq('id', user.id)
    .single()

  // Sin acceso para familias (decidido el 2026-12-03: reciben los informes impresos a través
  // de los terapeutas) ni para las antiguas cuentas de familia o escuela
  const clinica = perfil?.clinicas as { tipo: string; idioma: string } | null
  const tipoCuenta = clinica?.tipo
  if (perfil?.rol === 'familia' || tipoCuenta === 'familia' || tipoCuenta === 'escuela') {
    await supabase.auth.signOut()
    redirect('/login?error=' + encodeURIComponent('Este acceso ya no está disponible. Tu centro te dará los informes de tu hijo o hija.'))
  }

  if (perfil && perfil.activo === false) {
    await supabase.auth.signOut()
    redirect('/login?error=' + encodeURIComponent('Tu cuenta ha sido desactivada. Contacta con tu clínica.'))
  }

  // «Mis programas» es diseño: sin ese permiso el terapeuta no lo ve
  const disena = await puedeDisenar(supabase)
  const enlacesRol = construirEnlaces(perfil?.rol ?? '', perfil?.tambien_terapeuta ?? false).filter(
    (e) => disena || e.href !== '/dashboard/mis-programas'
  )
  // Revisores de traducciones (profesional del país, lo asigna el superadmin)
  if (perfil?.revisa_idioma && perfil.rol !== 'superadmin') enlacesRol.push({ href: '/dashboard/idiomas', label: textosDe(IDIOMA_BASE).idiomas.menu })

  return (
    <ProveedorIdioma idioma={idiomaValido(clinica?.idioma)}>
    <ToastProvider>
    <ConfirmProvider>
    <div className="flex min-h-screen flex-col bg-slate-50 print:bg-white md:flex-row">
      <OcultoEnRegistro>
      <div className="print:hidden">
        <MobileNav enlaces={enlacesRol} nombre={perfil?.nombre ?? ''} rol={perfil?.rol ?? ''} />
      </div>

      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white p-5 md:flex print:hidden">
        <div className="mb-8">
          <div className="flex items-center gap-2">
            <AbacontextIcon className="w-6 h-6" />
            <p className="font-bold tracking-tight text-slate-800">abacontext</p>
          </div>
          <p className="text-xs text-slate-500">{perfil?.nombre}</p>
          <span className="mt-2 inline-block rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
            {perfil?.rol}
          </span>
        </div>

        <DesktopSidebarNav enlacesRol={enlacesRol} />

        <form action={logout}>
          <button
            type="submit"
            className="w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
          >
            Cerrar sesión
          </button>
        </form>
      </aside>
      </OcultoEnRegistro>

      <main className="flex-1 min-w-0">{children}</main>
    </div>
    </ConfirmProvider>
    </ToastProvider>
    </ProveedorIdioma>
  )
}