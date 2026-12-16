-- «Comprensión: Responder a Preguntas» pasa al bloque 3 (Operantes Relacionales) como 3.12
-- «Comprensión Relacional» (decidido con el usuario el 2026-12-16): responder a preguntas es
-- intraverbal derivado; la pregunta es la clave contextual del marco. El programa que reúna sus
-- programas se llamará «Comprensión Relacional (Intraverbal Derivado)».
begin;
update dominios_curriculo set nivel = 3, numero = 12, nombre = 'Comprensión Relacional' where id = '4215c936-f1f4-4c79-963e-7cdcba40b512';
delete from traducciones where tabla = 'dominios_curriculo' and fila_id = '4215c936-f1f4-4c79-963e-7cdcba40b512';
update programas_base set area = '3.12 · Comprensión Relacional' where dominio_id = '4215c936-f1f4-4c79-963e-7cdcba40b512';
commit;
