// Nombre de un grupo para el terapeuta. Los grupos que genera la app tienen un nombre
// interno («Clave 01 · probar», «Vínculo 02 · repaso», «Red 01 · puente 1») que la app usa
// para llevar el recorrido y que no se enseña; aquí se traduce al que se ve, desde los
// textos (decidido con el usuario el 2026-12-03). Los grupos hechos a mano se ven tal cual.

import { leerSet } from './clave-generada'
import { leerVinculo } from './vinculo-generado'
import { leerRed } from './red-generada'
import { leerNaming } from './naming-generado'
import { leerOposicion } from './oposicion-generada'
import { leerComparacion } from './comparacion-generada'
import { leerDistincion } from './distincion-generada'
import { leerEspacial } from './espaciales-generada'
import { leerTemporal } from './temporales-generada'
import { leerCausal } from './causales-generada'
import { leerJer } from './jerarquia-generada'
import { esGrupoSondasDeicticas, leerDeictico } from './deicticos-generada'
import { leerLenguaje } from './lenguaje-generado'
import { leerFlex } from './flexibilidad-generada'
import { leerComprension } from './comprension-generada'
import type { Textos } from './textos'
import { leerSet as leerSetNaming } from './naming-sets'

export function nombreGrupo(grupo: string, t: Textos): string {
  const G = t.grupos
  const nm = leerNaming(grupo)
  if (nm) return `${G.set(nm.n)} · ${t.naming.roles[nm.rol].toLowerCase()}`
  const sn = leerSetNaming(grupo)
  if (sn !== null) return t.setsNaming.set(sn)
  const op = leerOposicion(grupo)
  if (op) return `${G.grupo(op.n)} · ${t.oposicion.roles[op.rol].toLowerCase()}`
  const cp = leerComparacion(grupo)
  if (cp) return `${G.set(cp.n)} · ${t.comparacion.etapas[cp.etapa].toLowerCase()} · ${t.comparacion.tipos[cp.tipo]}`
  const ds = leerDistincion(grupo)
  if (ds) return `${G.set(ds.n)} · ${t.distincion.etapas[ds.etapa].toLowerCase()} · ${t.distincion.tipos[ds.tipo]}`
  const es = leerEspacial(grupo)
  if (es) return `${G.set(es.n)} · ${t.espaciales.etapas[es.etapa].toLowerCase()} · ${t.espaciales.tipos[es.tipo]}`
  const tm = leerTemporal(grupo)
  if (tm) return `${G.set(tm.n)} · ${t.temporales.etapas[tm.etapa].toLowerCase()} · ${t.temporales.tipos[tm.tipo]}`
  const cs = leerCausal(grupo)
  if (cs) return `${G.set(cs.n)} · ${t.causales.etapas[cs.etapa].toLowerCase()} · ${t.causales.tipos[cs.tipo]}`
  const cp6 = leerComprension(grupo)
  if (cp6) return `${t.comprension.fases[cp6.fase]} · ${cp6.rol === 'probar' ? t.lenguaje.test : t.lenguaje.ensenar}`
  const fx = leerFlex(grupo)
  if (fx) return `${t.flexibilidad.fases[fx.fase]} · ${fx.etapa === 'fluidez' ? t.flexibilidad.fluidez : t.flexibilidad.precision}`
  const lg = leerLenguaje(grupo)
  if (lg) return `${t.lenguaje.niveles[lg.nivel]} · ${lg.rol === 'probar' ? t.lenguaje.test : t.lenguaje.ensenar}`
  if (esGrupoSondasDeicticas(grupo)) return t.deicticos.sondas.titulo
  const dc = leerDeictico(grupo)
  if (dc) return t.deicticos.partes[dc.parte]
  const jr = leerJer(grupo)
  if (jr) return `${G.set(jr.n)} · ${t.jerarquia.etapas[jr.etapa].toLowerCase()} · ${t.jerarquia.tipos[jr.tipo]}`
  const set = leerSet(grupo)
  if (set) return `${G.set(set.n)} · ${set.rol === 'enseñar' ? G.roles.ensenar : G.roles.probar}`
  const v = leerVinculo(grupo)
  if (v) {
    const rol = v.rol === 'repaso' ? G.roles.ensenarBA : v.rol === 'funciones' ? G.roles.ensenarFunciones : null
    return rol ? `${G.grupo(v.n)} · ${rol}` : G.grupo(v.n)
  }
  const r = leerRed(grupo)
  if (r) {
    const rol = {
      nueva: null,
      'repaso A–B': G.roles.ensenarBA,
      'repaso B–C': G.roles.ensenarCB,
      funciones: G.roles.ensenarFunciones,
      'puente 1': G.roles.puenteMisma,
      'puente 2': G.roles.puenteOtra,
    }[r.rol]
    return rol ? `${G.grupo(r.n)} · ${rol}` : G.grupo(r.n)
  }
  return grupo
}

// Forma corta, para debajo del eje del gráfico
export function nombreGrupoCorto(grupo: string, t: Textos): string {
  const G = t.grupos
  const nm = leerNaming(grupo)
  if (nm) return G.set(nm.n)
  const sn = leerSetNaming(grupo)
  if (sn !== null) return t.setsNaming.set(sn)
  const op = leerOposicion(grupo)
  if (op) return G.grupo(op.n)
  const cp = leerComparacion(grupo)
  if (cp) return G.set(cp.n)
  const ds = leerDistincion(grupo)
  if (ds) return G.set(ds.n)
  const es = leerEspacial(grupo)
  if (es) return G.set(es.n)
  const tm = leerTemporal(grupo)
  if (tm) return G.set(tm.n)
  const cs = leerCausal(grupo)
  if (cs) return G.set(cs.n)
  const cc6 = leerComprension(grupo)
  if (cc6) return `${cc6.fase === 'mezcla' ? '6' : '7'}${cc6.rol === 'enseñar' ? ` · ${G.cortos.ensenar}` : ''}`
  const fc = leerFlex(grupo)
  if (fc) return `${t.flexibilidad.fases[fc.fase]}${fc.etapa === 'fluidez' ? ' · F' : ''}`
  const lc = leerLenguaje(grupo)
  if (lc) return `${t.lenguaje.nivel(lc.nivel)}${lc.rol === 'enseñar' ? ` · ${G.cortos.ensenar}` : ''}`
  if (esGrupoSondasDeicticas(grupo)) return t.deicticos.sondas.titulo
  const dc = leerDeictico(grupo)
  if (dc) return t.deicticos.partes[dc.parte]
  const jr = leerJer(grupo)
  if (jr) return G.set(jr.n)
  const set = leerSet(grupo)
  if (set) return G.set(set.n)
  const v = leerVinculo(grupo)
  if (v) return v.rol === 'nuevo' ? G.grupo(v.n) : `${G.grupo(v.n)} · ${G.cortos.ensenar}`
  const r = leerRed(grupo)
  if (r) return r.rol === 'nueva' ? G.grupo(r.n) : `${G.grupo(r.n)} · ${r.rol.startsWith('puente') ? G.cortos.puente : G.cortos.ensenar}`
  return grupo
}

// Nombre de un estímulo para el terapeuta: sin el prefijo interno «Imagen de» y con
// mayúscula; de los estímulos desconocidos («Símbolo ⚵») solo queda la figura
export function nombreEstimulo(nombre: string): string {
  const sim = /^Símbolo (.+)$/.exec(nombre)
  if (sim) return sim[1]
  const n = nombre.replace(/^Imagen de /, '')
  return n.charAt(0).toUpperCase() + n.slice(1)
}

// ¿Es un estímulo desconocido (se ve solo su figura)?
export const esEstimuloDesconocido = (nombre: string) => /^Símbolo /.test(nombre)
