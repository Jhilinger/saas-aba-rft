import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { cargarMantenimientoPendiente } from '../mantenimiento'
import { cargarAlertas } from '../../../cargar-alertas'
import { ALERTA } from '../../../alertas-progreso'
import { puedeDisenar } from '../../../permisos'
import { cargarModulos, pctModulo, rutaModulo, type Modulo } from '../modulos/cargar-modulos'
import { usaNamingGenerado } from '../../../naming-generado'
import CirculosModulos, { type Circulo } from '../modulos/circulos-modulos'
import { COLOR_MODULO } from '../../../../logo-circulos'

// La ficha del alumno (decidido con el usuario el 2026-12-17): sin PEI, solo los módulos, cada uno
// con lo que toca y su progreso. Desde el 2026-12-18, en círculos: Naming, AARRing (los
// operantes relacionales) y Lectoescritura, que reúne Lectura y Escritura (dos módulos por debajo);
// desde el 2026-12-19, delante, Habilidades básicas (naranja).
// Cada círculo entra en su área.
// Encima, lo pendiente (sondas de mantenimiento y alertas de estancamiento); debajo, los enlaces a
// Progreso (general, con los informes) y a las preferencias del alumno

export default async function InicioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: alumnoId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: alumno } = await supabase.from('alumnos').select('id, clinica_id').eq('id', alumnoId).single()
  if (!alumno) notFound()

  const disena = await puedeDisenar(supabase)
  const [modulos, { data: copias }, alertas] = await Promise.all([
    cargarModulos(supabase, alumno),
    supabase.from('programas_alumno').select('id, nombre, tipo, estado, secuencia_rft').eq('alumno_id', alumnoId),
    disena ? cargarAlertas(supabase, [alumnoId]) : Promise.resolve([]),
  ])
  // Sin sondas de mantenimiento en el Naming: la pantalla de sets no las tiene (usuario, 2026-12-22)
  const mantenimiento = await cargarMantenimientoPendiente(supabase, (copias ?? []).filter((c) => !usaNamingGenerado(c.secuencia_rft)))
  const pendientes = [
    ...mantenimiento.map((m) => ({ texto: `Sonda de mantenimiento de las ${m.semanas} semanas: ${m.nombre}`, href: `/dashboard/tomar-datos/rft/${m.id}` })),
    ...alertas.map((u) => ({
      texto: `${u.alertas.map((a) => ALERTA[a.tipo].titulo).join(', ')}: ${u.programaNombre} (${u.unidad})`,
      href: u.tipo === 'rft' ? `/dashboard/programas-rft/${u.programaId}` : `/dashboard/programas/${u.programaId}`,
    })),
  ]
  const base = `/dashboard/alumnos/${alumnoId}`

  // Avance de un área: la media del de sus programas (Lectoescritura reúne dos módulos)
  // (el Naming cuenta las categorías dadas por aprendidas: pctModulo)
  const pct = (ms: Modulo[]) => pctModulo(ms.length === 1 ? ms[0].letra : '', ms.flatMap((m) => m.programas))
  const de = (letra: string) => modulos.find((m) => m.letra === letra)
  const [h, n, r, l, e] = [de('H'), de('N'), de('R'), de('L'), de('E')]
  const circulos: Circulo[] = [
    ...(h ? [{ k: 'h', nombre: 'Habilidades básicas', color: COLOR_MODULO.basicas, tinta: '#ffffff', pct: pct([h]), href: rutaModulo(alumnoId, 'H') }] : []),
    ...(n ? [{ k: 'n', nombre: 'Naming', color: COLOR_MODULO.naming, tinta: '#ffffff', pct: pct([n]), href: rutaModulo(alumnoId, 'N') }] : []),
    ...(r ? [{ k: 'a', nombre: 'AARRing', color: COLOR_MODULO.aarring, tinta: '#ffffff', pct: pct([r]), href: rutaModulo(alumnoId, 'R') }] : []),
    ...(l || e
      ? [{ k: 'le', nombre: 'Lectoescritura', color: COLOR_MODULO.lectoescritura, tinta: '#ffffff', pct: pct([l, e].filter((x): x is Modulo => !!x)), href: rutaModulo(alumnoId, 'LE') }]
      : []),
  ]

  return (
    <div className="space-y-6">
      {pendientes.length > 0 && (
        <ul className="space-y-1">
          {pendientes.slice(0, 3).map((a) => (
            <li key={`${a.href}-${a.texto}`}>
              <Link href={a.href} className="block rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 hover:bg-amber-100">
                {a.texto}
              </Link>
            </li>
          ))}
          {pendientes.length > 3 && <li className="px-3 text-xs text-slate-500">y {pendientes.length - 3} avisos más</li>}
        </ul>
      )}

      <CirculosModulos circulos={circulos} />

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <Link href={`${base}/progreso`} className="font-medium text-indigo-600 hover:underline">
          📈 Progreso e informes
        </Link>
        <Link href={`${base}/preferencias`} className="font-medium text-indigo-600 hover:underline">
          ⭐ Preferencias del alumno
        </Link>
        <Link href={`${base}/reforzadores`} className="font-medium text-indigo-600 hover:underline">
          🎁 Reforzadores de la tableta
        </Link>
      </div>
    </div>
  )
}
