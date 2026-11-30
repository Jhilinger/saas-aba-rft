-- Referencias entre programas tras reordenar el nivel 2
begin;
update programas_base set instrucciones_terapeuta = replace(instrucciones_terapeuta, '"Responder a Preguntas ¿Quién?" del dominio 2.4', '"Responder a Preguntas ¿Quién?" del dominio 2.7') where clinica_id is null and instrucciones_terapeuta like '%"Responder a Preguntas ¿Quién?" del dominio 2.4%';
update programas_base set instrucciones_terapeuta = replace(instrucciones_terapeuta, '"Leer Oraciones y Textos" del dominio 2.4', '"Leer Oraciones y Textos" del dominio 2.6') where clinica_id is null and instrucciones_terapeuta like '%"Leer Oraciones y Textos" del dominio 2.4%';
update programas_base set instrucciones_terapeuta = replace(instrucciones_terapeuta, '"Vincular Números, Grafías y Cantidades" del dominio 2.4', '"Números: Nombre, Grafía y Cantidad" del dominio 2.8') where clinica_id is null and instrucciones_terapeuta like '%"Vincular Números, Grafías y Cantidades" del dominio 2.4%';
commit;
