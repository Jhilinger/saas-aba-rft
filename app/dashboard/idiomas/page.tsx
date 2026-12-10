import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { Panel } from '../../ui'
import { IDIOMA_BASE, textosDe } from '../textos'
import { crearCodificador } from '../curriculo/estructura'
import { cargarEstructuraCurriculo } from '../curriculo/estructura-servidor'
import { accesoRevision, resumenProgramas } from './datos'
import Revisores from './revisores'

// Traducciones del currículo: lista de programas con su avance en el idioma que se revisa
export default async function IdiomasPage({ searchParams }: { searchParams: Promise<{ idioma?: string; q?: string }> }) {
  const { idioma: pedido, q } = await searchParams
  const supabase = await createClient()
  const acceso = await accesoRevision(supabase, pedido)
  if (!acceso) redirect('/dashboard')
  // Pantalla para el revisor: textos en castellano (el idioma de la app de su clínica puede ser otro)
  const t = textosDe(IDIOMA_BASE)
  const T = t.idiomas

  const revisores = acceso.superadmin
    ? ((await supabase.from('perfiles').select('email, nombre, revisa_idioma').not('revisa_idioma', 'is', null)).data ?? []).map((r) => ({
        email: r.email ?? '',
        nombre: r.nombre ?? '',
        idioma: r.revisa_idioma ?? '',
      }))
    : []

  if (!acceso.idioma) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
        <h1 className="text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">{T.titulo}</h1>
        <Panel className="p-5 text-sm text-slate-600">{T.soloCastellano}</Panel>
      </div>
    )
  }

  const [programas, estructura] = await Promise.all([resumenProgramas(supabase, acceso.idioma), cargarEstructuraCurriculo(supabase)])
  const codificador = crearCodificador(estructura)
  const filtro = (q ?? '').trim().toLowerCase()
  const lista = programas
    .map((p) => ({ ...p, codigo: codificador.codigo(p), ordenGlobal: codificador.ordenGlobal(p) }))
    .filter((p) => !filtro || p.nombre.toLowerCase().includes(filtro) || (p.codigo ?? '').startsWith(filtro))
    .sort((a, b) => (a.ordenGlobal ?? Infinity) - (b.ordenGlobal ?? Infinity) || a.nombre.localeCompare(b.nombre))
  const enlace = (id: string) => `/dashboard/idiomas/${id}?idioma=${acceso.idioma}`

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">{T.titulo}</h1>
        <p className="mt-1 text-sm text-slate-500">{T.intro}</p>
      </div>

      {acceso.superadmin && <Revisores revisores={revisores} idiomas={acceso.idiomas} />}

      <form className="flex flex-wrap items-end gap-3">
        {acceso.idiomas.length > 1 && (
          <label className="text-xs text-slate-500">
            {T.idioma}
            <select name="idioma" defaultValue={acceso.idioma} className="mt-1 block rounded-lg border border-slate-300 px-3 py-2 text-sm">
              {acceso.idiomas.map((i) => (
                <option key={i} value={i}>
                  {T.nombres[i] ?? i}
                </option>
              ))}
            </select>
          </label>
        )}
        {acceso.idiomas.length === 1 && <input type="hidden" name="idioma" value={acceso.idioma} />}
        <label className="min-w-0 flex-1 text-xs text-slate-500">
          {T.buscar}
          <input name="q" defaultValue={q ?? ''} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </label>
      </form>

      <Panel className="p-4">
        <Link href={enlace('generales')} className="text-sm font-medium text-indigo-700 hover:underline">
          {T.generales} →
        </Link>
      </Panel>

      <Panel className="overflow-hidden">
        <ul className="divide-y divide-slate-100">
          {lista.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-sm">
              <span className="w-14 shrink-0 font-mono text-xs text-slate-500">{p.codigo}</span>
              <Link href={enlace(p.id)} className="min-w-0 flex-1 text-slate-800 hover:text-indigo-700">
                {p.nombre}
              </Link>
              {p.requiereAdaptacion && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">{T.adaptar}</span>}
              {p.revisado && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800">✓ {T.programaRevisado}</span>}
              <span className="w-32 text-right text-xs text-slate-500">{T.progreso(p.traducidos, p.total)}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  )
}
