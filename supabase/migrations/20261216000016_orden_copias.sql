-- Las copias de los PEI guardan el orden global del programa (nivel·100000 + dominio·1000 +
-- posición, crearCodificador.ordenGlobal), del que salen su código y su sitio en el PEI. Tras
-- mover dominios y programas (000013–000015), se recalcula desde la plantilla.
update programas_alumno pa set orden = d.nivel * 100000 + d.numero * 1000 + pb.orden
from programas_base pb join dominios_curriculo d on d.id = pb.dominio_id
where pb.id = pa.programa_base_id and pb.clinica_id is null and pb.orden is not null
  and pa.orden is distinct from d.nivel * 100000 + d.numero * 1000 + pb.orden;
