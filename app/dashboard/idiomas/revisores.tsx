'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../ui'
import { useToast } from '../../providers/toast-provider'
import { useTextos } from '../textos/cliente'
import { asignarRevisor } from './actions'

// Superadmin: quién revisa cada idioma
export default function Revisores({ revisores, idiomas }: { revisores: { email: string; nombre: string; idioma: string }[]; idiomas: string[] }) {
  const T = useTextos().idiomas
  const router = useRouter()
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [idioma, setIdioma] = useState(idiomas[0] ?? '')
  const [ocupado, iniciar] = useTransition()
  const cambiar = (correo: string, valor: string | null) =>
    iniciar(async () => {
      const r = await asignarRevisor(correo, valor)
      if (r.error) return toast(r.error, 'error')
      setEmail('')
      router.refresh()
    })
  return (
    <Panel className="space-y-3 p-4">
      <div>
        <p className="text-sm font-semibold text-slate-700">{T.revisores}</p>
        <p className="text-xs text-slate-500">{T.revisoresAyuda}</p>
      </div>
      {revisores.length === 0 ? (
        <p className="text-sm text-slate-500">{T.sinRevisores}</p>
      ) : (
        <ul className="divide-y divide-slate-100 text-sm">
          {revisores.map((r) => (
            <li key={r.email} className="flex flex-wrap items-center gap-2 py-2">
              <span className="text-slate-800">{r.nombre}</span>
              <span className="text-slate-500">{r.email}</span>
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">{T.nombres[r.idioma] ?? r.idioma}</span>
              <Button variant="secondary" onClick={() => cambiar(r.email, null)} disabled={ocupado} className="ml-auto px-3 py-1 text-xs">
                {T.quitar}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (email.trim()) cambiar(email, idioma)
        }}
      >
        <label className="min-w-0 flex-1 text-xs text-slate-500">
          {T.email}
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </label>
        <label className="text-xs text-slate-500">
          {T.idioma}
          <select value={idioma} onChange={(e) => setIdioma(e.target.value)} className="mt-1 block rounded-lg border border-slate-300 px-3 py-2 text-sm">
            {idiomas.map((i) => (
              <option key={i} value={i}>
                {T.nombres[i] ?? i}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit" disabled={ocupado || !idioma} className="px-3 py-2 text-sm">
          {T.asignar}
        </Button>
      </form>
    </Panel>
  )
}
