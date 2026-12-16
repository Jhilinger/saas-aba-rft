-- «Escribir», un solo programa (decidido con el usuario el 2026-12-16). Se hace en la tableta, con
-- sonda final en papel en cada fase. Fases:
--   1–4   trazos (banco 'trazos')
--   5–9   copia: vocales, números, consonantes, sílabas, palabras
--   10–13 dictado: vocales y sílabas, palabras, oraciones, números
-- El dictado se prueba sin enseñarlo (se deriva de leer y copiar); solo lo fallado se enseña
-- copiando y de memoria (imitacion-generada.ts).
-- Se reutiliza el programa «Escribir Copiando», renombrado «Escribir».
-- Se retiran: Trazos y Figuras, los cuatro RFT de escritura al dictado, Continuar el Alfabeto y
-- Sumar y Restar (estos dos salen del currículo). Las copias de los PEI no se tocan.
-- Dominios del bloque 4: 4.1 Lectura (antes Lectoescritura), 4.2 Escritura (nuevo), 4.3 Matemáticas.
-- La grafomotricidad (1.5) se queda sin programas activos, así que el bloque 1 deja de verse.
begin;

-- Dominios
update dominios_curriculo set nombre = 'Lectura' where nivel = 4 and numero = 1;
update dominios_curriculo set numero = 3 where nivel = 4 and numero = 2; -- Matemáticas
insert into dominios_curriculo (nivel, numero, nombre) values (4, 2, 'Escritura');

-- Programa
update programas_base set
  nombre = 'Escribir',
  dominio_id = (select id from dominios_curriculo where nivel = 4 and numero = 2),
  orden = 1,
  objetivo = 'El alumno hace con lápiz y papel los trazos y las figuras, copia en su tipo de letra vocales, números, consonantes, sílabas y palabras, y escribe al dictado, sin haberlo entrenado, vocales, sílabas, palabras, oraciones y números, con el 80 % en la sonda en papel de cada fase.',
  instrucciones_terapeuta = 'La app prepara los conjuntos y lleva el recorrido por fases. Todo se trabaja en la tableta, con el dedo o un lápiz digital, y cada fase termina con una sonda en papel.

Fases 1–4, trazos: rectos, curvos, bucles y muelles, figuras.
Fases 5–9, copiar en su tipo de letra (mayúscula de palo, minúscula escolar o ligada): vocales, números del 0 al 9, consonantes, sílabas, palabras. El tipo de letra se elige al llegar a la fase 5.
En cada fase, primero un sondeo copiando. Lo que no sale bien se enseña de 3 en 3, desde el paso 3 (inicio, flecha y final) hasta copiarlo (paso 4). Si no avanza, se puede bajar un paso de ayuda.

Fases 10–13, al dictado: vocales y sílabas, palabras, oraciones, números. El dictado no se enseña de entrada: se prueba si sale de leer y copiar (de Rose, de Souza y Hanna, 1996). La tableta dice «Escribe…» y el modelo no se ve hasta que acaba. Lo que falla se enseña copiando (paso 4) y de memoria (paso 5: lo ve, se tapa y lo escribe).
Antes del dictado de algo, el alumno debería leerlo: si aún no lo lee, la app lo avisa.
Si aún no escribe a mano, puede componer con fichas como alternativa, pero no cuenta para superar la fase.

Sonda en papel al final de cada fase: con toda la lista, sin ayudas ni refuerzo por la respuesta. Con el 80 %, la fase está superada; lo que falle se vuelve a enseñar en la tableta.',
  materiales = 'Tableta (mejor con lápiz digital). Para las sondas, lápiz y hojas con pauta.',
  contenido_actualizado_at = now()
where id = 'a8d4f2b6-3c5e-4f71-9b2a-6e4c8d1f3b52';

update programas_alumno pa set
  nombre = pb.nombre,
  instrucciones_terapeuta = pb.instrucciones_terapeuta
from programas_base pb
where pb.id = pa.programa_base_id and pb.id = 'a8d4f2b6-3c5e-4f71-9b2a-6e4c8d1f3b52';

-- Retirados
update programas_base set activo = false where id in (
  'f1a7c3e9-2b4d-4e6f-8a1c-5d3b7e9f2a40', -- Trazos y Figuras
  '154f4114-4122-4e6c-b943-ec4da1545f85', -- Escribir Vocales y Sílabas
  '9c0ebe2d-48a4-4bce-8466-393111b122dc', -- Escribir Palabras
  '001832ae-294c-49e9-955f-567d72c22aef', -- Escribir Oraciones
  '6541411c-4c5c-47f5-9ee7-ac2e8d9ce314', -- Escribir Números
  'bdb05431-5616-4f68-b9a6-247b3334bee3', -- Continuar el Alfabeto
  'c328d6aa-4f9e-4d07-9ed1-6fa0b56aeac4'  -- Sumar y Restar
);
delete from requisitos_programa where programa_base_id = 'a8d4f2b6-3c5e-4f71-9b2a-6e4c8d1f3b52'
  or requisito_id in (
    'f1a7c3e9-2b4d-4e6f-8a1c-5d3b7e9f2a40', '154f4114-4122-4e6c-b943-ec4da1545f85',
    '9c0ebe2d-48a4-4bce-8466-393111b122dc', '001832ae-294c-49e9-955f-567d72c22aef',
    '6541411c-4c5c-47f5-9ee7-ac2e8d9ce314', 'bdb05431-5616-4f68-b9a6-247b3334bee3',
    'c328d6aa-4f9e-4d07-9ed1-6fa0b56aeac4');

-- Huecos en el orden de los dominios 4.1 y 4.3 (los códigos son posicionales)
with o as (
  select id, row_number() over (partition by dominio_id order by orden, nombre) n from programas_base
  where activo and clinica_id is null and dominio_id in (select id from dominios_curriculo where nivel = 4 and numero in (1, 3))
)
update programas_base p set orden = o.n from o where p.id = o.id;

-- Banco del dictado
insert into modelos_banco (banco, fase, nombre, orden, activo)
select 'escribir', 'dSilabas', nombre, row_number() over (order by fase desc, orden), true
from modelos_banco where banco = 'escribir' and fase in ('eVocales', 'eSilabas') and alumno_id is null and clinica_id is null;

insert into modelos_banco (banco, fase, nombre, orden, activo)
select 'escribir', 'dPalabras', x.nombre, x.n, true
from unnest(array['mano','pato','mesa','gato','luna','vaso','dedo','cama','pelo','mono','foca','rosa','boca','taza','cuna','vaca','moto','lobo','pelota']) with ordinality as x(nombre, n);

insert into modelos_banco (banco, fase, nombre, orden, activo)
select 'escribir', 'dOraciones', x.nombre, x.n, true
from unnest(array['Mamá come sopa','Papá lee un libro','El niño duerme','El perro corre','La niña bebe agua','Papá lava el coche','El gato salta','Mamá pinta una casa','El bebé llora','La vaca come hierba','El niño nada','La abuela canta','El pájaro vuela','Papá cocina','La niña ríe','El sol brilla','El niño come una manzana','Mamá abre la puerta','La pelota es roja','El abuelo camina','La niña dibuja un sol','El tren pasa','La maestra escribe','El león ruge']) with ordinality as x(nombre, n);

insert into modelos_banco (banco, fase, nombre, orden, activo)
select 'escribir', 'dNumeros', nombre, orden, true
from modelos_banco where banco = 'escribir' and fase = 'digitos' and alumno_id is null and clinica_id is null;

commit;
