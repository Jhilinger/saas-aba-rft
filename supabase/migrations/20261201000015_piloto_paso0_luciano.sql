-- Piloto «Marco de Coordinación»: paso 0 según Luciano et al. (2009, 6.1.1).
-- Set 1 (objetos): se entrena y se prueba sin refuerzo con el mismo set; sets 2
-- y 3 (imágenes): solo test sin refuerzo. La clave queda abstraída cuando un set
-- no entrenado supera el test a la primera. Una sola clave en todo el programa:
-- «¿Qué es lo mismo que esto?».
begin;
create temporary table _p on commit drop as
select id from programas_base where nombre = 'Marco de Coordinación (piloto)' and clinica_id is null;
create temporary table _pa on commit drop as
select id from programas_alumno where programa_base_id in (select id from _p);

create temporary table _g(viejo text, nuevo text) on commit drop;
insert into _g values ('Abstracción 1: igualar objetos','Abstracción 1: objetos'),('Abstracción 2: igualar imágenes','Abstracción 2: imágenes'),('Abstracción 3: imágenes nuevas','Abstracción 3: imágenes nuevas');
update clases_rft_base k set grupo = g.nuevo from _g g where k.grupo = g.viejo and k.programa_base_id in (select id from _p);
update clases_rft k set grupo = g.nuevo from _g g where k.grupo = g.viejo and k.programa_alumno_id in (select id from _pa);

create temporary table _c on commit drop as select
 $j${"pasos":{"entrenamiento:A→A":"¿Qué es lo mismo que esto?","generalizacion:A→A":"¿Qué es lo mismo que esto?","entrenamiento:A→B":"¿Qué es lo mismo que esto?","test_mutuo:B→A":"¿Qué es lo mismo que esto?","entrenamiento:B→C":"¿Qué es lo mismo que esto?","test_combinatorio:A→C":"¿Qué es lo mismo que esto?","test_combinatorio:C→A":"¿Qué es lo mismo que esto?"},"alternativas":{}}$j$::jsonb consignas,
 $j$[
  {"fase":"entrenamiento","origen":"A","destino":"A","grupo":"Abstracción 1: objetos","nombre":"enseñar «lo mismo» con objetos"},
  {"fase":"generalizacion","origen":"A","destino":"A","grupo":"Abstracción 1: objetos","nombre":"con los mismos objetos"},
  {"fase":"generalizacion","origen":"A","destino":"A","grupo":"Abstracción 2: imágenes","nombre":"con un set nuevo, sin entrenarlo"},
  {"fase":"generalizacion","origen":"A","destino":"A","grupo":"Abstracción 3: imágenes nuevas","nombre":"con otro set nuevo (solo si el anterior hubo que enseñarlo)"},
  {"fase":"entrenamiento","origen":"A","destino":"B","nombre":"el desconocido con el conocido"},
  {"fase":"test_mutuo","origen":"B","destino":"A","nombre":"al revés"},
  {"fase":"entrenamiento","origen":"B","destino":"C","nombre":"otro desconocido"},
  {"fase":"test_combinatorio","origen":"A","destino":"C","nombre":"el conocido y el segundo desconocido"},
  {"fase":"test_combinatorio","origen":"C","destino":"A","nombre":"el segundo desconocido y el conocido"}
 ]$j$::jsonb secuencia,
 $t$PILOTO del programa por marco: un solo programa con todo el recorrido de la coordinación. La clave es la misma en todo el programa: «¿Qué es lo mismo que esto?» (Luciano et al., 2009).

Paso 0 - Abstraer la clave (Luciano et al., 2009, 6.1.1):
1. Abstracción 1: objetos (con material). Enseñe a igualar objetos idénticos («¿Qué es lo mismo que esto?») hasta el criterio y después pase un bloque sin refuerzo con los mismos objetos.
2. Abstracción 2: imágenes (en la tableta). Solo test: un bloque sin ayudas ni refuerzo con un set que no se ha entrenado. Si lo supera, la clave está abstraída y se abren los grupos.
3. Abstracción 3: imágenes nuevas. Solo si el set 2 hubo que enseñarlo (no lo superó a la primera): test con otro set nuevo.
Los grupos están cerrados hasta que un set no entrenado supere el test a la primera: sin la clave abstraída no se puede aplicar a estímulos arbitrarios.

Grupos: cada grupo relaciona un estímulo conocido con desconocidos. Siga la hoja de ruta del grupo: la app dice qué toca y abre cada test cuando está dominado el entrenamiento anterior.

(El grupo 1 es provisional.)$t$::text ins;

update programas_base set consignas = (select consignas from _c), secuencia_rft = (select secuencia from _c), instrucciones_terapeuta = (select ins from _c),
  objetivo = $t$Primero abstrae la clave de coordinación («¿Qué es lo mismo que esto?» con objetos e imágenes, superando el test con un set no entrenado); después relaciona estímulos desconocidos con uno conocido, deriva las relaciones al revés y combinando, y transforma funciones, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$
where id in (select id from _p);
update programas_alumno set consignas = (select consignas from _c), secuencia_rft = (select secuencia from _c), instrucciones_terapeuta = (select ins from _c)
where id in (select id from _pa);
commit;
