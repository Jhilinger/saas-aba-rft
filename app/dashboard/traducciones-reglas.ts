// Qué textos se traducen de cada tabla del currículo base (decidido el 2026-12-10). Una
// columna de texto se traduce entera; de un campo jsonb, solo los textos que se ven (no los
// códigos internos: fases, tipos, nombres de grupo, conceptos de imagen…). Funciones puras:
// las usan el servidor (aplicar traducciones) y la pantalla de revisión.

type Ruta = (string | number)[]
// En un jsonb: ¿este texto (en esta ruta) se traduce? «raiz» es el campo entero
type Regla = 'texto' | ((ruta: Ruta, raiz: unknown) => boolean)

const todo = () => true

export const CAMPOS_TRADUCIBLES = {
  niveles_curriculo: { nombre: 'texto', subtitulo: 'texto' },
  dominios_curriculo: { nombre: 'texto' },
  programas_base: {
    nombre: 'texto',
    objetivo: 'texto',
    materiales: 'texto',
    instrucciones_terapeuta: 'texto',
    // Nombre de cada paso de la secuencia (no el grupo, la fase ni las posiciones)
    secuencia_rft: (r) => r.length === 2 && r[1] === 'nombre',
    consignas: todo,
    // Opciones de respuesta de las fases «opciones» (en las demás, son códigos)
    respuesta_por_fase: (r, raiz) => r[1] === 'opciones' && (raiz as Record<string, { tipo?: string }>)?.[String(r[0])]?.tipo === 'opciones',
    opciones_respuesta: todo,
    // Nombre de cada nivel de la actividad
    actividad_tablet: (r) => r[0] === 'niveles' && r[2] === 'nombre',
  },
  clases_rft_base: {
    nombre: 'texto',
    consignas: todo,
    // Opciones por fase y cuadrículas; no la configuración de los juegos
    opciones_por_fase: (r) => r[0] !== 'juego',
    respuestas_esperadas: todo,
  },
  estimulos_rft_base: {
    nombre: 'texto',
    // Texto que se ve en la pantalla («t»); no figuras, imágenes ni nombres de personajes
    pantalla: (r) => r.at(-1) === 't',
  },
  conjuntos_estimulos_base: { nombre: 'texto' },
  estimulos_base: { nombre: 'texto', descripcion: 'texto' },
  pasos_tarea_base: { nombre: 'texto', descripcion: 'texto' },
  biblioteca_imagenes: { nombre: 'texto' },
} satisfies Record<string, Record<string, Regla>>

export type TablaTraducible = keyof typeof CAMPOS_TRADUCIBLES

// Textos traducibles de una fila: campo («nombre» o «consignas/pasos/entrenamiento:A→B») y
// texto en castellano
export function textosDeFila(tabla: TablaTraducible, fila: object): { campo: string; texto: string }[] {
  const salida: { campo: string; texto: string }[] = []
  const valores = fila as Record<string, unknown>
  for (const [columna, regla] of Object.entries(CAMPOS_TRADUCIBLES[tabla]) as [string, Regla][]) {
    const valor = valores[columna]
    if (regla === 'texto') {
      if (typeof valor === 'string' && valor.trim()) salida.push({ campo: columna, texto: valor })
      continue
    }
    const recorrer = (nodo: unknown, ruta: Ruta) => {
      if (typeof nodo === 'string') {
        if (nodo.trim() && regla(ruta, valor)) salida.push({ campo: [columna, ...ruta].join('/'), texto: nodo })
      } else if (Array.isArray(nodo)) nodo.forEach((x, i) => recorrer(x, [...ruta, i]))
      else if (nodo && typeof nodo === 'object') for (const [k, x] of Object.entries(nodo)) recorrer(x, [...ruta, k])
    }
    recorrer(valor, [])
  }
  return salida
}
