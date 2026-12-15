import type { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { estadoOposicion, faseRol, leerOposicion, nombreOposicion, relacionesDe, usaOposicionGenerada, type Relacion, type RolOposicion } from './oposicion-generada'
import { PARES_OPOSICION, type ParOposicion, type Polo } from './oposicion-pares'
import { elegirSimbolos } from './simbolos-arbitrarios'

type Supabase = Awaited<ReturnType<typeof createClient>>

function barajar<T>(lista: T[]): T[] {
  const c = [...lista]
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[c[i], c[j]] = [c[j], c[i]]
  }
  return c
}

// Par y polo de una imagen del banco
export function parDe(concepto: string | null | undefined): { par: ParOposicion; polo: Polo; opuesto: Polo } | null {
  if (!concepto) return null
  for (const par of PARES_OPOSICION) {
    if (par.a.concepto === concepto) return { par, polo: par.a, opuesto: par.b }
    if (par.b.concepto === concepto) return { par, polo: par.b, opuesto: par.a }
  }
  return null
}

// Tres pares de dimensiones distintas (y de familias distintas), primero los no usados
function elegirPares(candidatos: ParOposicion[], usados: Set<string>): ParOposicion[] | null {
  const orden = [...barajar(candidatos.filter((p) => !usados.has(p.a.concepto))), ...barajar(candidatos.filter((p) => usados.has(p.a.concepto)))]
  const elegidos: ParOposicion[] = []
  for (const p of orden) {
    if (elegidos.some((e) => e.dimension === p.dimension || (p.familia && e.familia === p.familia))) continue
    elegidos.push(p)
    if (elegidos.length === 3) return elegidos
  }
  return null
}

type Estimulo = { posicion: 'A' | 'B' | 'C'; nombre: string; concepto_imagen?: string | null; pantalla?: Json | null }
type ClaseNueva = { estimulos: Estimulo[]; relaciones?: { ab: Relacion; bc: Relacion } }

const imagen = (posicion: 'A' | 'B' | 'C', polo: Polo): Estimulo => ({ posicion, nombre: polo.nombre.charAt(0).toUpperCase() + polo.nombre.slice(1), concepto_imagen: polo.concepto })
const simbolo = (posicion: 'A' | 'B' | 'C', sim: string): Estimulo => ({ posicion, nombre: `Símbolo ${sim}`, pantalla: { sim } })

// Las cuatro combinaciones de relaciones de las redes (se usan tres distintas por red)
const TIPOS_RED: { ab: Relacion; bc: Relacion }[] = [
  { ab: 'contrario', bc: 'contrario' },
  { ab: 'contrario', bc: 'igual' },
  { ab: 'igual', bc: 'contrario' },
  { ab: 'igual', bc: 'igual' },
]

// Deja preparado el grupo de Oposición que toca (lo crea si hace falta)
export async function asegurarOposicion(supabase: Supabase, programaAlumnoId: string): Promise<boolean> {
  const { data: programa } = await supabase.from('programas_alumno').select('id, secuencia_rft').eq('id', programaAlumnoId).maybeSingle()
  if (!programa || !usaOposicionGenerada(programa.secuencia_rft)) return false
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('id, grupo, nombre, respuestas_esperadas, estimulos_rft(posicion, nombre, concepto_imagen, pantalla)').eq('programa_alumno_id', programaAlumnoId),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento, forma_respuesta').eq('programa_alumno_id', programaAlumnoId),
  ])
  const estado = estadoOposicion((clases ?? []).map((c) => c.grupo), dominio ?? [])
  if (!estado.crear) return false
  const { rol, mismosDe } = estado.crear
  const grupo = nombreOposicion(estado.siguienteN, rol)

  // Lo ya usado: pares (por su polo A) en cada fase y símbolos en todo el programa
  const usadosEn = (f: 'clave' | 'vinculo' | 'redes') =>
    new Set(
      (clases ?? [])
        .filter((c) => {
          const s = leerOposicion(c.grupo)
          return s && faseRol(s.rol) === f
        })
        .flatMap((c) => {
          const a = c.estimulos_rft.find((e) => e.posicion === 'A')
          const p = parDe(a?.concepto_imagen)
          return p ? [p.par.a.concepto] : []
        })
    )
  const simbolosUsados = new Set((clases ?? []).flatMap((c) => c.estimulos_rft.map((e) => (e.pantalla as { sim?: string } | null)?.sim).filter((x): x is string => !!x)))

  let nuevas: ClaseNueva[] = []
  const origen = mismosDe ? (clases ?? []).filter((c) => c.grupo === mismosDe).sort((x, y) => x.nombre.localeCompare(y.nombre)) : []

  if (rol === 'clave enseñar' || rol === 'clave probar') {
    if (origen.length) {
      nuevas = origen.map((c) => ({ estimulos: c.estimulos_rft.map((e) => ({ posicion: e.posicion as 'A' | 'B', nombre: e.nombre, concepto_imagen: e.concepto_imagen })) }))
    } else {
      const pares = elegirPares(
        PARES_OPOSICION.filter((p) => p.clave === (rol === 'clave enseñar' ? 'ensenar' : 'generalizar')),
        usadosEn('clave')
      )
      if (!pares) return false
      nuevas = pares.map((p) => {
        const [x, y] = Math.random() < 0.5 ? [p.a, p.b] : [p.b, p.a]
        return { estimulos: [imagen('A', x), imagen('B', y)] }
      })
    }
  } else if (rol === 'vínculo nuevo' || rol === 'red nueva') {
    const pares = elegirPares(PARES_OPOSICION, usadosEn(faseRol(rol)))
    const red = rol === 'red nueva'
    const sims = elegirSimbolos(simbolosUsados, red ? 6 : 3)
    if (!pares || !sims) return false
    const tipos = barajar(TIPOS_RED).slice(0, 3)
    nuevas = pares.map((p, i) => {
      const a = Math.random() < 0.5 ? p.a : p.b
      return red
        ? { estimulos: [imagen('A', a), simbolo('B', sims[i]), simbolo('C', sims[i + 3])], relaciones: tipos[i] }
        : { estimulos: [imagen('A', a), simbolo('B', sims[i])], relaciones: { ab: 'contrario', bc: 'contrario' } }
    })
  } else if (rol === 'red puente') {
    // Lo mismo que la red que falló, con imágenes: B y C son el polo que les toca
    nuevas = origen.flatMap((c) => {
      const a = c.estimulos_rft.find((e) => e.posicion === 'A')
      const p = parDe(a?.concepto_imagen)
      if (!p) return []
      const rel = relacionesDe(c.respuestas_esperadas)
      const poloB = rel.ab === 'contrario' ? p.opuesto : p.polo
      const poloC = rel.bc === 'contrario' ? (poloB === p.polo ? p.opuesto : p.polo) : poloB
      return [{ estimulos: [imagen('A', p.polo), imagen('B', poloB), imagen('C', poloC)], relaciones: rel }]
    })
  } else if (rol === 'red puente mixto' || rol === 'red puente símbolos') {
    // La misma red con sus símbolos (C, o B y C); cada símbolo guarda la foto de su polo en
    // concepto_imagen para darse la vuelta tras la respuesta (la tableta pinta el símbolo)
    nuevas = origen.flatMap((c) => {
      const est = (pos: string) => c.estimulos_rft.find((e) => e.posicion === pos)
      const p = parDe(est('A')?.concepto_imagen)
      const b = est('B')
      const cc = est('C')
      if (!p || !b || !cc) return []
      const rel = relacionesDe(c.respuestas_esperadas)
      const poloB = rel.ab === 'contrario' ? p.opuesto : p.polo
      const poloC = rel.bc === 'contrario' ? (poloB === p.polo ? p.opuesto : p.polo) : poloB
      const conPolo = (posicion: 'B' | 'C', e: { nombre: string; pantalla: unknown }, polo: Polo): Estimulo => ({ posicion, nombre: e.nombre, pantalla: e.pantalla as Json, concepto_imagen: polo.concepto })
      return [
        {
          estimulos: [imagen('A', p.polo), rol === 'red puente mixto' ? imagen('B', poloB) : conPolo('B', b, poloB), conPolo('C', cc, poloC)],
          relaciones: rel,
        },
      ]
    })
  } else {
    // Repasos y funciones: los mismos estímulos y relaciones que el grupo que falló
    nuevas = origen.map((c) => ({
      estimulos: c.estimulos_rft.map((e) => ({ posicion: e.posicion as 'A' | 'B' | 'C', nombre: e.nombre, concepto_imagen: e.concepto_imagen, pantalla: e.pantalla as Json })),
      relaciones: relacionesDe(c.respuestas_esperadas),
    }))
  }
  if (nuevas.length < 3) return false

  for (const [i, c] of nuevas.entries()) {
    const { data: clase, error } = await supabase
      .from('clases_rft')
      .insert({
        programa_alumno_id: programaAlumnoId,
        nombre: `Clase ${i + 1}`,
        grupo,
        tipo_relacion: 'oposicion',
        respuestas_esperadas: (c.relaciones ? { oposicion: c.relaciones } : {}) as Json,
        opciones_por_fase: {},
      })
      .select('id')
      .single()
    if (error || !clase) return false
    await supabase.from('estimulos_rft').insert(
      c.estimulos.map((e) => ({
        clase_id: clase.id,
        etiqueta: `${e.posicion}${estado.siguienteN}.${i + 1}`,
        nombre: e.nombre,
        posicion: e.posicion,
        concepto_imagen: e.concepto_imagen ?? null,
        pantalla: e.pantalla ?? null,
      }))
    )
  }
  return true
}

// El alumno no conoce las funciones de un par (comprobación al empezar el grupo): se cambia
// por otro par de otra dimensión y familia, y del polo que toque al azar. Solo en grupos
// nuevos de vínculo o de redes sin datos. Devuelve el nombre del polo nuevo.
export async function cambiarParOposicion(supabase: Supabase, programaAlumnoId: string, claseId: string): Promise<{ error?: string; nuevo?: string }> {
  const { data: clase } = await supabase.from('clases_rft').select('id, grupo').eq('id', claseId).eq('programa_alumno_id', programaAlumnoId).maybeSingle()
  const s = clase ? leerOposicion(clase.grupo) : null
  if (!clase || !s || (s.rol !== 'vínculo nuevo' && s.rol !== 'red nueva')) return { error: 'Ese conocido no se puede cambiar' }
  const { count } = await supabase.from('bloques_ensayo_rft').select('id', { count: 'exact', head: true }).eq('programa_alumno_id', programaAlumnoId).eq('grupo', clase.grupo)
  if (count) return { error: 'El grupo ya tiene datos: no se puede cambiar' }
  const { data: clases } = await supabase.from('clases_rft').select('id, grupo, estimulos_rft(posicion, concepto_imagen)').eq('programa_alumno_id', programaAlumnoId)
  const fase = faseRol(s.rol)
  const parA = (c: { estimulos_rft: { posicion: string | null; concepto_imagen: string | null }[] }) => parDe(c.estimulos_rft.find((e) => e.posicion === 'A')?.concepto_imagen)?.par
  // Los otros dos pares del grupo: ni su dimensión ni su familia
  const delGrupo = (clases ?? []).filter((c) => c.grupo === clase.grupo && c.id !== claseId).flatMap((c) => parA(c) ?? [])
  // Ya usados en esta fase (y el que se cambia)
  const usados = new Set(
    (clases ?? [])
      .filter((c) => {
        const x = leerOposicion(c.grupo)
        return x && faseRol(x.rol) === fase
      })
      .flatMap((c) => parA(c)?.a.concepto ?? [])
  )
  const candidatos = PARES_OPOSICION.filter((p) => !usados.has(p.a.concepto) && !delGrupo.some((d) => d.dimension === p.dimension || (p.familia && d.familia === p.familia)))
  const par = barajar(candidatos)[0]
  if (!par) return { error: 'No quedan pares para cambiar' }
  const polo = Math.random() < 0.5 ? par.a : par.b
  const { error: e1 } = await supabase.from('estimulos_rft').delete().eq('clase_id', claseId).eq('posicion', 'A')
  if (e1) return { error: e1.message }
  const nuevo = imagen('A', polo)
  const { error: e2 } = await supabase.from('estimulos_rft').insert({ clase_id: claseId, etiqueta: `A${s.n}`, nombre: nuevo.nombre, posicion: 'A', concepto_imagen: nuevo.concepto_imagen })
  if (e2) return { error: e2.message }
  return { nuevo: nuevo.nombre }
}

export type { RolOposicion }
