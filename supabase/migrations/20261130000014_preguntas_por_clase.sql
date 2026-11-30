-- Preguntas por clase del 2.7 (revisadas por el usuario): con el objeto
-- (entrenamiento B → C), sin él (test A → C) y al revés (test C → A) en los
-- programas en que se deriva; se recupera la prueba inversa en cinco de ellos
-- (solo sobra en «Características») y el caballo pasa a «Al trote».
begin;
update estimulos_rft_base e set nombre = '"Al trote"' from clases_rft_base k join programas_base p on p.id = k.programa_base_id
where e.clase_base_id = k.id and p.clinica_id is null and p.nombre = 'Responder a Preguntas ¿Cómo?' and e.posicion = 'C' and trim(e.nombre) = '"Montando a caballo"';
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿De qué color es?", "test_combinatorio:A→C": "¿De qué color es el plátano?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Plátano"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿De qué color es?", "test_combinatorio:A→C": "¿De qué color es la fresa?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Fresa"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿De qué color es?", "test_combinatorio:A→C": "¿De qué color es la lechuga?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Lechuga"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿De qué color es?", "test_combinatorio:A→C": "¿De qué color es la nieve?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Nieve"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿De qué color es?", "test_combinatorio:A→C": "¿De qué color es el chocolate?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Chocolate"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿De qué color es?", "test_combinatorio:A→C": "¿De qué color es el mar?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Mar"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Cómo es?", "test_combinatorio:A→C": "¿Cómo es la pelota?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Pelota"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Cómo está?", "test_combinatorio:A→C": "¿Cómo está el helado?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Helado"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Cómo está?", "test_combinatorio:A→C": "¿Cómo está el fuego?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Fuego"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Cómo es?", "test_combinatorio:A→C": "¿Cómo es el peluche?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Peluche"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace si lo tocas?", "test_combinatorio:A→C": "¿Qué hace el cactus si lo tocas?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Cactus"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿A qué sabe?", "test_combinatorio:A→C": "¿A qué sabe el limón?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Limón"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Cómo es?", "test_combinatorio:A→C": "¿Cómo es el elefante?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Elefante"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Cómo es?", "test_combinatorio:A→C": "¿Cómo es la serpiente?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Serpiente"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿A qué sabe?", "test_combinatorio:A→C": "¿A qué sabe la miel?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Miel"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Cómo es?", "test_combinatorio:A→C": "¿Cómo es la tortuga?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Tortuga"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Cómo es?", "test_combinatorio:A→C": "¿Cómo es el cohete?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Cohete"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Cómo es?", "test_combinatorio:A→C": "¿Cómo es el globo?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Globo"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Características$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirven?", "test_combinatorio:A→C": "¿Para qué sirven las tijeras?", "test_combinatorio:C→A": "¿Con qué cortamos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Tijeras"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve el vaso?", "test_combinatorio:C→A": "¿Con qué bebemos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Vaso"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve la cama?", "test_combinatorio:C→A": "¿Dónde dormimos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Cama"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve el lápiz?", "test_combinatorio:C→A": "¿Con qué escribimos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Lápiz"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve el peine?", "test_combinatorio:C→A": "¿Con qué nos peinamos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Peine"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve la escoba?", "test_combinatorio:C→A": "¿Con qué barremos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Escoba"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve la cuchara?", "test_combinatorio:C→A": "¿Con qué comemos la sopa?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Cuchara"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve el jabón?", "test_combinatorio:C→A": "¿Con qué nos lavamos las manos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Jabón"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve el paraguas?", "test_combinatorio:C→A": "¿Qué usamos para no mojarnos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Paraguas"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve la llave?", "test_combinatorio:C→A": "¿Con qué abrimos la puerta?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Llave"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve la toalla?", "test_combinatorio:C→A": "¿Con qué nos secamos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Toalla"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve el cepillo de dientes?", "test_combinatorio:C→A": "¿Con qué nos lavamos los dientes?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Cepillo de dientes"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve el teléfono?", "test_combinatorio:C→A": "¿Con qué llamamos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Teléfono"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve la silla?", "test_combinatorio:C→A": "¿Dónde nos sentamos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Silla"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve el abrigo?", "test_combinatorio:C→A": "¿Qué nos ponemos para no tener frío?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Abrigo"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve la pelota?", "test_combinatorio:C→A": "¿Con qué jugamos al fútbol?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Pelota"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirven?", "test_combinatorio:A→C": "¿Para qué sirven las gafas?", "test_combinatorio:C→A": "¿Qué nos ponemos para ver mejor?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Gafas"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve el grifo?", "test_combinatorio:C→A": "¿De dónde sacamos el agua?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Grifo"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve la bicicleta?", "test_combinatorio:C→A": "¿En qué montamos pedaleando?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Bicicleta"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve el reloj?", "test_combinatorio:C→A": "¿Qué miramos para saber la hora?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Reloj"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve la linterna?", "test_combinatorio:C→A": "¿Con qué alumbramos en la oscuridad?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Linterna"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve el libro?", "test_combinatorio:C→A": "¿Qué leemos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Libro"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve el frigorífico?", "test_combinatorio:C→A": "¿Dónde guardamos la comida fría?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Frigorífico"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Para qué sirve?", "test_combinatorio:A→C": "¿Para qué sirve el martillo?", "test_combinatorio:C→A": "¿Con qué clavamos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Martillo"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas sobre Funciones de los Objetos$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el bombero?", "test_combinatorio:C→A": "¿Quién apaga el fuego?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Bombero"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el médico?", "test_combinatorio:C→A": "¿Quién cura a los enfermos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Médico"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el panadero?", "test_combinatorio:C→A": "¿Quién hace el pan?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Panadero"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el policía?", "test_combinatorio:C→A": "¿Quién detiene a los ladrones?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Policía"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace la maestra?", "test_combinatorio:C→A": "¿Quién enseña a los niños?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Maestra"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el peluquero?", "test_combinatorio:C→A": "¿Quién corta el pelo?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Peluquero"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el cartero?", "test_combinatorio:C→A": "¿Quién reparte las cartas?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Cartero"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el cocinero?", "test_combinatorio:C→A": "¿Quién cocina la comida?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Cocinero"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el agricultor?", "test_combinatorio:C→A": "¿Quién cultiva la tierra?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Agricultor"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el dentista?", "test_combinatorio:C→A": "¿Quién cuida los dientes?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Dentista"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el pintor?", "test_combinatorio:C→A": "¿Quién pinta las paredes?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Pintor"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el conductor de autobús?", "test_combinatorio:C→A": "¿Quién conduce el autobús?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Conductor de autobús"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el veterinario?", "test_combinatorio:C→A": "¿Quién cura a los animales?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Veterinario"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el albañil?", "test_combinatorio:C→A": "¿Quién construye casas?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Albañil"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el piloto?", "test_combinatorio:C→A": "¿Quién pilota el avión?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Piloto"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el carpintero?", "test_combinatorio:C→A": "¿Quién hace muebles de madera?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Carpintero"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace la enfermera?", "test_combinatorio:C→A": "¿Quién pone las vacunas?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Enfermera"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el fontanero?", "test_combinatorio:C→A": "¿Quién arregla los grifos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Fontanero"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el mecánico?", "test_combinatorio:C→A": "¿Quién arregla los coches?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Mecánico"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el jardinero?", "test_combinatorio:C→A": "¿Quién cuida las plantas?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Jardinero"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el pescador?", "test_combinatorio:C→A": "¿Quién pesca peces?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Pescador"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el astronauta?", "test_combinatorio:C→A": "¿Quién viaja al espacio?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Astronauta"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el socorrista?", "test_combinatorio:C→A": "¿Quién vigila la playa?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Socorrista"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hace?", "test_combinatorio:A→C": "¿Qué hace el músico?", "test_combinatorio:C→A": "¿Quién toca música?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Músico"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Quién?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en la cocina?", "test_combinatorio:C→A": "¿Dónde cocinamos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Cocina"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en el baño?", "test_combinatorio:C→A": "¿Dónde nos duchamos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Baño"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en el dormitorio?", "test_combinatorio:C→A": "¿Dónde dormimos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Dormitorio"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en el parque?", "test_combinatorio:C→A": "¿Dónde jugamos en los columpios?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Parque"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en el colegio?", "test_combinatorio:C→A": "¿Dónde aprendemos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Colegio"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en el supermercado?", "test_combinatorio:C→A": "¿Dónde compramos la comida?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Supermercado"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en la piscina?", "test_combinatorio:C→A": "¿Dónde nadamos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Piscina"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en el hospital?", "test_combinatorio:C→A": "¿Dónde nos curan?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Hospital"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en la biblioteca?", "test_combinatorio:C→A": "¿Dónde cogemos libros?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Biblioteca"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en la playa?", "test_combinatorio:C→A": "¿Dónde hacemos castillos de arena?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Playa"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en la peluquería?", "test_combinatorio:C→A": "¿Dónde nos cortan el pelo?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Peluquería"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en el restaurante?", "test_combinatorio:C→A": "¿Dónde comemos fuera de casa?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Restaurante"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en el cine?", "test_combinatorio:C→A": "¿Dónde vemos películas?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Cine"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en el zoo?", "test_combinatorio:C→A": "¿Dónde vemos animales salvajes?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Zoo"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en la estación de tren?", "test_combinatorio:C→A": "¿Dónde cogemos el tren?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Estación de tren"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en la panadería?", "test_combinatorio:C→A": "¿Dónde compramos el pan?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Panadería"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en la granja?", "test_combinatorio:C→A": "¿Dónde vemos vacas y gallinas?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Granja"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en el aeropuerto?", "test_combinatorio:C→A": "¿Dónde cogemos el avión?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Aeropuerto"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en la farmacia?", "test_combinatorio:C→A": "¿Dónde compramos las medicinas?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Farmacia"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en el polideportivo?", "test_combinatorio:C→A": "¿Dónde hacemos deporte?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Polideportivo"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos aquí?", "test_combinatorio:A→C": "¿Qué hacemos en la gasolinera?", "test_combinatorio:C→A": "¿Dónde echamos gasolina?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Gasolinera"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Dónde?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos en este tiempo?", "test_combinatorio:A→C": "¿Qué hacemos en verano?", "test_combinatorio:C→A": "¿Cuándo vamos a la playa?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Verano"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cuándo?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué pasa en este tiempo?", "test_combinatorio:A→C": "¿Qué pasa en otoño?", "test_combinatorio:C→A": "¿Cuándo se caen las hojas?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Otoño"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cuándo?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos en este tiempo?", "test_combinatorio:A→C": "¿Qué hacemos en invierno?", "test_combinatorio:C→A": "¿Cuándo nos ponemos el abrigo?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Invierno"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cuándo?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué pasa en este tiempo?", "test_combinatorio:A→C": "¿Qué pasa en primavera?", "test_combinatorio:C→A": "¿Cuándo salen las flores?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Primavera"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cuándo?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos ahora?", "test_combinatorio:A→C": "¿Qué hacemos por la noche?", "test_combinatorio:C→A": "¿Cuándo dormimos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Por la noche"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cuándo?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos ahora?", "test_combinatorio:A→C": "¿Qué hacemos por la mañana?", "test_combinatorio:C→A": "¿Cuándo desayunamos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Por la mañana"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cuándo?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué haces ese día?", "test_combinatorio:A→C": "¿Qué haces en tu cumpleaños?", "test_combinatorio:C→A": "¿Cuándo soplas las velas?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"En mi cumpleaños"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cuándo?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos ahora?", "test_combinatorio:A→C": "¿Qué hacemos cuando llueve?", "test_combinatorio:C→A": "¿Cuándo abrimos el paraguas?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Cuando llueve"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cuándo?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Qué hacemos ese día?", "test_combinatorio:A→C": "¿Qué hacemos en Navidad?", "test_combinatorio:C→A": "¿Cuándo abrimos los regalos?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"En Navidad"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cuándo?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Por dónde va?", "test_combinatorio:A→C": "¿Por dónde va el coche?", "test_combinatorio:C→A": "¿Qué va por la carretera?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Coche"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cómo?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Por dónde va?", "test_combinatorio:A→C": "¿Por dónde va el avión?", "test_combinatorio:C→A": "¿Qué va por el aire?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Avión"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cómo?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Por dónde va?", "test_combinatorio:A→C": "¿Por dónde va el barco?", "test_combinatorio:C→A": "¿Qué va por el mar?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Barco"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cómo?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Por dónde va?", "test_combinatorio:A→C": "¿Por dónde va el tren?", "test_combinatorio:C→A": "¿Qué va por las vías?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Tren"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cómo?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Cómo se va?", "test_combinatorio:A→C": "¿Cómo se va en bicicleta?", "test_combinatorio:C→A": "¿En qué vamos pedaleando?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Bicicleta"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cómo?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Cómo va?", "test_combinatorio:A→C": "¿Cómo va el caballo?", "test_combinatorio:C→A": "¿Qué animal va al trote?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Caballo"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cómo?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Por dónde va?", "test_combinatorio:A→C": "¿Por dónde va el submarino?", "test_combinatorio:C→A": "¿Qué va por debajo del agua?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Submarino"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cómo?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Cómo va?", "test_combinatorio:A→C": "¿Cómo va el globo?", "test_combinatorio:C→A": "¿Qué va flotando en el aire?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Globo"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cómo?$t$;
update clases_rft_base k set consignas = '{"entrenamiento:B→C": "¿Cómo se va?", "test_combinatorio:A→C": "¿Cómo se va en patinete?", "test_combinatorio:C→A": "¿En qué vamos empujando con el pie?"}'::jsonb
from programas_base p, estimulos_rft_base e
where p.id = k.programa_base_id and e.clase_base_id = k.id and e.posicion = 'A' and trim(e.nombre) = $t$"Patinete"$t$ and p.clinica_id is null and p.nombre = $t$Responder a Preguntas ¿Cómo?$t$;

update programas_base set
  secuencia_rft = secuencia_rft || '[{"fase": "test_combinatorio", "origen": "C", "destino": "A"}]'::jsonb,
  instrucciones_terapeuta = replace(replace(instrucciones_terapeuta,
    '2. Sin prueba inversa: una misma característica corresponde a muchos objetos, así que la pregunta al revés («¿Qué es amarillo?») no se deriva de esta red.',
    '2. Al revés (C → A): pregunte por la persona, el objeto, el sitio o el momento («¿Quién apaga el fuego?», «¿Con qué cortamos?», «¿Dónde cocinamos?»). Dentro de cada grupo cada respuesta corresponde a una sola clase, así que también se deriva: es la pregunta que da nombre al programa.'),
    ' (la pregunta)', ' y C → A (al revés)')
where clinica_id is null and activo and nombre in ($t$Responder a Preguntas sobre Funciones de los Objetos$t$, $t$Responder a Preguntas ¿Quién?$t$, $t$Responder a Preguntas ¿Dónde?$t$, $t$Responder a Preguntas ¿Cuándo?$t$, $t$Responder a Preguntas ¿Cómo?$t$) and not secuencia_rft @> '[{"fase": "test_combinatorio", "origen": "C", "destino": "A"}]'::jsonb;
commit;
