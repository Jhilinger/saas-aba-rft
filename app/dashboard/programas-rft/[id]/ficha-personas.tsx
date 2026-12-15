'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../../ui'
import { useToast } from '../../../providers/toast-provider'
import { guardarPersonasDeicticas } from '../../tomar-datos/rft/[programaId]/actions'
import { PERSONAS_MINIMAS, type PersonaDeictica } from '../../deicticos-generada'
import { useTextos } from '../../textos/cliente'

// Ficha de personas de «Derivar Relaciones Deícticas» (fase 2): las rellena el terapeuta con
// gente que el alumno conoce bien; la app pregunta «Si ahora fueras…» con sus datos
type Borrador = { id: string; nombre: string; donde: string; hace: string; gusta: string; extraPregunta: string; extraRespuesta: string }
const VACIA: Borrador = { id: '', nombre: '', donde: '', hace: '', gusta: '', extraPregunta: '', extraRespuesta: '' }

export default function FichaPersonas({ programaAlumnoId, personas, soloLectura }: { programaAlumnoId: string; personas: PersonaDeictica[]; soloLectura: boolean }) {
  const t = useTextos()
  const F = t.deicticos.ficha
  const router = useRouter()
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const [borrador, setBorrador] = useState<Borrador | null>(null)

  const guardar = (lista: Partial<PersonaDeictica>[]) =>
    startTransition(async () => {
      const r = await guardarPersonasDeicticas(programaAlumnoId, lista)
      if (r.error) toast(r.error, 'error')
      else {
        setBorrador(null)
        router.refresh()
      }
    })

  const aceptar = () => {
    if (!borrador) return
    const b = { ...borrador, extraPregunta: borrador.extraPregunta || undefined, extraRespuesta: borrador.extraRespuesta || undefined }
    const lista = borrador.id ? personas.map((p) => (p.id === borrador.id ? { ...p, ...b } : p)) : [...personas, { ...b, id: '' }]
    guardar(lista)
  }

  const completo = borrador && borrador.nombre.trim() && borrador.donde.trim() && borrador.hace.trim() && borrador.gusta.trim()
  const campo = (k: keyof Borrador, etiqueta: string, ejemplo: string) => (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium text-slate-700">{etiqueta}</span>
      <input
        id={`persona-${k}`}
        className="rounded-lg border border-slate-200 px-3 py-1.5"
        value={borrador?.[k] ?? ''}
        placeholder={ejemplo}
        maxLength={120}
        onChange={(e) => setBorrador((b) => (b ? { ...b, [k]: e.target.value } : b))}
      />
    </label>
  )

  return (
    <Panel className="space-y-3 p-4 text-sm sm:p-5">
      <div>
        <p className="font-semibold text-slate-700">{F.titulo}</p>
        <p className="text-slate-600">{F.ayuda(PERSONAS_MINIMAS)}</p>
      </div>
      {personas.length > 0 && (
        <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
          {personas.map((p) => (
            <li key={p.id} className="flex flex-wrap items-start justify-between gap-2 px-3 py-2">
              <div className="min-w-0">
                <p className="font-medium text-slate-800">
                  {p.nombre}
                  {p.noSabe && <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">{F.noSabe}</span>}
                  {p.comprobada && <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">{F.comprobada}</span>}
                </p>
                <p className="text-slate-500">{F.resumen(p.donde, p.hace, p.gusta)}</p>
                {p.extraPregunta && <p className="text-slate-500">{p.extraPregunta} → {p.extraRespuesta}</p>}
              </div>
              {!soloLectura && (
                <span className="flex gap-2">
                  <button className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600" onClick={() => setBorrador({ ...VACIA, ...p, extraPregunta: p.extraPregunta ?? '', extraRespuesta: p.extraRespuesta ?? '' })}>
                    {F.editar}
                  </button>
                  <button className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-rose-600" disabled={pendiente} onClick={() => guardar(personas.filter((x) => x.id !== p.id))}>
                    {F.quitar}
                  </button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      {!soloLectura && !borrador && (
        <Button onClick={() => setBorrador({ ...VACIA })} disabled={pendiente}>
          {F.anadir}
        </Button>
      )}
      {borrador && (
        <div className="space-y-3 rounded-lg border border-indigo-200 bg-indigo-50/40 p-3">
          <div className="grid gap-3 sm:grid-cols-2">
            {campo('nombre', F.nombre, F.ejNombre)}
            {campo('donde', F.donde, F.ejDonde)}
            {campo('hace', F.hace, F.ejHace)}
            {campo('gusta', F.gusta, F.ejGusta)}
            {campo('extraPregunta', F.extraPregunta, F.ejExtraPregunta)}
            {campo('extraRespuesta', F.extraRespuesta, F.ejExtraRespuesta)}
          </div>
          <div className="flex gap-2">
            <Button onClick={aceptar} disabled={pendiente || !completo}>
              {F.guardar}
            </Button>
            <button className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600" onClick={() => setBorrador(null)}>
              {F.cancelar}
            </button>
          </div>
        </div>
      )}
    </Panel>
  )
}
