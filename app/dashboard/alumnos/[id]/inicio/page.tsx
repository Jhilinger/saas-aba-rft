import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { cargarMantenimientoPendiente } from '../mantenimiento'
import { cargarAlertas } from '../../../cargar-alertas'
import { ALERTA } from '../../../alertas-progreso'
import { puedeDisenar } from '../../../permisos'
import { cargarModulos, rutaModulo, type Modulo } from '../modulos/cargar-modulos'
import { textoUltimoDato } from '../modulos/presentacion'
import CirculosModulos, { type Circulo, type FilaCirculo } from '../modulos/circulos-modulos'
import { COLOR_MODULO } from '../../../../logo-circulos'

// La ficha del alumno (decidido con el usuario el 2026-12-17): sin PEI, solo los módulos, cada uno
// con lo que toca y su progreso. Desde el 2026-12-18, en tres círculos: Naming, AARRing (los
// operantes relacionales) y Lectoescritura, que reúne Lectura y Escritura (dos módulos por debajo).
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
    supabase.from('programas_alumno').select('id, nombre, tipo, estado').eq('alumno_id', alumnoId),
    disena ? cargarAlertas(supabase, [alumnoId]) : Promise.resolve([]),
  ])
  const mantenimiento = await cargarMantenimientoPendiente(supabase, copias ?? [])
  const pendientes = [
    ...mantenimiento.map((m) => ({ texto: `Sonda de mantenimiento de las ${m.semanas} semanas: ${m.nombre}`, href: `/dashboard/tomar-datos/rft/${m.id}` })),
    ...alertas.map((u) => ({
      texto: `${u.alertas.map((a) => ALERTA[a.tipo].titulo).join(', ')}: ${u.programaNombre} (${u.unidad})`,
      href: u.tipo === 'rft' ? `/dashboard/programas-rft/${u.programaId}` : `/dashboard/programas/${u.programaId}`,
    })),
  ]
  const base = `/dashboard/alumnos/${alumnoId}`

  // Una fila del panel por módulo: el programa que toca y el botón para trabajarlo
  const fila = (m: Modulo, titulo: string, boton: string): FilaCirculo => {
    const total = m.programas.length
    const posicion = m.actual ? m.programas.indexOf(m.actual) + 1 : total
    return {
      titulo: m.letra === 'N' ? `${titulo} · etapa ${posicion} de ${total}` : m.actual?.codigo && total > 1 ? `${titulo} · ${m.actual.codigo}` : titulo,
      actual: m.actual?.nombre ?? null,
      dato: textoUltimoDato(m.ultimoDato),
      href: m.actual?.href ?? null,
      baseId: m.actual && !m.actual.href ? m.actual.baseId : null,
      boton: m.actual?.estado === 'dominado' ? 'Ver' : boton,
      rutaModulo: rutaModulo(alumnoId, m.letra),
    }
  }
  const pct = (ms: Modulo[]) => {
    const total = ms.reduce((s, m) => s + m.programas.length, 0)
    return total ? Math.round((ms.reduce((s, m) => s + m.dominados, 0) / total) * 100) : 0
  }
  const de = (letra: string) => modulos.find((m) => m.letra === letra)
  const [n, r, l, e] = [de('N'), de('R'), de('L'), de('E')]
  const circulos: Circulo[] = [
    ...(n ? [{ k: 'n', nombre: 'Naming', color: COLOR_MODULO.naming, tinta: '#111111', pct: pct([n]), filas: [fila(n, 'Naming', 'Trabajar')] }] : []),
    ...(r ? [{ k: 'a', nombre: 'AARRing', color: COLOR_MODULO.aarring, tinta: '#ffffff', pct: pct([r]), filas: [fila(r, 'AARRing', 'Trabajar')] }] : []),
    ...(l || e
      ? [{
          k: 'le',
          nombre: 'Lectoescritura',
          color: COLOR_MODULO.lectoescritura,
          tinta: '#ffffff',
          pct: pct([l, e].filter((x): x is Modulo => !!x)),
          filas: [...(l ? [fila(l, 'Lectura', 'Leer')] : []), ...(e ? [fila(e, 'Escritura', 'Escribir')] : [])],
        }]
      : []),
  ]
  // Al abrir la ficha se ve el módulo con el dato más reciente
  const reciente = [{ k: 'n', f: n?.ultimoDato }, { k: 'a', f: r?.ultimoDato }, { k: 'le', f: [l?.ultimoDato, e?.ultimoDato].filter(Boolean).sort().at(-1) }]
    .filter((x) => x.f)
    .sort((x, y) => (y.f ?? '').localeCompare(x.f ?? ''))[0]?.k ?? 'n'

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

      <CirculosModulos alumnoId={alumnoId} circulos={circulos} inicial={reciente} disena={disena} />

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <Link href={`${base}/progreso`} className="font-medium text-indigo-600 hover:underline">
          📈 Progreso e informes
        </Link>
        <Link href={`${base}/preferencias`} className="font-medium text-indigo-600 hover:underline">
          ⭐ Preferencias del alumno
        </Link>
      </div>
    </div>
  )
}
