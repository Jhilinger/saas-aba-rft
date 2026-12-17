import type { EstadoPrograma } from '../progreso/progreso-curriculo'

// Cómo se muestran los estados y las fechas en la ficha por módulos
export const ESTADO_MODULO: Record<EstadoPrograma, { texto: string; color: string }> = {
  dominado: { texto: 'Superado', color: 'bg-emerald-50 text-emerald-700' },
  adquisicion: { texto: 'En curso', color: 'bg-amber-50 text-amber-700' },
  sin_ensenar: { texto: 'Sin empezar', color: 'bg-slate-100 text-slate-600' },
}

export function textoUltimoDato(fecha: string | null) {
  if (!fecha) return 'sin datos todavía'
  const dias = Math.floor((Date.now() - new Date(fecha).getTime()) / 86400000)
  if (dias <= 0) return 'último dato hoy'
  if (dias === 1) return 'último dato ayer'
  return `último dato hace ${dias} días`
}
