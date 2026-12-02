import type { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { leerSecuencia } from './secuencia-rft'
import { estadoRed, leerRed, nombreRed, type RolRed } from './red-generada'
import { estadoVinculo } from './vinculo-generado'
import { componerGrupo, etiquetaDe } from './funciones-psicologicas'
import { elegirSimbolos } from './simbolos-arbitrarios'
import { nombreConcepto } from './vinculo-generado-servidor'

type Supabase = Awaited<ReturnType<typeof createClient>>

export function usaRedGenerada(secuencia: unknown) {
  return leerSecuencia(secuencia as never).some((p) => p.grupo?.startsWith('Red *'))
}

type Miembro = { nombre: string; concepto?: string; pantalla?: Json }

// Deja preparada la red de «Vincular combinatoriamente» que toca (la crea si hace falta).
// Solo cuando «Vincular mutuamente» ya está derivada
export async function asegurarRed(supabase: Supabase, programaAlumnoId: string) {
  const { data: programa } = await supabase.from('programas_alumno').select('id, secuencia_rft, programas_base(tipo_relacion)').eq('id', programaAlumnoId).maybeSingle()
  if (!programa || !usaRedGenerada(programa.secuencia_rft)) return
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('id, grupo, nombre, estimulos_rft(posicion, nombre, concepto_imagen, pantalla)').eq('programa_alumno_id', programaAlumnoId),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento').eq('programa_alumno_id', programaAlumnoId),
  ])
  const grupos = (clases ?? []).map((c) => c.grupo)
  const vinculos = grupos.filter((g) => /^Vínculo \d+ · /.test(g))
  if (vinculos.length && !estadoVinculo(vinculos, dominio ?? []).aprendida) return
  const estado = estadoRed(grupos, dominio ?? [])
  if (!estado.crear) return
  const tipoRelacion = programa.programas_base?.tipo_relacion ?? 'coordinacion'

  const insertarGrupo = async (grupo: string, filas: Record<'A' | 'B' | 'C', Miembro>[]) => {
    for (const [i, f] of filas.entries()) {
      const { data: clase, error } = await supabase
        .from('clases_rft')
        .insert({ programa_alumno_id: programaAlumnoId, nombre: `Clase ${i + 1}`, grupo, tipo_relacion: tipoRelacion, respuestas_esperadas: {}, opciones_por_fase: {} })
        .select('id')
        .single()
      if (error || !clase) return
      await supabase.from('estimulos_rft').insert(
        (['A', 'B', 'C'] as const).map((pos) => ({
          clase_id: clase.id,
          etiqueta: `${pos}${i + 1}`,
          nombre: f[pos].nombre,
          posicion: pos,
          concepto_imagen: f[pos].concepto ?? null,
          pantalla: f[pos].pantalla ?? null,
        }))
      )
    }
  }

  // Repasos o puentes de la red que falló: sus mismos estímulos (en los puentes, C pasa a
  // ser la foto del conocido: la misma en el 1 y otra foto del mismo objeto en el 2)
  if (estado.crear.repasosDe && estado.crear.repasos) {
    const de = estado.crear.repasosDe
    const n = leerRed(de)!.n
    const base = (clases ?? [])
      .filter((c) => c.grupo === de)
      .sort((x, y) => x.nombre.localeCompare(y.nombre))
      .flatMap((c) => {
        const m = (pos: string) => c.estimulos_rft.find((e) => e.posicion === pos)
        const [a, b, cc] = [m('A'), m('B'), m('C')]
        return a?.concepto_imagen && b && cc
          ? [{ a: { nombre: a.nombre, concepto: a.concepto_imagen }, b: { nombre: b.nombre, pantalla: b.pantalla as Json }, c: { nombre: cc.nombre, pantalla: cc.pantalla as Json } }]
          : []
      })
    for (const rol of estado.crear.repasos as RolRed[]) {
      const filas = base.map((x) => ({
        A: x.a,
        B: x.b,
        C:
          rol === 'puente 1'
            ? { nombre: `${x.a.nombre} (la misma foto)`, pantalla: { img: x.a.concepto } }
            : rol === 'puente 2'
              ? { nombre: `${x.a.nombre} (otra foto)`, pantalla: { img: x.a.concepto, ejemplar: 2 } }
              : x.c,
      }))
      if (filas.length) await insertarGrupo(nombreRed(n, rol), filas)
    }
  }

  if (estado.crear.nueva) {
    const usadosConceptos = new Set((clases ?? []).flatMap((c) => c.estimulos_rft.map((e) => e.concepto_imagen).filter((x): x is string => !!x)))
    const usadosSimbolos = new Set(
      (clases ?? []).flatMap((c) => c.estimulos_rft.map((e) => (e.pantalla as { sim?: string } | null)?.sim).filter((x): x is string => !!x))
    )
    const { data: banco } = await supabase.from('biblioteca_imagenes').select('concepto, nombre').eq('uso', 'entrenamiento').is('clinica_id', null)
    const nombres = new Map((banco ?? []).map((b) => [b.concepto, b.nombre]))
    const disponibles = [...new Set((banco ?? []).map((b) => b.concepto))].filter((c) => etiquetaDe(c))
    const conocidos = componerGrupo(disponibles, usadosConceptos)
    const simbolosB = elegirSimbolos(usadosSimbolos)
    if (!conocidos || !simbolosB) return
    const simbolosC = elegirSimbolos(new Set([...usadosSimbolos, ...simbolosB]))
    if (!simbolosC) return
    await insertarGrupo(
      nombreRed(estado.siguienteN, 'nueva'),
      conocidos.map((c, i) => ({
        A: { nombre: nombreConcepto(c, nombres), concepto: c },
        B: { nombre: `Símbolo ${simbolosB[i]}`, pantalla: { sim: simbolosB[i] } },
        C: { nombre: `Símbolo ${simbolosC[i]}`, pantalla: { sim: simbolosC[i] } },
      }))
    )
  }
}
