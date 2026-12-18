'use client'

import { useState } from 'react'
import { useFormStatus } from 'react-dom'
import { crearPrograma } from './actions'
import { useRouter } from 'next/navigation'
import { useToast } from '../../providers/toast-provider'
import { Button, Panel } from '../../ui'
import CamposDominio, { CampoArea } from './campos-dominio'
import type { EstructuraCurriculo } from './estructura'

function BotonCrear() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto px-4 py-3 sm:py-2 text-base sm:text-sm">
      {pending ? 'Creando...' : 'Crear programa'}
    </Button>
  )
}

const FORMATOS_REGISTRO = [
  { value: 'ensayo_discreto', label: 'Ensayo discreto (DTT) — % de acierto' },
  { value: 'tasa', label: 'Tasa / frecuencia' },
  { value: 'duracion', label: 'Duración' },
  { value: 'intervalo', label: 'Intervalo' },
  { value: 'latencia', label: 'Latencia' },
  { value: 'abc', label: 'Registro ABC' },
  { value: 'analisis_tareas', label: 'Análisis de tareas (encadenamiento)' },
]

export default function ProgramaForm({ esGlobal, estructura }: { esGlobal: boolean; estructura: EstructuraCurriculo }) {
  const [tipo, setTipo] = useState('aba_clasico')
  const [formatoRecogida, setFormatoRecogida] = useState('ensayo_discreto')
  const [nivelRft, setNivelRft] = useState('combinatorio')
  const router = useRouter()
  const toast = useToast()

  return (
    <Panel
      as="form"
      action={async (formData) => {
        const res = await crearPrograma(formData)
        if (res.error) {
          toast(res.error, 'error')
          return
        }
        if (res.id) router.push(`/dashboard/curriculo/${res.id}`)
      }}
      className="space-y-4 p-4 sm:p-6"
    >
      <h2 className="font-semibold text-slate-700">
        {esGlobal ? 'Nuevo programa del currículo (global, para todas las clínicas)' : 'Nuevo programa complementario (compartido con toda tu clínica)'}
      </h2>
      {!esGlobal && (
        <p className="-mt-2 text-sm text-slate-500">
          Los programas complementarios no forman parte del currículo: no tienen nivel ni dominio, no cuentan en
          los porcentajes de progreso y no bloquean el camino de cada área.
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-semibold text-slate-700">Nombre del programa</label>
          <input name="nombre" required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm" />
        </div>

        {esGlobal ? <CamposDominio estructura={estructura} /> : <CampoArea />}

        <div className="space-y-1">
          <label className="text-sm font-semibold text-slate-700">Tipo</label>
          <select
            name="tipo"
            required
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm"
          >
            <option value="aba_clasico">Aprendizaje Directo</option>
            <option value="rft">Aprendizaje Relacional</option>
          </select>
        </div>

        {tipo === 'aba_clasico' && (
          <>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-700">Tipo de registro</label>
              <select
                name="formato_recogida"
                value={formatoRecogida}
                onChange={(e) => setFormatoRecogida(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm"
              >
                {FORMATOS_REGISTRO.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            {formatoRecogida !== 'ensayo_discreto' && formatoRecogida !== 'abc' && formatoRecogida !== 'analisis_tareas' && (
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-700">Dirección del objetivo</label>
                <select
                  name="direccion_objetivo"
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm"
                >
                  <option value="aumentar">Aumentar la conducta</option>
                  <option value="reducir">Reducir la conducta</option>
                </select>
              </div>
            )}

            {formatoRecogida === 'analisis_tareas' && (
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-700">Dirección de la cadena</label>
                <select
                  name="direccion_cadena"
                  required
                  defaultValue="adelante"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm"
                >
                  <option value="adelante">Encadenamiento hacia adelante (se enseña el 1er paso primero)</option>
                  <option value="atras">Encadenamiento hacia atrás (se enseña el último paso primero)</option>
                </select>
              </div>
            )}
          </>
        )}

        {tipo === 'rft' && (
          <>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-700">Tipo de tarea relacional</label>
              <select
                name="nivel_rft"
                required
                value={nivelRft}
                onChange={(e) => setNivelRft(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm"
              >
                <option value="abstraccion">Abstracción de clave relacional (1 miembro, solo entrenamiento)</option>
                <option value="mutuo">Vínculo mutuo (2 miembros: A, B)</option>
                <option value="combinatorio">Vínculo combinatorio (3-5 miembros: A-E)</option>
                <option value="relacion_relaciones">Relacionar relaciones (razonamiento analógico)</option>
              </select>
            </div>

            {nivelRft !== 'relacion_relaciones' && (
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-700">Tipo de relación</label>
                <select
                  name="tipo_relacion"
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm"
                >
                  <option value="coordinacion">Coordinación</option>
                  <option value="distincion">Distinción</option>
                  <option value="oposicion">Oposición</option>
                  <option value="comparacion">Comparación</option>
                  <option value="jerarquia">Jerarquía</option>
                  <option value="espacial">Espacial</option>
                  <option value="temporal">Temporal</option>
                  <option value="condicional">Condicional</option>
                  <option value="causal">Causal</option>
                  <option value="deictica">Deíctico</option>
                </select>
              </div>
            )}
          </>
        )}

        <div className="sm:col-span-2 space-y-1">
          <label className="text-sm font-semibold text-slate-700">Objetivo / habilidad</label>
          <textarea
            name="objetivo"
            rows={2}
            placeholder="ej. Identificar colores primarios por su nombre"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm"
          />
        </div>

        <div className="sm:col-span-2 space-y-1">
          <label className="text-sm font-semibold text-slate-700">Materiales</label>
          <textarea
            name="materiales"
            rows={2}
            placeholder="ej. Tarjetas de colores, objetos de distintos colores"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm"
          />
        </div>

        <div className="sm:col-span-2 space-y-1">
          <label className="text-sm font-semibold text-slate-700">Instrucciones para el terapeuta</label>
          <textarea name="instrucciones_terapeuta" rows={3} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm" />
        </div>

        <div className="sm:col-span-2 space-y-1">
          <label className="text-sm font-semibold text-slate-700">Ayudas posibles</label>
          <textarea
            name="ayudas_posibles"
            rows={2}
            placeholder="ej. Verbal, modelado al inicio, retirar gradualmente"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm"
          />
        </div>

        {(tipo !== 'aba_clasico' || formatoRecogida === 'ensayo_discreto') && (
          <>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-700">Ensayos por bloque</label>
              <input name="ensayos_por_bloque" type="number" defaultValue="10" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm" />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-700">Bloques consecutivos para dominio</label>
              <input name="bloques_para_dominio" type="number" defaultValue="3" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm" />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-700">% de acierto para dominio</label>
              <input name="porcentaje_dominio" type="number" step="0.01" defaultValue="90" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm" />
            </div>
          </>
        )}

        <div className="sm:col-span-2 space-y-1">
          <label className="text-sm font-semibold text-slate-700">Vídeo de ejemplo (opcional)</label>
          <input
            name="video_url"
            type="url"
            placeholder="https://youtube.com/watch?v=... (recomendado: subido como 'No listado')"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm"
          />
        </div>
      </div>

      <BotonCrear />
    </Panel>
  )
}