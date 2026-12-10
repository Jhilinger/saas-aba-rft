-- Nombre definitivo del programa principal de 2.3 (usuario, 2026-12-10): «Derivar
-- Relaciones de Coordinación» (vínculo mutuo, combinatorio y transformación de funciones).
-- Servirá de modelo para el programa único de cada marco del nivel 3.
update programas_base set nombre = 'Derivar Relaciones de Coordinación' where id = '19cb1815-6ea0-4b83-b233-0cacc266e2f3';
update programas_alumno set nombre = 'Derivar Relaciones de Coordinación'
where programa_base_id = '19cb1815-6ea0-4b83-b233-0cacc266e2f3' and nombre in ('Redes Relacionales de Coordinación', 'Entrenamiento en respuesta relacional derivada: coordinación');
