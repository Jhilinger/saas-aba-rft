// Programas base que se ofrecen a un alumno: los de la app y los de su centro visibles para todo el
// centro; de estos, los que son solo para un alumno (categorías propias del Naming, usuario,
// 2026-12-22), únicamente para él. Filtro de PostgREST para .or()
export const filtroProgramasAlumno = (alumno: { id: string; clinica_id: string | null }) =>
  alumno.clinica_id
    ? `clinica_id.is.null,and(clinica_id.eq.${alumno.clinica_id},visibilidad.eq.clinica,or(alumno_id.is.null,alumno_id.eq.${alumno.id}))`
    : 'clinica_id.is.null'
