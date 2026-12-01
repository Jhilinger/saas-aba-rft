import Link from 'next/link'
import { Panel } from '../../../ui'
import { construirGrafoEntrenado, estanConectadas, pasoDeSecuenciaHabilitado, type ParEntrenado } from '../../tomar-datos/rft/[programaId]/relaciones-rft'

// Hoja de ruta de un grupo: todos los entrenamientos y tests del programa, en el
// orden en que se hacen, con su estado y el siguiente resaltado. El terapeuta no
// tiene que decidir qué toca: «Empezar» abre la toma de datos con ese bloque
// recomendado. Lo que no está en la secuencia (sondas) se lista aparte.

export type PasoGrupo = { fase: string; origen: string; destino: string; nombre?: string; ejemplo: string | null }

export type DominioFase = {
  grupo: string
  fase: string
  posicion_origen: string
  posicion_destino: string
  forma_respuesta: string
  dominado: boolean
  via_entrenamiento: boolean
}

const NOMBRES_FASE: Record<string, string> = {
  entrenamiento: 'Enseñar',
  test_mutuo: 'Test de vínculo mutuo',
  test_combinatorio: 'Test de vínculo combinatorio',
  transformacion_funciones: 'Test de transformación de funciones',
  generalizacion: 'Test de generalización',
  mantenimiento: 'Sonda de mantenimiento',
  linea_base: 'Sonda de línea base',
}

export type Estado = 'derivado' | 'generalizado' | 'dominado' | 'en_curso' | 'pendiente'

export function estadoDe(dominio: DominioFase[], grupo: string, paso: PasoGrupo, forma: string): Estado {
  const d = dominio.find(
    (x) => x.grupo === grupo && x.fase === paso.fase && x.posicion_origen === paso.origen && x.posicion_destino === paso.destino && (x.forma_respuesta ?? 'oyente') === forma
  )
  if (!d) return 'pendiente'
  if (!d.dominado) return 'en_curso'
  if (paso.fase !== 'entrenamiento' && !d.via_entrenamiento) return paso.fase === 'generalizacion' ? 'generalizado' : 'derivado'
  return 'dominado'
}

function Insignia({ estado, forma }: { estado: Estado; forma: string }) {
  const icono = forma === 'hablante' ? '🗣' : '👂'
  const estilos: Record<Estado, [string, string]> = {
    derivado: ['bg-indigo-50 text-indigo-700', '✓ Derivado'],
    generalizado: ['bg-indigo-50 text-indigo-700', '✓ Generalizado'],
    dominado: ['bg-emerald-50 text-emerald-700', '✓ Aprendido'],
    en_curso: ['bg-amber-50 text-amber-700', 'En curso'],
    pendiente: ['bg-slate-100 text-slate-400', 'Pendiente'],
  }
  const [clase, texto] = estilos[estado]
  return (
    <span
      className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${clase}`}
      title={
        estado === 'derivado'
          ? 'Superó el test a la primera, sin ayudas: relación emergente sin enseñanza directa'
          : estado === 'generalizado'
            ? 'Superó el test con estímulos que no se han enseñado, a la primera y sin ayudas'
            : undefined
      }
    >
      {icono} {texto}
    </span>
  )
}

export default function PasosGrupo({
  programaAlumnoId,
  grupo,
  grupos,
  pasos,
  dominio,
  soloLectura,
  esAbstraccion = false,
  cerradoPor = [],
  claveAbstraidaPara,
}: {
  programaAlumnoId: string
  grupo: string
  grupos: string[]
  pasos: PasoGrupo[]
  dominio: DominioFase[]
  soloLectura: boolean
  // Paso 0: el grupo es de abstracción de la clave
  esAbstraccion?: boolean
  // Grupos de abstracción sin dominar que mantienen cerrado este grupo
  cerradoPor?: string[]
  // Clave ya abstraída: primer grupo relacional, al que se pasa
  claveAbstraidaPara?: string
}) {
  const delGrupo = dominio.filter((d) => d.grupo === grupo)
  // Formas con datos en el programa (oyente siempre; hablante si ya se ha usado)
  const formas = ['oyente', ...(dominio.some((d) => d.forma_respuesta === 'hablante') ? ['hablante'] : [])]
  const hecho = (p: PasoGrupo, forma: string) => ['dominado', 'derivado', 'generalizado'].includes(estadoDe(dominio, grupo, p, forma))
  // El siguiente: el primero sin dominar como oyente (la forma con la que se empieza)
  const siguiente = pasos.findIndex((p) => !hecho(p, 'oyente'))
  const entrenados = (forma: string): ParEntrenado[] =>
    delGrupo.filter((d) => d.fase === 'entrenamiento' && d.dominado && (d.forma_respuesta ?? 'oyente') === forma)
  const abierto = (p: PasoGrupo) =>
    p.fase === 'entrenamiento' ||
    estanConectadas(construirGrafoEntrenado(entrenados('oyente'), grupo), p.origen, p.destino) ||
    pasoDeSecuenciaHabilitado(pasos, entrenados('oyente'), grupo, p.fase, p.origen, p.destino)
  const enSecuencia = new Set(pasos.map((p) => `${p.fase}|${p.origen}|${p.destino}`))
  const otros = delGrupo.filter((d) => !enSecuencia.has(`${d.fase}|${d.posicion_origen}|${d.posicion_destino}`))
  const siguienteGrupo = grupos[grupos.indexOf(grupo) + 1]
  const enlace = `/dashboard/tomar-datos/rft/${programaAlumnoId}?grupo=${encodeURIComponent(grupo)}`

  if (pasos.length === 0) return null
  return (
    <Panel className="space-y-3 p-4">
      <div>
        <p className="text-sm font-semibold text-slate-700">
          {esAbstraccion ? 'Paso 0 · Abstraer la clave — ' : 'Pasos de '}
          {grupo}
        </p>
        <p className="text-xs text-slate-500">
          {esAbstraccion
            ? 'Sin la clave abstraída no se puede aplicar a estímulos arbitrarios: los demás grupos se abren cuando un set que no se ha enseñado supera el test de generalización a la primera.'
            : 'Se hacen en este orden. Cada test se abre cuando está dominado el entrenamiento que va antes.'}
        </p>
      </div>
      {cerradoPor.length > 0 && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          🔒 Este grupo se abre cuando el alumno haya abstraído la clave. Antes hay que dominar: {cerradoPor.join(', ')}.
        </p>
      )}
      <ol className="space-y-2">
        {pasos.map((p, i) => {
          const actual = i === siguiente
          const cerrado = !abierto(p)
          return (
            <li
              key={`${p.fase}-${p.origen}-${p.destino}`}
              className={`rounded-lg border px-3 py-2 text-sm ${actual ? 'border-indigo-300 bg-indigo-50/60' : 'border-slate-100 bg-slate-50'}`}
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className={`font-medium ${actual ? 'text-indigo-800' : 'text-slate-700'}`}>
                    <span className="mr-1 text-slate-400">{i + 1}.</span>
                    {NOMBRES_FASE[p.fase] ?? p.fase}
                    {p.nombre ? (
                      <>
                        : {p.nombre}
                      </>
                    ) : p.origen === p.destino ? null : (
                      ` ${p.origen} → ${p.destino}`
                    )}
                    {cerrado && <span className="ml-2 text-xs font-normal text-slate-400">🔒 se abre al dominar el entrenamiento anterior</span>}
                  </p>
                  {p.ejemplo && <p className="mt-0.5 text-xs text-slate-500">«{p.ejemplo}»</p>}
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  {formas.map((f) => (
                    <Insignia key={f} estado={estadoDe(dominio, grupo, p, f)} forma={f} />
                  ))}
                  {actual && !soloLectura && !cerrado && cerradoPor.length === 0 && !(esAbstraccion && claveAbstraidaPara) && (
                    <Link href={enlace} className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700">
                      Empezar →
                    </Link>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ol>
      {esAbstraccion && claveAbstraidaPara && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          ✓ Clave abstraída: los demás sets de abstracción ya no hacen falta. Sigue con {claveAbstraidaPara}.
        </p>
      )}
      {siguiente < 0 && !(esAbstraccion && claveAbstraidaPara) && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          ✓ {grupo} completo.{' '}
          {siguienteGrupo && esAbstraccion
            ? `Sigue con ${siguienteGrupo}.`
            : siguienteGrupo
            ? `Sigue con ${siguienteGrupo}, o pasa una sonda de generalización (otra persona u otro sitio) con este grupo.`
            : 'Pasa una sonda de generalización (otra persona, otro sitio o estímulos nuevos) antes de dar el programa por dominado.'}
        </p>
      )}
      {otros.length > 0 && (
        <div className="space-y-1 border-t border-slate-100 pt-2">
          <p className="text-xs font-semibold text-slate-500">Otros registros</p>
          {otros.map((d, i) => (
            <p key={i} className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              {NOMBRES_FASE[d.fase] ?? d.fase} {d.posicion_origen} → {d.posicion_destino}
              <Insignia
                estado={!d.dominado ? 'en_curso' : d.fase !== 'entrenamiento' && !d.via_entrenamiento ? (d.fase === 'generalizacion' ? 'generalizado' : 'derivado') : 'dominado'}
                forma={d.forma_respuesta ?? 'oyente'}
              />
            </p>
          ))}
        </div>
      )}
    </Panel>
  )
}
