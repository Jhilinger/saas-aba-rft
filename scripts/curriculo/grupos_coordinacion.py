# Genera los grupos relacionales del piloto «Marco de Coordinación» a partir de
# las fichas de los conocidos (fichas.py). Escribe SQL que sustituye los grupos
# relacionales del programa (plantilla) y su secuencia.
#
# Uso: python3 grupos_coordinacion.py salida.sql
#
# Cada grupo: 3 clases (una por conocido), A = el conocido (imagen del banco),
# B y C = figuras sin significado con el color rotado (el de la muestra nunca es
# el de la comparación correcta). Pasos según la estructura del grupo; las
# preguntas de comprobar y de transformación salen de la ficha:
#   comprobar: todas las de la ficha + el nombre
#   transformación sobre B: 2 «sí» + 2 «no»
#   transformación sobre C: otras 2 «sí» + 2 «no» (nunca preguntadas sobre B)
#   reserva: las 2 «sí» restantes (para repetir el test, más adelante)
import json, re, sys, os

aqui = os.path.dirname(os.path.abspath(__file__))
ns = {}
src = open(os.path.join(aqui, 'fichas.py')).read().replace("json.dump(F, open(sys.argv[1],'w'), ensure_ascii=False, indent=1)", '').replace("print(len(F)", "0 and print(len(F)")
exec(src, ns)
FICHAS = {f['concepto']: f for f in ns['F']}

PROGRAMA = 'Entrenamiento en respuesta relacional derivada: coordinación'

GRUPOS = [
    ('Red 1 · manzana, perro, pelota', 'lineal', ['alimentos/manzana', 'animales-de-granja/perro', 'objetos/pelota']),
    ('Red 2 · chocolate, pompas, globo', 'nodo_conocido', ['alimentos/chocolate', 'objetos/pompas-de-jabon', 'objetos/globo']),
    ('Red 3 · fuego, abeja, cuchillo', 'nodo_desconocido', ['peligros/fuego', 'peligros/abeja', 'peligros/cuchillo']),
    ('Red 4 · caras contenta, triste, asustada', 'muchos_a_uno', ['emociones/contento', 'emociones/triste', 'emociones/asustado']),
    ('Red 5 · semáforos y silencio (generalización)', 'lineal', ['senales/semaforo-en-rojo', 'senales/semaforo-en-verde', 'senales/gesto-de-silencio']),
]

# Pasos de cada estructura: (fase, origen, destino, nombre). «comprobar» va siempre primero.
def pasos(estructura):
    comp = ('entrenamiento', 'A', 'A', 'lo que es y lo que hace cada conocido (primero se comprueba si ya lo sabe)')
    tB = ('transformacion_funciones', 'B', 'A', 'las funciones del conocido pasan al primer desconocido')
    if estructura == 'lineal':
        return [comp, ('entrenamiento', 'A', 'B', 'el primer desconocido con el conocido'), ('test_mutuo', 'B', 'A', 'al revés'), tB,
                ('entrenamiento', 'B', 'C', 'el segundo desconocido con el primero'), ('test_mutuo', 'C', 'B', 'al revés'),
                ('test_combinatorio', 'A', 'C', 'el conocido y el segundo desconocido'), ('test_combinatorio', 'C', 'A', 'el segundo desconocido y el conocido'),
                ('transformacion_funciones', 'C', 'A', 'las funciones del conocido pasan al segundo desconocido, a través del primero')]
    if estructura == 'nodo_conocido':
        return [comp, ('entrenamiento', 'A', 'B', 'el primer desconocido con el conocido'), ('test_mutuo', 'B', 'A', 'al revés'), tB,
                ('entrenamiento', 'A', 'C', 'el segundo desconocido con el conocido'), ('test_mutuo', 'C', 'A', 'al revés'),
                ('test_combinatorio', 'B', 'C', 'los dos desconocidos'), ('test_combinatorio', 'C', 'B', 'los dos desconocidos, al revés'),
                ('transformacion_funciones', 'C', 'A', 'las funciones del conocido pasan al segundo desconocido')]
    if estructura == 'nodo_desconocido':
        return [comp, ('entrenamiento', 'B', 'A', 'el conocido con el primer desconocido'), ('test_mutuo', 'A', 'B', 'al revés'), tB,
                ('entrenamiento', 'B', 'C', 'el segundo desconocido con el primero'), ('test_mutuo', 'C', 'B', 'al revés'),
                ('test_combinatorio', 'A', 'C', 'el conocido y el segundo desconocido'), ('test_combinatorio', 'C', 'A', 'el segundo desconocido y el conocido'),
                ('transformacion_funciones', 'C', 'A', 'las funciones del conocido pasan al segundo desconocido, a través del primero')]
    if estructura == 'muchos_a_uno':
        return [comp, ('entrenamiento', 'A', 'B', 'el primer desconocido con el conocido'), ('test_mutuo', 'B', 'A', 'al revés'), tB,
                ('entrenamiento', 'C', 'B', 'el segundo desconocido con el primero'), ('test_mutuo', 'B', 'C', 'al revés'),
                ('test_combinatorio', 'A', 'C', 'el conocido y el segundo desconocido'), ('test_combinatorio', 'C', 'A', 'el segundo desconocido y el conocido'),
                ('transformacion_funciones', 'C', 'A', 'las funciones del conocido pasan al segundo desconocido, a través del primero')]
    raise ValueError(estructura)

# Pregunta con «esto» (el estímulo que se muestra): masculino singular
def con_esto(q):
    q = re.sub(r'\{o\|a\}', 'o', q).replace('{s}', '')
    q = re.sub(r'\{([^{}/]*)/[^{}]*\}', r'\1', q)
    q = q.replace('{X}', 'Esto').replace('{x}', 'esto')
    return q

def indefinido(nombre):
    art, resto = nombre.split(' ', 1)
    return {'el': 'un', 'la': 'una', 'los': 'unos', 'las': 'unas'}[art] + ' ' + resto

CLAVE = '¿Qué es lo mismo que esto?'
q = lambda s: "'" + s.replace("'", "''") + "'"
SI, NO = 'Sí', 'No'

out = []
secuencia = []
orden = 100
for gi, (grupo, estructura, conocidos) in enumerate(GRUPOS, 1):
    pasos_g = pasos(estructura)
    for fase, o, d, nombre in pasos_g:
        secuencia.append({'fase': fase, 'origen': o, 'destino': d, 'grupo': grupo, 'nombre': nombre})
    for ci, concepto in enumerate(conocidos):
        f = FICHAS[concepto]
        otro = FICHAS[conocidos[(ci + 1) % 3]]
        # Comprobar: todo; transformación: solo lo que no se responde mirando el desconocido
        si = [con_esto(x) for x, k in f['si'] if k != 'v']
        no = [con_esto(x) for x in f['no'] if not re.search(ns['VISIBLE'], x, re.I)]
        comprobar = [{'p': f'¿Es esto {indefinido(f["nombre"])}?', 'r': SI}, {'p': f'¿Es esto {indefinido(otro["nombre"])}?', 'r': NO}] \
            + [{'p': con_esto(x), 'r': SI} for x, _ in f['si']] + [{'p': con_esto(x), 'r': NO} for x in f['no']]
        tf_b = [{'p': si[0], 'r': SI}, {'p': no[0], 'r': NO}, {'p': si[1], 'r': SI}, {'p': no[1], 'r': NO}]
        tf_c = [{'p': si[2], 'r': SI}, {'p': no[2], 'r': NO}, {'p': si[3], 'r': SI}, {'p': no[3], 'r': NO}]
        variantes = {'entrenamiento:A→A': comprobar, 'transformacion_funciones:B→A': tf_b, 'transformacion_funciones:C→A': tf_c}
        opciones = {k: [SI, NO] for k in variantes}
        opciones['variantes'] = variantes
        opciones['muestra_visible'] = True
        consignas = {k: v[0]['p'] for k, v in variantes.items()}
        respuestas = {k: v[0]['r'] for k, v in variantes.items()}
        for fase, o, d, _ in pasos_g:
            k = f'{fase}:{o}→{d}'
            if k not in consignas:
                consignas[k] = CLAVE
        orden += 1
        # Colores: B y C de cada clase distintos, rotando entre clases
        colores = [(0, 4), (4, 7), (7, 0)][ci]
        fig = lambda pos, c: json.dumps({'fig': 'abstracta', 's': f'rft-coord-{gi}-{ci + 1}{pos.lower()}', 'v': (ci + (pos == 'C')) % 3, 'c': c})
        out.append(f"""with c as (insert into clases_rft_base (programa_base_id, grupo, nombre, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select id, {q(grupo)}, {q('Clase ' + str(ci + 1))}, {orden}, {q(json.dumps(consignas, ensure_ascii=False))}::jsonb, {q(json.dumps(respuestas, ensure_ascii=False))}::jsonb, {q(json.dumps(opciones, ensure_ascii=False))}::jsonb from _p returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, nombre, posicion, concepto_imagen, pantalla)
select id, 'A{orden}', {q(f['nombre'][0].upper() + f['nombre'][1:])}, 'A', {q(concepto)}, null from c
union all select id, 'B{orden}', {q(f'Figura {gi}.{ci + 1}B')}, 'B', null, {q(fig('B', colores[0]))}::jsonb from c
union all select id, 'C{orden}', {q(f'Figura {gi}.{ci + 1}C')}, 'C', null, {q(fig('C', colores[1]))}::jsonb from c;""")

sql = f"""-- Generado por scripts/curriculo/grupos_coordinacion.py: grupos relacionales del piloto
begin;
create temporary table _p on commit drop as select id from programas_base where nombre = {q(PROGRAMA)} and clinica_id is null;
-- Fuera los grupos relacionales anteriores (los de abstracción se quedan)
delete from estimulos_rft_base where clase_base_id in (select id from clases_rft_base where programa_base_id in (select id from _p) and grupo not like 'Abstracción%');
delete from clases_rft_base where programa_base_id in (select id from _p) and grupo not like 'Abstracción%';
-- Secuencia: los pasos del paso 0 se conservan y se añaden los de cada grupo
update programas_base set secuencia_rft = (
  select coalesce(jsonb_agg(x), '[]'::jsonb) from jsonb_array_elements(secuencia_rft) x where coalesce(x->>'grupo', '') like 'Abstracción%'
) || {q(json.dumps(secuencia, ensure_ascii=False))}::jsonb, solo_texto = true
where id in (select id from _p);
{chr(10).join(out)}
commit;
"""
open(sys.argv[1], 'w').write(sql)
print(len(GRUPOS), 'grupos,', len(out), 'clases,', len(secuencia), 'pasos')
