// Cómo se muestran las fechas en la ficha por módulos
export function textoUltimoDato(fecha: string | null) {
  if (!fecha) return 'sin datos todavía'
  const dias = Math.floor((Date.now() - new Date(fecha).getTime()) / 86400000)
  if (dias <= 0) return 'último dato hoy'
  if (dias === 1) return 'último dato ayer'
  return `último dato hace ${dias} días`
}
