// Banco de «Derivar Relaciones Jerárquicas» (ver jerarquia-generada.ts). Categorías conocidas con
// imágenes de los bancos del Naming: cada una es una caja con su propiedad (lo común), dos
// apartados con la suya, y cada objeto con algo propio (lo que lo distingue). Lo común y lo propio
// a la vez es la clave «es un» según Villarroel Carrasco y Luciano (manuscrito).
// Cuidado al ampliarlo: la propiedad de un apartado no puede ser verdad para los objetos del otro
// («¿El avión tiene ruedas?» sí lo es), ni la de una caja para los de la caja con la que se
// empareja (ver PAREJAS_PROHIBIDAS). Solo objetos en singular, para que concuerde el verbo.

export type Uso = 'ensenar' | 'probar'
// Propiedad en singular («se come») y en plural («se comen»); emoji para la marca de la caja
export type Prop = { s: string; p: string; e?: string }
export type Obj = { img: string; n: string; q: Prop }
export type Apartado = { id: string; sing: string; pl: string; f: boolean; prop: Prop; objs: Obj[] }
export type Mundo = { id: string; uso: Uso; caja: string; pl: string; f: boolean; prop: Prop; aps: [Apartado, Apartado] }

const o = (img: string, n: string, s: string, p: string): Obj => ({ img, n, q: { s, p } })

export const MUNDOS: Mundo[] = [
  // ----- Enseñanza -----
  {
    id: 'comida', uso: 'ensenar', caja: 'Cosas de comer', pl: 'cosas de comer', f: true,
    prop: { s: 'se come', p: 'se comen', e: '🍴' },
    aps: [
      { id: 'frutas', sing: 'una fruta', pl: 'frutas', f: true, prop: { s: 'crece en un árbol', p: 'crecen en un árbol', e: '🌳' }, objs: [
        o('alimentos/manzana', 'la manzana', 'tiene un rabito', 'tienen un rabito'),
        o('alimentos/naranja', 'la naranja', 'tiene zumo', 'tienen zumo'),
        o('alimentos/platano', 'el plátano', 'se pela', 'se pelan'),
      ] },
      { id: 'harina', sing: 'una cosa de harina', pl: 'cosas de harina', f: true, prop: { s: 'se hace con harina', p: 'se hacen con harina', e: '🌾' }, objs: [
        o('alimentos/pan', 'el pan', 'tiene corteza', 'tienen corteza'),
        o('alimentos/galleta', 'la galleta', 'cruje al morderla', 'crujen al morderlas'),
      ] },
    ],
  },
  {
    id: 'granja', uso: 'ensenar', caja: 'Animales de granja', pl: 'animales de granja', f: false,
    prop: { s: 'vive en la granja', p: 'viven en la granja', e: '🏡' },
    aps: [
      { id: 'aves', sing: 'un ave', pl: 'aves', f: true, prop: { s: 'tiene alas', p: 'tienen alas', e: '🪶' }, objs: [
        o('animales-de-granja/gallina', 'la gallina', 'pone huevos', 'ponen huevos'),
        o('animales-de-granja/pato', 'el pato', 'nada en el estanque', 'nadan en el estanque'),
        o('animales-de-granja/gallo', 'el gallo', 'canta por la mañana', 'cantan por la mañana'),
        o('animales-de-granja/pollito', 'el pollito', 'pía', 'pían'),
      ] },
      { id: 'mamiferos', sing: 'un mamífero', pl: 'mamíferos', f: false, prop: { s: 'tiene pelo', p: 'tienen pelo', e: '🐾' }, objs: [
        o('animales-de-granja/vaca', 'la vaca', 'da leche', 'dan leche'),
        o('animales-de-granja/oveja', 'la oveja', 'tiene lana', 'tienen lana'),
        o('animales-de-granja/conejo', 'el conejo', 'salta', 'saltan'),
        o('animales-de-granja/cerdo', 'el cerdo', 'se revuelca en el barro', 'se revuelcan en el barro'),
      ] },
    ],
  },
  {
    id: 'ropa', uso: 'ensenar', caja: 'Ropa', pl: 'prendas de ropa', f: true,
    prop: { s: 'se pone', p: 'se ponen', e: '👕' },
    aps: [
      { id: 'invierno', sing: 'una prenda de invierno', pl: 'prendas de invierno', f: true, prop: { s: 'abriga mucho', p: 'abrigan mucho', e: '❄️' }, objs: [
        o('prendas-de-vestir/bufanda', 'la bufanda', 'va en el cuello', 'van en el cuello'),
        o('prendas-de-vestir/gorro', 'el gorro', 'va en la cabeza', 'van en la cabeza'),
        o('prendas-de-vestir/chaqueta', 'la chaqueta', 'tiene botones', 'tienen botones'),
      ] },
      { id: 'verano', sing: 'una prenda de verano', pl: 'prendas de verano', f: true, prop: { s: 'se lleva en verano', p: 'se llevan en verano', e: '☀️' }, objs: [
        o('prendas-de-vestir/camiseta', 'la camiseta', 'tiene mangas cortas', 'tienen mangas cortas'),
        o('prendas-de-vestir/falda', 'la falda', 'va en la cintura', 'van en la cintura'),
        o('prendas-de-vestir/vestido', 'el vestido', 'es de una pieza', 'son de una pieza'),
      ] },
    ],
  },
  {
    id: 'vehiculos', uso: 'ensenar', caja: 'Vehículos', pl: 'vehículos', f: false,
    prop: { s: 'lleva personas', p: 'llevan personas', e: '🧍' },
    aps: [
      { id: 'carretera', sing: 'un vehículo de carretera', pl: 'vehículos de carretera', f: false, prop: { s: 'va por la carretera', p: 'van por la carretera', e: '🛣️' }, objs: [
        o('vehiculos/coche', 'el coche', 'tiene maletero', 'tienen maletero'),
        o('vehiculos/autobus', 'el autobús', 'para en las paradas', 'paran en las paradas'),
        o('vehiculos/moto', 'la moto', 'tiene dos ruedas', 'tienen dos ruedas'),
        o('vehiculos/ambulancia', 'la ambulancia', 'tiene sirena', 'tienen sirena'),
      ] },
      { id: 'aire', sing: 'un vehículo de aire', pl: 'vehículos de aire', f: false, prop: { s: 'vuela', p: 'vuelan', e: '☁️' }, objs: [
        o('vehiculos/avion', 'el avión', 'va muy alto', 'van muy alto'),
        o('vehiculos/helicoptero', 'el helicóptero', 'tiene hélices', 'tienen hélices'),
      ] },
    ],
  },
  // ----- Test (categorías nuevas) -----
  {
    id: 'mar', uso: 'probar', caja: 'Animales del mar', pl: 'animales del mar', f: false,
    prop: { s: 'vive en el mar', p: 'viven en el mar', e: '🌊' },
    aps: [
      { id: 'peces', sing: 'un pez', pl: 'peces', f: false, prop: { s: 'tiene aletas', p: 'tienen aletas', e: '🐟' }, objs: [
        o('animales-marinos/tiburon', 'el tiburón', 'tiene muchos dientes', 'tienen muchos dientes'),
        o('animales-marinos/pez-payaso', 'el pez payaso', 'se esconde entre las plantas', 'se esconden entre las plantas'),
        o('animales-marinos/pez-espada', 'el pez espada', 'tiene la nariz larga', 'tienen la nariz larga'),
        o('animales-marinos/raya', 'la raya', 'nada pegada al fondo', 'nadan pegadas al fondo'),
      ] },
      { id: 'mariscos', sing: 'un marisco', pl: 'mariscos', f: false, prop: { s: 'tiene patas', p: 'tienen patas', e: '🦀' }, objs: [
        o('animales-marinos/cangrejo', 'el cangrejo', 'anda de lado', 'andan de lado'),
        o('animales-marinos/langosta', 'la langosta', 'tiene pinzas grandes', 'tienen pinzas grandes'),
        o('animales-marinos/gamba', 'la gamba', 'tiene bigotes largos', 'tienen bigotes largos'),
      ] },
    ],
  },
  {
    id: 'musica', uso: 'probar', caja: 'Instrumentos', pl: 'instrumentos', f: false,
    prop: { s: 'hace música', p: 'hacen música', e: '🎵' },
    aps: [
      { id: 'viento', sing: 'un instrumento de viento', pl: 'instrumentos de viento', f: false, prop: { s: 'se toca soplando', p: 'se tocan soplando', e: '💨' }, objs: [
        o('instrumentos-musicales/flauta', 'la flauta', 'tiene agujeros', 'tienen agujeros'),
        o('instrumentos-musicales/trompeta', 'la trompeta', 'brilla', 'brillan'),
        o('instrumentos-musicales/saxofon', 'el saxofón', 'tiene muchas llaves', 'tienen muchas llaves'),
      ] },
      { id: 'cuerda', sing: 'un instrumento de cuerda', pl: 'instrumentos de cuerda', f: false, prop: { s: 'tiene cuerdas', p: 'tienen cuerdas', e: '🎻' }, objs: [
        o('instrumentos-musicales/guitarra', 'la guitarra', 'se toca con los dedos', 'se tocan con los dedos'),
        o('instrumentos-musicales/violin', 'el violín', 'se toca con un arco', 'se tocan con un arco'),
        o('instrumentos-musicales/arpa', 'el arpa', 'se toca sentado', 'se tocan sentado'),
      ] },
    ],
  },
  {
    id: 'plantas', uso: 'probar', caja: 'Plantas', pl: 'plantas', f: true,
    prop: { s: 'crece en la tierra', p: 'crecen en la tierra', e: '🌱' },
    aps: [
      { id: 'flores', sing: 'una flor', pl: 'flores', f: true, prop: { s: 'tiene pétalos', p: 'tienen pétalos', e: '🌸' }, objs: [
        o('plantas/girasol', 'el girasol', 'mira al sol', 'miran al sol'),
        o('plantas/margarita', 'la margarita', 'tiene el centro amarillo', 'tienen el centro amarillo'),
        o('plantas/rosa', 'la rosa', 'tiene espinas', 'tienen espinas'),
        o('plantas/tulipan', 'el tulipán', 'tiene forma de copa', 'tienen forma de copa'),
      ] },
      { id: 'arboles', sing: 'un árbol', pl: 'árboles', f: false, prop: { s: 'tiene tronco', p: 'tienen tronco', e: '🌳' }, objs: [
        o('plantas/pino', 'el pino', 'da piñas', 'dan piñas'),
        o('plantas/roble', 'el roble', 'da bellotas', 'dan bellotas'),
        o('plantas/palmera', 'la palmera', 'tiene hojas muy largas', 'tienen hojas muy largas'),
        o('plantas/sauce', 'el sauce', 'tiene ramas que cuelgan', 'tienen ramas que cuelgan'),
      ] },
    ],
  },
  {
    id: 'cole', uso: 'probar', caja: 'Cosas del cole', pl: 'cosas del cole', f: true,
    prop: { s: 'se usa en el cole', p: 'se usan en el cole', e: '🎒' },
    aps: [
      { id: 'pintar', sing: 'una cosa para pintar', pl: 'cosas para pintar', f: true, prop: { s: 'deja color', p: 'dejan color', e: '🖍️' }, objs: [
        o('material-escolar/rotulador', 'el rotulador', 'tiene tapa', 'tienen tapa'),
        o('material-escolar/pincel', 'el pincel', 'se moja en agua', 'se mojan en agua'),
        o('material-escolar/lapiz', 'el lápiz', 'se afila', 'se afilan'),
      ] },
      { id: 'guardar', sing: 'una cosa para guardar', pl: 'cosas para guardar', f: true, prop: { s: 'guarda cosas', p: 'guardan cosas', e: '📦' }, objs: [
        o('material-escolar/mochila', 'la mochila', 'se lleva en la espalda', 'se llevan en la espalda'),
        o('material-escolar/estuche', 'el estuche', 'tiene cremallera', 'tienen cremallera'),
        o('material-escolar/carpeta', 'la carpeta', 'tiene gomas', 'tienen gomas'),
      ] },
    ],
  },
]

// Cajas que no se ponen juntas: algo de una sería verdad en la otra («¿El cerdo se come?»)
export const PAREJAS_PROHIBIDAS: [string, string][] = [['comida', 'granja']]

// Reorganizar: cuatro objetos que se agrupan de dos formas (Villarroel Carrasco y Luciano: lo
// común y lo propio dependen de lo que el entrenamiento hace explícito). a y b son los dos
// criterios; cada uno parte los objetos en [0,1] / [2,3] según `grupos`
export type Reorg = { uso: Uso; objs: { img: string; n: string }[]; a: [Prop, Prop]; b: [Prop, Prop]; ga: [number[], number[]]; gb: [number[], number[]] }
export const REORGANIZAR: Reorg[] = [
  {
    uso: 'ensenar',
    objs: [
      { img: 'animales-de-granja/gallina', n: 'la gallina' },
      { img: 'animales-de-granja/vaca', n: 'la vaca' },
      { img: 'animales-salvajes/aguila', n: 'el águila' },
      { img: 'animales-salvajes/leon', n: 'el león' },
    ],
    a: [{ s: 'vive en la granja', p: 'viven en la granja', e: '🏡' }, { s: 'vive en libertad', p: 'viven en libertad', e: '🌄' }],
    b: [{ s: 'tiene plumas', p: 'tienen plumas', e: '🪶' }, { s: 'tiene pelo', p: 'tienen pelo', e: '🐾' }],
    ga: [[0, 1], [2, 3]],
    gb: [[0, 2], [1, 3]],
  },
  {
    uso: 'ensenar',
    objs: [
      { img: 'alimentos/leche', n: 'la leche' },
      { img: 'alimentos/agua', n: 'el agua' },
      { img: 'alimentos/queso', n: 'el queso' },
      { img: 'alimentos/pan', n: 'el pan' },
    ],
    a: [{ s: 'se bebe', p: 'se beben', e: '🥤' }, { s: 'se mastica', p: 'se mastican', e: '😋' }],
    b: [{ s: 'sale de la vaca', p: 'salen de la vaca', e: '🐄' }, { s: 'no sale de la vaca', p: 'no salen de la vaca', e: '🚫' }],
    ga: [[0, 1], [2, 3]],
    gb: [[0, 2], [1, 3]],
  },
  {
    uso: 'probar',
    objs: [
      { img: 'animales-marinos/tortuga-marina', n: 'la tortuga marina' },
      { img: 'animales-marinos/delfin', n: 'el delfín' },
      { img: 'animales-salvajes/tortuga', n: 'la tortuga de tierra' },
      { img: 'animales-salvajes/elefante', n: 'el elefante' },
    ],
    a: [{ s: 'vive en el mar', p: 'viven en el mar', e: '🌊' }, { s: 'vive en la tierra', p: 'viven en la tierra', e: '🏜️' }],
    b: [{ s: 'tiene caparazón', p: 'tienen caparazón', e: '🐢' }, { s: 'no tiene caparazón', p: 'no tienen caparazón', e: '🚫' }],
    ga: [[0, 1], [2, 3]],
    gb: [[0, 2], [1, 3]],
  },
  {
    uso: 'probar',
    objs: [
      { img: 'plantas/olivo', n: 'el olivo' },
      { img: 'plantas/sauce', n: 'el sauce' },
      { img: 'plantas/maiz', n: 'el maíz' },
      { img: 'plantas/rosa', n: 'la rosa' },
    ],
    a: [{ s: 'tiene tronco', p: 'tienen tronco', e: '🌳' }, { s: 'no tiene tronco', p: 'no tienen tronco', e: '🚫' }],
    b: [{ s: 'da algo de comer', p: 'dan algo de comer', e: '🍽️' }, { s: 'no da nada de comer', p: 'no dan nada de comer', e: '🚫' }],
    ga: [[0, 1], [2, 3]],
    gb: [[0, 2], [1, 3]],
  },
]

// Propiedades inventadas para los símbolos (vínculo y redes): de verdad no las tiene nada
export const PROPS_INVENTADAS: Prop[] = [
  { s: 'tiene manchas azules', p: 'tienen manchas azules' },
  { s: 'brilla en la oscuridad', p: 'brillan en la oscuridad' },
  { s: 'duerme de pie', p: 'duermen de pie' },
  { s: 'canta de noche', p: 'cantan de noche' },
  { s: 'huele a menta', p: 'huelen a menta' },
  { s: 'come piedras', p: 'comen piedras' },
  { s: 'vive en las nubes', p: 'viven en las nubes' },
  { s: 'cambia de color', p: 'cambian de color' },
  { s: 'anda hacia atrás', p: 'andan hacia atrás' },
  { s: 'tiene tres ojos', p: 'tienen tres ojos' },
  { s: 'hace burbujas', p: 'hacen burbujas' },
  { s: 'silba al correr', p: 'silban al correr' },
]

// Imágenes que usa la clave (para cargarlas del banco)
export const CONCEPTOS_JERARQUIA = [...new Set([...MUNDOS.flatMap((m) => m.aps.flatMap((a) => a.objs.map((x) => x.img))), ...REORGANIZAR.flatMap((r) => r.objs.map((x) => x.img))])]
