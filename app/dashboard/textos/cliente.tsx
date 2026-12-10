'use client'

import { createContext, useContext } from 'react'
import { IDIOMA_BASE, textosDe, type Idioma } from './index'

// Idioma de la clínica en el navegador: lo pone el layout del panel. Se pasa el idioma y
// no los textos, porque los textos llevan funciones y no viajan del servidor al navegador.
const IdiomaContexto = createContext<Idioma>(IDIOMA_BASE)

export function ProveedorIdioma({ idioma, children }: { idioma: Idioma; children: React.ReactNode }) {
  return <IdiomaContexto.Provider value={idioma}>{children}</IdiomaContexto.Provider>
}

export const useIdioma = () => useContext(IdiomaContexto)
export const useTextos = () => textosDe(useContext(IdiomaContexto))
