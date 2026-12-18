import { faseLecturaSuperada, LECTURA_DEL_DICTADO } from '../../../lectura-servidor'
import { createClient } from '@/utils/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import TomarDatosClient from './tomar-datos-client'
import type { Tables } from '@/database.types'
import { cargarImagenes } from '../../../imagenes-estimulo'
import { GENS_MANUALES, claveAviso, leerFaseConjunto, leerPaso } from '../../../imitacion-generada'
import { textosServidor } from '../../../textos/servidor'

type ProgramaAlumnoConRelaciones = Pick<
  Tables<'programas_alumno'>,
  'id' | 'nombre' | 'ensayos_por_bloque' | 'alumno_id'
> & {
  alumnos: Pick<Tables<'alumnos'>, 'nombre_anonimizado'> | null
  programas_base: Pick<
    Tables<'programas_base'>,
    'instrucciones_terapeuta' | 'ayudas_posibles' | 'video_url'
  > | null
}

export default async function TomarDatosAbaPage({
  params,
}: {
  params: Promise<{ conjuntoId: string }>
}) {
  const { conjuntoId } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('rol, tambien_terapeuta')
    .eq('id', user.id)
    .single()

  const puedeVer =
    perfil &&
    (perfil.rol === 'superadmin' ||
      perfil.rol === 'terapeuta' ||
      (perfil.rol === 'clinica_admin' && perfil.tambien_terapeuta))

  if (!puedeVer) {
    redirect('/dashboard')
  }

    const { data: conjunto } = await supabase
    .from('conjuntos_estimulos_alumno')
    .select(
      'id, nombre, estado, programa_alumno_id, actividad_tablet, paso, estimulos_alumno(id, nombre, concepto_imagen), programas_alumno(id, nombre, ensayos_por_bloque, alumno_id, alumnos(nombre_anonimizado), programas_base(instrucciones_terapeuta, ayudas_posibles, video_url))'
    )
    .eq('id', conjuntoId)
    .single()

  if (!conjunto) notFound()

  const programa = conjunto.programas_alumno as ProgramaAlumnoConRelaciones
  // Imágenes de los objetos (actividades en tableta)
  const imagenes = await cargarImagenes(supabase, conjunto.estimulos_alumno.map((e) => e.concepto_imagen))
  const alumnoNombre = programa?.alumnos?.nombre_anonimizado ?? ''
  // Programas con fases (Imitación Generalizada): en el sondeo, un ensayo por modelo
  const paso = leerPaso(conjunto.paso)
  const aviso = paso ? claveAviso(paso) : null
  const ti = aviso ? (await textosServidor()).imitacion : null
  // Aviso de la etapa y, si la fase lo tiene, el suyo (material, cómo presentar)
  const deFase = paso ? ti?.fases[paso.fase] : undefined
  const avisoPaso =
    ti && aviso
      ? (deFase?.sustituye ? deFase.aviso : [deFase?.avisos?.[aviso.clave] ?? ti.programas[aviso.gen].avisos[aviso.clave], deFase?.aviso].filter(Boolean).join(' ')) || null
      : null
  // Dictado de «Escribir»: aviso si aún no ha superado esa fase de «Leer» (avisa, no bloquea)
  const faseLectura = paso?.gen === 'escribir' ? LECTURA_DEL_DICTADO[paso.fase] : undefined
  const lectura = faseLectura && ti ? await faseLecturaSuperada(supabase, programa.alumno_id, faseLectura) : true
  const avisoLectura = ti && faseLectura && lectura !== true ? (lectura === 'sinPrograma' ? ti.avisoLectura.sinPrograma : ti.avisoLectura.sinSuperar(faseLectura.replace(/^\d+ /, '').toLowerCase())) : null
  const ensayosFijos = paso?.etapa === 'sondeo' || paso?.etapa === 'papel' ? conjunto.estimulos_alumno.length : null
  // Programas de gestión manual: se vuelve a la ficha de la fase del conjunto
  const deLaFase = leerFaseConjunto(conjunto.paso)
  const faseManual = deLaFase && GENS_MANUALES.includes(deLaFase.gen) ? deLaFase.fase : null
  const nombreFase = faseManual ? ((await textosServidor()).imitacion.fases as Record<string, { nombre: string } | undefined>)[faseManual]?.nombre : null
  const volverHref = faseManual ? `/dashboard/programas/${programa.id}/fase/${faseManual}` : `/dashboard/programas/${programa.id}`

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 sm:p-8">
      <div>
        <Link
          href={volverHref}
          className="text-sm text-indigo-600 hover:underline"
        >
          ← Volver a {nombreFase ?? programa.nombre}
        </Link>
        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-amber-600">Toma de datos ABA</p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">
          {alumnoNombre} — {conjunto.nombre}
        </h1>
      </div>

            <TomarDatosClient
        conjuntoId={conjunto.id}
        nombreConjunto={conjunto.nombre}
        programaAlumnoId={programa.id}
        volverHref={volverHref}
        alumnoId={programa.alumno_id}
        estimulos={conjunto.estimulos_alumno}
        ensayosPorBloque={programa.ensayos_por_bloque}
        instrucciones={programa.programas_base?.instrucciones_terapeuta ?? null}
        ayudasPosibles={programa.programas_base?.ayudas_posibles ?? null}
        videoUrl={programa.programas_base?.video_url ?? null}
        faseConjunto={conjunto.estado}
        actividadTablet={conjunto.actividad_tablet}
        imagenes={imagenes}
        avisoPaso={[avisoLectura, avisoPaso].filter(Boolean).join(' ') || null}
        ensayosFijos={ensayosFijos}
        sinAyudasPaso={aviso?.clave === 'emparejamiento'}
      />
    </div>
  )
}