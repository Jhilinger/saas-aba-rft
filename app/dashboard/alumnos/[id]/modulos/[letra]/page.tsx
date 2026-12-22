import { textosServidor } from '../../../../textos/servidor'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { puedeDisenar } from '../../../../permisos'
import { cargarModulos, pctModulo } from '../cargar-modulos'
import TarjetaPrograma, { type DatosTarjetaPrograma, type IconoPrograma } from '../tarjeta-programa'
import FranjaArea from '../../../../franja-area'
import NuevaCategoria from '../nueva-categoria'
import { TONO_AREA, type Tono } from '../../../../tono-area'
import {
  ID_IGUALAR,
  ID_IMITACION_GENERALIZADA,
  ID_IMITACION_VOCAL,
  ID_INICIAR_AC,
  ID_OYENTE_GENERALIZADO,
  ID_PEDIR,
  ID_RESPONDER_AC,
  ID_TOLERAR,
} from '../../../../imitacion-generada'
import { ID_NAMING_ACCIONES, ID_NAMING_COLORES, ID_NAMING_ESTADOS, ID_NAMING_FORMAS, ID_NAMING_FUNCIONES } from '../../../../naming-programas'

// Un área del alumno, a la que se entra desde su círculo de la ficha: sus programas. En Habilidades
// básicas, los repertorios previos (atención conjunta, tolerar, pedir, igualar, imitación y seguir
// instrucciones); en Naming, un programa por categoría, agrupados con subtítulos; en AARRing
// (los operantes relacionales), los marcos; Lectoescritura reúne los módulos de Lectura y de
// Escritura. Los avisos de secuencia y requisitos no bloquean. Arriba, la franja del color del
// área; cada programa, una tarjeta con su icono y la barra partida por fases, que lleva a su
// página (usuario, 2026-12-19: «mezcla» de las maquetas, en lugar de un círculo por programa)
const NARANJA = TONO_AREA.basicas
const VERDE = TONO_AREA.naming
const AZUL = TONO_AREA.aarring
const ROJO = TONO_AREA.lectoescritura
// Nombre corto e icono de cada programa de Habilidades básicas y de algunos de Naming, por su
// programa base (usuario, 2026-12-18 y 2026-12-19); en las demás áreas, el icono del módulo
const POR_BASE: Record<string, { nombre: string; icono: IconoPrograma }> = {
  [ID_RESPONDER_AC]: { nombre: 'Responder a la atención conjunta', icono: 'ojo' },
  [ID_INICIAR_AC]: { nombre: 'Iniciar la atención conjunta', icono: 'senalar' },
  [ID_TOLERAR]: { nombre: 'Tolerar y esperar', icono: 'reloj' },
  [ID_PEDIR]: { nombre: 'Pedir', icono: 'pedir' },
  [ID_IGUALAR]: { nombre: 'Igualar', icono: 'igual' },
  [ID_IMITACION_GENERALIZADA]: { nombre: 'Imitación motora', icono: 'mano' },
  [ID_IMITACION_VOCAL]: { nombre: 'Imitación vocal', icono: 'voz' },
  [ID_OYENTE_GENERALIZADO]: { nombre: 'Seguir instrucciones', icono: 'oido' },
  [ID_NAMING_ACCIONES]: { nombre: 'Acciones', icono: 'accion' },
  [ID_NAMING_COLORES]: { nombre: 'Colores', icono: 'paleta' },
  [ID_NAMING_FORMAS]: { nombre: 'Formas', icono: 'paleta' },
  [ID_NAMING_ESTADOS]: { nombre: 'Estados', icono: 'paleta' },
  [ID_NAMING_FUNCIONES]: { nombre: 'Funciones', icono: 'tijeras' },
}
const ICONO_LETRA: Record<string, IconoPrograma> = { H: 'mano', N: 'nombre', R: 'relacion', L: 'libro', E: 'lapiz' }
// En AARRing, el marco sin «Derivar Relaciones (de)» y sin paréntesis (usuario, 2026-12-18)
const NOMBRE_CORTO_POR_NOMBRE: Record<string, string> = {
  'Flexibilidad y Fluidez Cognitiva': 'Flexibilidad cognitiva',
  'Comprensión Relacional': 'Comprensión relacional',
}
// Grupo de las categorías propias del Naming (dominio del currículo, migración 20261222000002)
const GRUPO_PROPIAS = 'Categorías propias'

function nombreCorto(baseId: string, nombre: string) {
  if (POR_BASE[baseId]) return POR_BASE[baseId].nombre
  // En Naming, la categoría sin «Naming:»
  const sin = nombre.replace(/^Naming:\s*/i, '').replace(/^Derivar Relaciones (de )?/i, '').replace(/\s*\(.*\)\s*$/, '').trim()
  const corto = NOMBRE_CORTO_POR_NOMBRE[sin] ?? sin
  return corto.charAt(0).toUpperCase() + corto.slice(1)
}
const AREAS: Record<string, { letras: string[]; titulo?: string; subtitulo?: string; tono: Tono }> = {
  h: { letras: ['H'], titulo: 'Habilidades básicas', tono: NARANJA },
  n: { letras: ['N'], subtitulo: 'Aprender a nombrar', tono: VERDE },
  r: { letras: ['R'], titulo: 'AARRing', subtitulo: 'Operantes relacionales', tono: AZUL },
  le: { letras: ['L', 'E'], titulo: 'Lectoescritura', subtitulo: 'Lectura y escritura', tono: ROJO },
  l: { letras: ['L'], tono: ROJO },
  e: { letras: ['E'], tono: ROJO },
}

export default async function ModuloPage({ params }: { params: Promise<{ id: string; letra: string }> }) {
  const { id: alumnoId, letra } = await params
  const area = AREAS[letra.toLowerCase()]
  if (!area) notFound()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: alumno } = await supabase.from('alumnos').select('id, clinica_id, nombre_anonimizado').eq('id', alumnoId).single()
  if (!alumno) notFound()

  const [modulos, disena] = await Promise.all([cargarModulos(supabase, alumno), puedeDisenar(supabase)])
  const esNaming = letra.toLowerCase() === 'n'
  const T = (await textosServidor()).setsNaming
  const deArea = area.letras.flatMap((l) => modulos.filter((m) => m.letra === l))
  if (!deArea.length) notFound()
  const titulo = area.titulo ?? deArea[0].nombre
  const subtitulo = area.subtitulo ?? deArea[0].subtitulo

  // Cada programa, una tarjeta; sin orden marcado (cualquier programa se puede trabajar)
  const tarjetas: (DatosTarjetaPrograma & { grupo: string })[] = deArea.flatMap((m) =>
    m.programas.map((p) => ({
      grupo: p.grupo,
      baseId: p.baseId,
      nombre: nombreCorto(p.baseId, p.nombre),
      pct: p.pct,
      estado: p.estado,
      href: p.href,
      avisos: p.avisos,
      icono: POR_BASE[p.baseId]?.icono ?? ICONO_LETRA[m.letra] ?? 'nombre',
      partes: p.fases?.partes ?? null,
      // Categorías propias del Naming: las empieza cualquier terapeuta (no solo quien diseña)
      propia: p.grupo === GRUPO_PROPIAS,
      ...(p.fases?.naming ? { detalle: T.tarjeta(p.estado === 'dominado', p.fases.naming.aprendidos, p.fases.naming.set, p.fases.naming.fase ? T.fases[p.fases.naming.fase] : null) } : {}),
    }))
  )
  // Con varios programas en algún dominio (Naming: categorías), agrupados por dominio con subtítulo
  const porGrupo = new Map<string, typeof tarjetas>()
  for (const t of tarjetas) porGrupo.set(t.grupo, [...(porGrupo.get(t.grupo) ?? []), t])
  const grupos = porGrupo.size < tarjetas.length ? [...porGrupo] : null
  // Avance del área: la media del de sus programas (como en la ficha)
  const pct = pctModulo(deArea.length === 1 ? deArea[0].letra : '', deArea.flatMap((m) => m.programas))

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <FranjaArea
        tono={area.tono}
        titulo={titulo}
        subtitulo={subtitulo}
        pct={pct}
        objetivo={esNaming ? { titulo: T.objetivo, lineas: T.objetivoTexto } : undefined}
      />
      {grupos ? (
        <>
          {grupos.map(([grupo, lista]) => (
            <section key={grupo} className="space-y-2">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">{grupo}</h2>
              <ol className="grid gap-3 sm:grid-cols-2 sm:gap-4">
                {lista.map((t) => (
                  <TarjetaPrograma key={t.baseId} p={t} alumnoId={alumnoId} disena={disena} tono={area.tono} />
                ))}
                {esNaming && grupo === GRUPO_PROPIAS && <NuevaCategoria alumnoId={alumnoId} alumno={alumno.nombre_anonimizado ?? ''} tono={area.tono} />}
              </ol>
            </section>
          ))}
          {/* Sin categorías propias todavía: el grupo con solo «+ Nueva categoría» */}
          {esNaming && !grupos.some(([g]) => g === GRUPO_PROPIAS) && (
            <section className="space-y-2">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">{GRUPO_PROPIAS}</h2>
              <ol className="grid gap-3 sm:grid-cols-2 sm:gap-4">
                <NuevaCategoria alumnoId={alumnoId} alumno={alumno.nombre_anonimizado ?? ''} tono={area.tono} />
              </ol>
            </section>
          )}
        </>
      ) : (
        <ol className="grid gap-3 sm:grid-cols-2 sm:gap-4">
          {tarjetas.map((t) => (
            <TarjetaPrograma key={t.baseId} p={t} alumnoId={alumnoId} disena={disena} tono={area.tono} />
          ))}
        </ol>
      )}
    </div>
  )
}
