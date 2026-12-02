import type { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { leerSecuencia } from './secuencia-rft'
import { estadoVinculo, nombreVinculo } from './vinculo-generado'
import { componerGrupo, etiquetaDe } from './funciones-psicologicas'
import { elegirSimbolos } from './simbolos-arbitrarios'

type Supabase = Awaited<ReturnType<typeof createClient>>

export function usaVinculoGenerado(secuencia: unknown) {
  return leerSecuencia(secuencia as never).some((p) => p.grupo?.startsWith('Vínculo *'))
}

// Nombre del concepto: el del banco (con tildes); si no lo hay, el del archivo
export const nombreConcepto = (c: string, nombres?: Map<string, string>) => {
  const delBanco = nombres?.get(c)
  if (delBanco) return delBanco.charAt(0).toUpperCase() + delBanco.slice(1)
  const n = c.split('/').pop()!.replace(/-/g, ' ')
  return n.charAt(0).toUpperCase() + n.slice(1)
}

// Deja preparado el grupo de «Vincular mutuamente» que toca (lo crea si hace falta)
export async function asegurarGrupoVinculo(supabase: Supabase, programaAlumnoId: string) {
  const { data: programa } = await supabase.from('programas_alumno').select('id, secuencia_rft, programas_base(tipo_relacion)').eq('id', programaAlumnoId).maybeSingle()
  if (!programa || !usaVinculoGenerado(programa.secuencia_rft)) return
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('id, grupo, nombre, estimulos_rft(posicion, nombre, concepto_imagen, pantalla)').eq('programa_alumno_id', programaAlumnoId),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento').eq('programa_alumno_id', programaAlumnoId),
  ])
  const estado = estadoVinculo((clases ?? []).map((c) => c.grupo), dominio ?? [])
  if (!estado.crear) return
  const tipoRelacion = programa.programas_base?.tipo_relacion ?? 'coordinacion'

  const insertarGrupo = async (grupo: string, pares: { a: { nombre: string; concepto: string }; b: { nombre: string; pantalla: Json } }[]) => {
    for (const [i, par] of pares.entries()) {
      const { data: clase, error } = await supabase
        .from('clases_rft')
        .insert({ programa_alumno_id: programaAlumnoId, nombre: `Clase ${i + 1}`, grupo, tipo_relacion: tipoRelacion, respuestas_esperadas: {}, opciones_por_fase: {} })
        .select('id')
        .single()
      if (error || !clase) return false
      await supabase.from('estimulos_rft').insert([
        { clase_id: clase.id, etiqueta: `A${i + 1}`, nombre: par.a.nombre, posicion: 'A', concepto_imagen: par.a.concepto },
        { clase_id: clase.id, etiqueta: `B${i + 1}`, nombre: par.b.nombre, posicion: 'B', pantalla: par.b.pantalla },
      ])
    }
    return true
  }

  // Repaso del grupo que falló (de B→A o de funciones): los mismos estímulos, para enseñarlo con retroalimentación
  if (estado.crear.repasoDe) {
    const de = estado.crear.repasoDe
    const n = Number(/Vínculo (\d+)/.exec(de)?.[1] ?? 0)
    const pares = (clases ?? [])
      .filter((c) => c.grupo === de)
      .sort((x, y) => x.nombre.localeCompare(y.nombre))
      .flatMap((c) => {
        const a = c.estimulos_rft.find((e) => e.posicion === 'A')
        const b = c.estimulos_rft.find((e) => e.posicion === 'B')
        return a?.concepto_imagen && b ? [{ a: { nombre: a.nombre, concepto: a.concepto_imagen }, b: { nombre: b.nombre, pantalla: b.pantalla as Json } }] : []
      })
    if (pares.length) await insertarGrupo(nombreVinculo(n, estado.crear.rolRepaso ?? 'repaso'), pares)
  }

  if (estado.crear.nuevo) {
    const usadosConceptos = new Set((clases ?? []).flatMap((c) => c.estimulos_rft.map((e) => e.concepto_imagen).filter((x): x is string => !!x)))
    const usadosSimbolos = new Set(
      (clases ?? []).flatMap((c) => c.estimulos_rft.map((e) => (e.pantalla as { sim?: string } | null)?.sim).filter((x): x is string => !!x))
    )
    const { data: banco } = await supabase.from('biblioteca_imagenes').select('concepto, nombre').eq('uso', 'entrenamiento').is('clinica_id', null)
    const nombres = new Map((banco ?? []).map((b) => [b.concepto, b.nombre]))
    const disponibles = [...new Set((banco ?? []).map((b) => b.concepto))].filter((c) => etiquetaDe(c))
    const conocidos = componerGrupo(disponibles, usadosConceptos)
    const simbolos = elegirSimbolos(usadosSimbolos)
    if (!conocidos || !simbolos) return
    await insertarGrupo(
      nombreVinculo(estado.siguienteN, 'nuevo'),
      conocidos.map((c, i) => ({ a: { nombre: nombreConcepto(c, nombres), concepto: c }, b: { nombre: `Símbolo ${simbolos[i]}`, pantalla: { sim: simbolos[i] } } }))
    )
  }
}
