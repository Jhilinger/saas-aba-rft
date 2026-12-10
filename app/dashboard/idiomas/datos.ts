import type { createClient } from '@/utils/supabase/server'
import { IDIOMA_BASE, IDIOMAS, esIdioma, textosDe, type Idioma, type Textos } from '../textos'
import { textosDeFila, type TablaTraducible } from '../traducciones-reglas'
import { cargarTraducciones, todasLasFilas, vigente, type Traduccion } from '../traducciones-servidor'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Revisión de traducciones del currículo base (fase 2 de idiomas, 2026-12-10). La hace un
// profesional del país: cualquier cuenta con perfiles.revisa_idioma (lo asigna el
// superadmin). El superadmin puede revisar cualquier idioma.

export type EstadoTexto = 'falta' | 'automatica' | 'revisada' | 'desactualizada'
export type ItemRevision = {
  tabla: TablaTraducible
  filaId: string
  campo: string
  etiqueta: string
  castellano: string
  traduccion: string | null
  estado: EstadoTexto
}
export type SeccionRevision = { clave: string; titulo: string; items: ItemRevision[] }

export function estadoDe(t: Traduccion | undefined, castellano: string): EstadoTexto {
  if (!t) return 'falta'
  if (!vigente(t, castellano)) return 'desactualizada'
  return t.revisado ? 'revisada' : 'automatica'
}

// Quién revisa y qué idioma. null: sin permiso
export async function accesoRevision(supabase: Supabase, pedido?: string | null) {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  const { data: perfil } = await supabase.from('perfiles').select('rol, revisa_idioma').eq('id', user.id).maybeSingle()
  if (!perfil) return null
  const otros = IDIOMAS.filter((i) => i !== IDIOMA_BASE) as Idioma[]
  if (perfil.rol === 'superadmin') {
    const idioma = esIdioma(pedido) && pedido !== IDIOMA_BASE ? pedido : (otros[0] ?? null)
    return { userId: user.id, superadmin: true, idioma, idiomas: otros }
  }
  if (!esIdioma(perfil.revisa_idioma) || perfil.revisa_idioma === IDIOMA_BASE) return null
  return { userId: user.id, superadmin: false, idioma: perfil.revisa_idioma, idiomas: [perfil.revisa_idioma] }
}

// Filas de un programa base con los campos traducibles
async function filasPrograma(supabase: Supabase, programaBaseId: string) {
  const [{ data: programa }, { data: clases }, { data: conjuntos }, { data: pasos }] = await Promise.all([
    supabase
      .from('programas_base')
      .select('id, nombre, tipo, requiere_adaptacion, dominio_id, orden, clinica_id, objetivo, materiales, instrucciones_terapeuta, secuencia_rft, consignas, respuesta_por_fase, opciones_respuesta, actividad_tablet')
      .eq('id', programaBaseId)
      .maybeSingle(),
    supabase
      .from('clases_rft_base')
      .select('id, nombre, grupo, orden, consignas, opciones_por_fase, respuestas_esperadas, estimulos_rft_base(id, nombre, posicion, orden, pantalla)')
      .eq('programa_base_id', programaBaseId)
      .order('orden'),
    supabase.from('conjuntos_estimulos_base').select('id, nombre, orden, estimulos_base(id, nombre, descripcion, orden)').eq('programa_base_id', programaBaseId).order('orden'),
    supabase.from('pasos_tarea_base').select('id, nombre, descripcion, orden').eq('programa_base_id', programaBaseId).order('orden'),
  ])
  return { programa, clases: clases ?? [], conjuntos: conjuntos ?? [], pasos: pasos ?? [] }
}

const etiquetaCampo = (t: Textos, campo: string) => t.idiomas.campos[campo.split('/')[0]] ?? campo

// Textos de un programa por secciones, con su traducción y estado
export async function revisionPrograma(supabase: Supabase, programaBaseId: string, idioma: Idioma) {
  const t = textosDe(IDIOMA_BASE)
  const { programa, clases, conjuntos, pasos } = await filasPrograma(supabase, programaBaseId)
  if (!programa) return null
  const estimulosRft = clases.flatMap((c) => c.estimulos_rft_base)
  const estimulosAba = conjuntos.flatMap((c) => c.estimulos_base)
  const [trProg, trClases, trEstRft, trConj, trEstAba, trPasos, { data: revision }] = await Promise.all([
    cargarTraducciones(supabase, 'programas_base', [programa.id], idioma),
    cargarTraducciones(supabase, 'clases_rft_base', clases.map((c) => c.id), idioma),
    cargarTraducciones(supabase, 'estimulos_rft_base', estimulosRft.map((e) => e.id), idioma),
    cargarTraducciones(supabase, 'conjuntos_estimulos_base', conjuntos.map((c) => c.id), idioma),
    cargarTraducciones(supabase, 'estimulos_base', estimulosAba.map((e) => e.id), idioma),
    cargarTraducciones(supabase, 'pasos_tarea_base', pasos.map((p) => p.id), idioma),
    supabase.from('revision_programas').select('revisado').eq('programa_base_id', programaBaseId).eq('idioma', idioma).maybeSingle(),
  ])

  const items = (tabla: TablaTraducible, fila: { id: string }, tr: Map<string, Map<string, Traduccion>>, prefijo = ''): ItemRevision[] =>
    textosDeFila(tabla, fila).map(({ campo, texto }) => {
      const x = tr.get(fila.id)?.get(campo)
      return {
        tabla,
        filaId: fila.id,
        campo,
        etiqueta: prefijo || etiquetaCampo(t, campo),
        castellano: texto,
        traduccion: x?.texto ?? null,
        estado: estadoDe(x, texto),
      }
    })

  const secciones: SeccionRevision[] = [{ clave: 'programa', titulo: t.idiomas.seccionPrograma, items: items('programas_base', programa, trProg) }]
  for (const c of clases) {
    const estimulos = [...c.estimulos_rft_base].sort((a, b) => (a.posicion ?? '').localeCompare(b.posicion ?? '') || (a.orden ?? 0) - (b.orden ?? 0))
    secciones.push({
      clave: c.id,
      titulo: t.idiomas.seccionClase(c.nombre, c.grupo ?? ''),
      items: [...items('clases_rft_base', c, trClases), ...estimulos.flatMap((e) => items('estimulos_rft_base', e, trEstRft, `${t.idiomas.campos.nombre} ${e.posicion ?? ''}`.trim()))],
    })
  }
  for (const c of conjuntos) {
    secciones.push({
      clave: c.id,
      titulo: t.idiomas.seccionConjunto(c.nombre),
      items: [...items('conjuntos_estimulos_base', c, trConj), ...[...c.estimulos_base].sort((a, b) => a.orden - b.orden).flatMap((e) => items('estimulos_base', e, trEstAba))],
    })
  }
  if (pasos.length) secciones.push({ clave: 'pasos', titulo: t.idiomas.seccionPasos, items: pasos.flatMap((p) => items('pasos_tarea_base', p, trPasos)) })

  return {
    programa: { id: programa.id, nombre: programa.nombre, tipo: programa.tipo, requiereAdaptacion: programa.requiere_adaptacion, dominioId: programa.dominio_id, orden: programa.orden, clinicaId: programa.clinica_id },
    secciones: secciones.filter((s) => s.items.length),
    revisado: !!revision?.revisado,
  }
}

// Resumen de todos los programas del currículo global: textos totales y traducidos (vigentes)
export async function resumenProgramas(supabase: Supabase, idioma: Idioma) {
  const [programas, clases, conjuntos, pasos, revisiones, traducciones] = await Promise.all([
    todasLasFilas((d, h) =>
      supabase
        .from('programas_base')
        .select('id, nombre, tipo, requiere_adaptacion, dominio_id, orden, clinica_id, objetivo, materiales, instrucciones_terapeuta, secuencia_rft, consignas, respuesta_por_fase, opciones_respuesta, actividad_tablet')
        .is('clinica_id', null)
        .eq('activo', true)
        .order('id')
        .range(d, h)
    ),
    todasLasFilas((d, h) => supabase.from('clases_rft_base').select('id, programa_base_id, nombre, consignas, opciones_por_fase, respuestas_esperadas, estimulos_rft_base(id, nombre, pantalla)').order('id').range(d, h)),
    todasLasFilas((d, h) => supabase.from('conjuntos_estimulos_base').select('id, programa_base_id, nombre, estimulos_base(id, nombre, descripcion)').order('id').range(d, h)),
    todasLasFilas((d, h) => supabase.from('pasos_tarea_base').select('id, programa_base_id, nombre, descripcion').order('id').range(d, h)),
    todasLasFilas((d, h) => supabase.from('revision_programas').select('programa_base_id, revisado').eq('idioma', idioma).order('programa_base_id').range(d, h)),
    todasLasFilas((d, h) =>
      supabase.from('traducciones').select('tabla, fila_id, campo, texto, original, revisado').eq('idioma', idioma).order('tabla').order('fila_id').order('campo').range(d, h)
    ),
  ])
  const tr = new Map<string, Traduccion>()
  for (const r of traducciones) tr.set(`${r.tabla}|${r.fila_id}|${r.campo}`, { texto: r.texto, original: r.original, revisado: r.revisado })
  const cuenta = new Map<string, { total: number; traducidos: number; revisados: number }>()
  const sumar = (programaId: string | null, tabla: TablaTraducible, fila: { id: string }) => {
    if (!programaId) return
    const c = cuenta.get(programaId) ?? { total: 0, traducidos: 0, revisados: 0 }
    for (const { campo, texto } of textosDeFila(tabla, fila)) {
      c.total++
      const e = estadoDe(tr.get(`${tabla}|${fila.id}|${campo}`), texto)
      if (e === 'automatica' || e === 'revisada') c.traducidos++
      if (e === 'revisada') c.revisados++
    }
    cuenta.set(programaId, c)
  }
  for (const p of programas) sumar(p.id, 'programas_base', p)
  for (const c of clases) {
    sumar(c.programa_base_id, 'clases_rft_base', c)
    for (const e of c.estimulos_rft_base) sumar(c.programa_base_id, 'estimulos_rft_base', e)
  }
  for (const c of conjuntos) {
    sumar(c.programa_base_id, 'conjuntos_estimulos_base', c)
    for (const e of c.estimulos_base) sumar(c.programa_base_id, 'estimulos_base', e)
  }
  for (const p of pasos) sumar(p.programa_base_id, 'pasos_tarea_base', p)
  const revisado = new Map(revisiones.map((r) => [r.programa_base_id, r.revisado]))
  return programas.map((p) => ({
    id: p.id,
    nombre: p.nombre,
    dominio_id: p.dominio_id,
    orden: p.orden,
    clinica_id: p.clinica_id,
    requiereAdaptacion: p.requiere_adaptacion,
    revisado: revisado.get(p.id) ?? false,
    ...(cuenta.get(p.id) ?? { total: 0, traducidos: 0, revisados: 0 }),
  }))
}

// Nombres generales: niveles, dominios y nombres del banco de imágenes (uno por concepto)
export async function revisionGenerales(supabase: Supabase, idioma: Idioma) {
  const t = textosDe(IDIOMA_BASE)
  const [{ data: niveles }, { data: dominios }, banco] = await Promise.all([
    supabase.from('niveles_curriculo').select('numero, nombre').order('numero'),
    supabase.from('dominios_curriculo').select('id, codigo, nombre').order('nivel').order('numero'),
    todasLasFilas((d, h) => supabase.from('biblioteca_imagenes').select('id, concepto, nombre').is('clinica_id', null).order('concepto').order('id').range(d, h)),
  ])
  const porConcepto = new Map<string, { id: string; concepto: string; nombre: string }>()
  for (const b of banco) if (!porConcepto.has(b.concepto)) porConcepto.set(b.concepto, b)
  const imagenes = [...porConcepto.values()]
  const [trN, trD, trB] = await Promise.all([
    cargarTraducciones(supabase, 'niveles_curriculo', (niveles ?? []).map((n) => String(n.numero)), idioma),
    cargarTraducciones(supabase, 'dominios_curriculo', (dominios ?? []).map((d) => d.id), idioma),
    cargarTraducciones(supabase, 'biblioteca_imagenes', imagenes.map((b) => b.id), idioma),
  ])
  const item = (tabla: TablaTraducible, filaId: string, castellano: string, etiqueta: string, tr: Map<string, Map<string, Traduccion>>): ItemRevision => {
    const x = tr.get(filaId)?.get('nombre')
    return { tabla, filaId, campo: 'nombre', etiqueta, castellano, traduccion: x?.texto ?? null, estado: estadoDe(x, castellano) }
  }
  const secciones: SeccionRevision[] = [
    {
      clave: 'estructura',
      titulo: t.idiomas.seccionGeneral,
      items: [
        ...(niveles ?? []).map((n) => item('niveles_curriculo', String(n.numero), n.nombre, String(n.numero), trN)),
        ...(dominios ?? []).map((d) => item('dominios_curriculo', d.id, d.nombre, d.codigo ?? '', trD)),
      ],
    },
  ]
  // Imágenes por categoría (la primera parte del concepto)
  const categorias = new Map<string, ItemRevision[]>()
  for (const b of imagenes) {
    const cat = b.concepto.split('/')[0]
    categorias.set(cat, [...(categorias.get(cat) ?? []), item('biblioteca_imagenes', b.id, b.nombre, b.concepto.split('/').pop() ?? '', trB)])
  }
  for (const [cat, items] of categorias) secciones.push({ clave: cat, titulo: cat.replace(/-/g, ' '), items })
  return secciones
}
