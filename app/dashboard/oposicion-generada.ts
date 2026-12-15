// «Derivar Relaciones de Oposición»: programa por marco generado por la app (decidido con
// el usuario el 2026-12-10, como «Derivar Relaciones de Coordinación»). Tres fases, cada
// una requisito de la siguiente:
//   Clave: «Oposición NN · clave enseñar|probar». Sets de tres pares de contrarios (el
//     mismo objeto en sus dos polos): «¿Cuál es igual?» / «¿Cuál es lo contrario?» ante la
//     misma muestra, con ensayos de hablante mezclados («¿Son iguales o contrarios?»). Se
//     enseña con unas dimensiones y se prueba con otras; abstraída con dos pruebas
//     seguidas superadas a la primera. Prueba fallada → enseñar ese mismo set.
//   Vínculo: «Oposición NN · vínculo nuevo»: tres conocidos (polos de dimensiones
//     distintas) y un símbolo contrario de cada uno. Enseñar A–B, test mutuo B–A y test de
//     transformación («¿Cuál quema?» entre los símbolos). Si falla el mutuo, «vínculo
//     repaso» (enseña B–A); si falla la transformación, «vínculo funciones»; y después un
//     grupo nuevo. Derivada cuando un grupo nuevo supera a la primera los dos tests.
//   Redes: «Oposición NN · red nueva»: A conocido, B y C símbolos; A–B y B–C «contrario» o
//     «igual», mezclados. Enseñar A–B, test B–A, enseñar B–C, test C–B, test combinatorio
//     C–A, test de transformación sobre C. Fallos: «red repaso A–B», «red repaso B–C»,
//     «red puente» y «red funciones». El puente, si falla el combinatorio (usuario,
//     2026-12-15), va por escalones de lo físico a lo arbitrario con la misma red: todo en
//     fotos («red puente»); A y B en foto y C con su símbolo («red puente mixto»); A en
//     foto y B y C con sus símbolos («red puente símbolos»). Con símbolos, tras cada
//     respuesta el símbolo se da la vuelta y enseña la foto de su polo: la consecuencia
//     muestra la relación física. Terminado el último escalón, red nueva. Derivada cuando una red nueva lo supera todo a la primera.
// Las relaciones de cada clase van en clases_rft.respuestas_esperadas.oposicion.

import { leerSecuencia } from './secuencia-rft'
import type { Json } from '@/database.types'

export const PREFIJO_OPOSICION = 'Oposición '
export const ROLES_OPOSICION = [
  'clave enseñar',
  'clave probar',
  'vínculo nuevo',
  'vínculo repaso',
  'vínculo funciones',
  'red nueva',
  'red repaso A–B',
  'red repaso B–C',
  'red puente',
  'red puente mixto',
  'red puente símbolos',
  'red funciones',
] as const
export type RolOposicion = (typeof ROLES_OPOSICION)[number]
export type FaseOposicion = 'clave' | 'vinculo' | 'redes'
export type Relacion = 'contrario' | 'igual'

export function nombreOposicion(n: number, rol: RolOposicion) {
  return `${PREFIJO_OPOSICION}${String(n).padStart(2, '0')} · ${rol}`
}

const RE = new RegExp(`^Oposición (\\d+) · (${ROLES_OPOSICION.join('|')})$`)
export function leerOposicion(grupo: string): { n: number; rol: RolOposicion } | null {
  const m = RE.exec(grupo)
  return m ? { n: Number(m[1]), rol: m[2] as RolOposicion } : null
}
export const esGrupoOposicion = (grupo: string) => leerOposicion(grupo) !== null

export function usaOposicionGenerada(secuencia: Json | null | undefined) {
  return leerSecuencia(secuencia).some((p) => p.grupo?.startsWith('Oposición *'))
}

export const faseRol = (rol: RolOposicion): FaseOposicion => (rol.startsWith('clave') ? 'clave' : rol.startsWith('vínculo') ? 'vinculo' : 'redes')

// Tipo de ensayo de un paso: emparejar con la clave, elegir por una función (transformación)
export type TipoPaso = 'clave' | 'relacion' | 'combinatorio' | 'transformacion'
export type PasoOposicion = { fase: string; origen: string; destino: string; test: boolean; tipo: TipoPaso }

const paso = (fase: string, origen: string, destino: string, tipo: TipoPaso): PasoOposicion => ({
  fase,
  origen,
  destino,
  tipo,
  test: fase !== 'entrenamiento',
})

// Escalones del puente (con símbolos, la vuelta de la tarjeta)
export const esPuente = (rol: RolOposicion | null) => !!rol && rol.startsWith('red puente')

// Pasos de cada rol, en orden
export function pasosRol(rol: RolOposicion): PasoOposicion[] {
  switch (rol) {
    case 'clave enseñar':
      return [paso('entrenamiento', 'A', 'B', 'clave')]
    case 'clave probar':
      return [paso('generalizacion', 'A', 'B', 'clave')]
    case 'vínculo nuevo':
      return [paso('entrenamiento', 'A', 'B', 'relacion'), paso('test_mutuo', 'B', 'A', 'relacion'), paso('transformacion_funciones', 'A', 'B', 'transformacion')]
    case 'vínculo repaso':
      return [paso('entrenamiento', 'B', 'A', 'relacion')]
    case 'vínculo funciones':
      return [paso('entrenamiento', 'A', 'B', 'transformacion')]
    case 'red nueva':
      return [
        paso('entrenamiento', 'A', 'B', 'relacion'),
        paso('test_mutuo', 'B', 'A', 'relacion'),
        paso('entrenamiento', 'B', 'C', 'relacion'),
        paso('test_mutuo', 'C', 'B', 'relacion'),
        paso('test_combinatorio', 'C', 'A', 'combinatorio'),
        paso('transformacion_funciones', 'A', 'C', 'transformacion'),
      ]
    case 'red repaso A–B':
      return [paso('entrenamiento', 'B', 'A', 'relacion')]
    case 'red repaso B–C':
      return [paso('entrenamiento', 'C', 'B', 'relacion')]
    case 'red puente':
    case 'red puente mixto':
    case 'red puente símbolos':
      return [paso('entrenamiento', 'A', 'B', 'relacion'), paso('entrenamiento', 'B', 'C', 'relacion'), paso('entrenamiento', 'C', 'A', 'combinatorio')]
    case 'red funciones':
      return [paso('entrenamiento', 'A', 'C', 'transformacion')]
  }
}

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; via_entrenamiento?: boolean | null; forma_respuesta?: string | null }

export type ResultadoGrupo = 'pendiente' | 'aprendido' | 'superado' | 'fallado'
export type GrupoOposicion = {
  grupo: string
  n: number
  rol: RolOposicion
  resultado: ResultadoGrupo
  // Paso que toca (si está pendiente) o test que falló
  paso: number
}

// Estado de un grupo: recorre sus pasos en orden. Un paso de enseñanza está hecho cuando
// se domina; un test, cuando tiene resultado (superado a la primera o fallado)
function estadoGrupo(grupo: string, rol: RolOposicion, dominio: Dominio[]): { resultado: ResultadoGrupo; paso: number } {
  const pasos = pasosRol(rol)
  for (const [i, p] of pasos.entries()) {
    const fila = dominio.find(
      (d) => d.grupo === grupo && d.fase === p.fase && d.posicion_origen === p.origen && d.posicion_destino === p.destino && (d.forma_respuesta ?? 'oyente') === 'oyente'
    )
    if (!p.test) {
      if (!fila?.dominado) return { resultado: 'pendiente', paso: i }
      continue
    }
    if (!fila) return { resultado: 'pendiente', paso: i }
    if (!fila.dominado || fila.via_entrenamiento) return { resultado: 'fallado', paso: i }
  }
  return { resultado: pasos.some((p) => p.test) ? 'superado' : 'aprendido', paso: pasos.length }
}

// Qué hay que crear: rol y, si se repiten estímulos, de qué grupo salen
export type CrearOposicion = { rol: RolOposicion; mismosDe?: string } | null

// Pruebas de la clave superadas seguidas para darla por abstraída
export const PRUEBAS_CLAVE = 2

export function estadoOposicion(grupos: string[], dominio: Dominio[]) {
  const sets: GrupoOposicion[] = [...new Set(grupos)]
    .flatMap((g) => {
      const s = leerOposicion(g)
      return s ? [{ grupo: g, ...s, ...estadoGrupo(g, s.rol, dominio) }] : []
    })
    .sort((a, b) => a.n - b.n)
  const de = (f: FaseOposicion) => sets.filter((s) => faseRol(s.rol) === f)

  // Clave: abstraída con PRUEBAS_CLAVE pruebas seguidas superadas (las últimas)
  const pruebas = de('clave').filter((s) => s.rol === 'clave probar' && s.resultado !== 'pendiente')
  let seguidas = 0
  for (const s of [...pruebas].reverse()) {
    if (s.resultado !== 'superado') break
    seguidas++
  }
  const clave = seguidas >= PRUEBAS_CLAVE
  const vinculo = clave && de('vinculo').some((s) => s.rol === 'vínculo nuevo' && s.resultado === 'superado')
  const redes = vinculo && de('redes').some((s) => s.rol === 'red nueva' && s.resultado === 'superado')
  const faseActual: FaseOposicion | null = !clave ? 'clave' : !vinculo ? 'vinculo' : !redes ? 'redes' : null

  const deFase = faseActual ? de(faseActual) : []
  const ultimo = deFase.at(-1)
  const actual = ultimo && ultimo.resultado === 'pendiente' ? ultimo : null

  let crear: CrearOposicion = null
  if (faseActual === 'clave') {
    if (!ultimo || ultimo.resultado === 'aprendido' || ultimo.resultado === 'superado') crear = { rol: 'clave probar' }
    if (!ultimo) crear = { rol: 'clave enseñar' }
    else if (ultimo.resultado === 'fallado') crear = { rol: 'clave enseñar', mismosDe: ultimo.grupo }
  } else if (faseActual === 'vinculo') {
    if (!ultimo || ultimo.resultado === 'aprendido' || ultimo.resultado === 'superado') crear = { rol: 'vínculo nuevo' }
    else if (ultimo.resultado === 'fallado') {
      const p = pasosRol(ultimo.rol)[ultimo.paso]
      crear = { rol: p.tipo === 'transformacion' ? 'vínculo funciones' : 'vínculo repaso', mismosDe: ultimo.grupo }
    }
  } else if (faseActual === 'redes') {
    // Escalones del puente: cada uno con la red que falló
    const siguienteEscalon: Partial<Record<RolOposicion, RolOposicion>> = { 'red puente': 'red puente mixto', 'red puente mixto': 'red puente símbolos' }
    const redOriginal = [...deFase].reverse().find((s) => s.rol === 'red nueva')?.grupo
    const escalon = ultimo && ultimo.resultado === 'aprendido' ? siguienteEscalon[ultimo.rol] : undefined
    if (escalon && redOriginal) crear = { rol: escalon, mismosDe: redOriginal }
    else if (!ultimo || ultimo.resultado === 'aprendido' || ultimo.resultado === 'superado') crear = { rol: 'red nueva' }
    else if (ultimo.resultado === 'fallado') {
      const p = pasosRol(ultimo.rol)[ultimo.paso]
      const rol: RolOposicion =
        p.tipo === 'transformacion' ? 'red funciones' : p.tipo === 'combinatorio' ? 'red puente' : p.origen === 'B' ? 'red repaso A–B' : 'red repaso B–C'
      crear = { rol, mismosDe: ultimo.grupo }
    }
  }
  if (actual) crear = null

  return {
    sets,
    clave,
    vinculo,
    redes,
    faseActual,
    actual,
    pasoActual: actual ? pasosRol(actual.rol)[actual.paso] : null,
    crear,
    pruebasClaveSeguidas: seguidas,
    siguienteN: (sets.at(-1)?.n ?? 0) + 1,
  }
}

// Relación derivada entre A y C: contrario si una sola de las dos es «contrario»
export const derivada = (ab: Relacion, bc: Relacion): Relacion => ((ab === 'contrario') !== (bc === 'contrario') ? 'contrario' : 'igual')

// Relaciones de una clase (en respuestas_esperadas)
export function relacionesDe(respuestas: Json | null | undefined): { ab: Relacion; bc: Relacion } {
  const o = (respuestas as { oposicion?: { ab?: string; bc?: string } } | null)?.oposicion
  return { ab: o?.ab === 'igual' ? 'igual' : 'contrario', bc: o?.bc === 'igual' ? 'igual' : 'contrario' }
}
