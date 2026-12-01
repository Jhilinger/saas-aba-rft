import json,html,re
F=json.load(open('fichas.json'))
TIT={'objetos':'Objetos, comida y animales conocidos','apetitivas':'Cosas que le gustan (apetitivas)','evitacion':'Peligros (evitación)','emociones':'Emociones','senales':'Señales (discriminativas)'}
def con(q,nombre):
    fem=nombre.split()[0] in ('la','las')
    pl=nombre.split()[0] in ('los','las')
    q=re.sub(r'\{o\|a\}', 'a' if fem else 'o', q)
    q=q.replace('{s}','s' if pl else '')
    def num(m):
        ops=m.group(1).split('/')
        if len(ops)==2: return ops[1] if pl else ops[0]
        return ops[(1 if fem else 0)+(2 if pl else 0)]
    q=re.sub(r'\{([^{}]*/[^{}]*)\}', num, q)
    q=q.replace('{x}', nombre)
    q=q.replace(' a el ',' al ').replace(' de el ',' del ').replace(' con el ',' con el ')
    return q
secs=''
n=0
for t,tt in TIT.items():
    items=''
    for f in [f for f in F if f['tipo']==t]:
        n+=1
        si=''.join(f'<li><span class="tag {k}">{"característica" if k=="c" else "función"}</span>{html.escape(con(q,f["nombre"]))}</li>' for q,k in f['si'])
        no=''.join(f'<li>{html.escape(con(q,f["nombre"]))}</li>' for q in f['no'])
        contra=f'<p class="contra">Contrario: {html.escape(f["contrario"].split("/")[1].replace("-"," "))}</p>' if f.get('contrario') else ''
        items+=f'''<article class="ficha" id="f{n}"><header><span class="num">{n}</span><h3>{html.escape(f["nombre"][0].upper()+f["nombre"][1:])}</h3></header>
<div class="cols"><div><p class="lbl si">Sí ({len(f["si"])})</p><ol>{si}</ol></div><div><p class="lbl no">No ({len(f["no"])})</p><ol>{no}</ol></div></div>{contra}</article>'''
    secs+=f'<section><h2>{tt}</h2><div class="grid">{items}</div></section>'
page=f'''<title>Fichas de los conocidos</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Fraunces:opsz,wght@9..144,600&display=swap">
<style>
/* Layout: fichas en rejilla por tipo de función, como tarjetas de material de aula */
:root{{--bg:#f6f8f7;--panel:#ffffff;--ink:#17302f;--muted:#5d706e;--line:#dbe4e2;--accent:#0f4c5c;--si:#2f7d5b;--no:#b5533e;--c:#e8f1ef;--f:#fdf0e7;
--display:"Fraunces",Georgia,serif;--body:"Atkinson Hyperlegible",system-ui,sans-serif}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{--bg:#111a19;--panel:#182423;--ink:#e3eeec;--muted:#9fb3b0;--line:#2b3b39;--accent:#7cc3cf;--si:#7fd1a8;--no:#f0a38d;--c:#1f3532;--f:#3a2a20;color-scheme:dark}}}}
:root[data-theme="dark"]{{--bg:#111a19;--panel:#182423;--ink:#e3eeec;--muted:#9fb3b0;--line:#2b3b39;--accent:#7cc3cf;--si:#7fd1a8;--no:#f0a38d;--c:#1f3532;--f:#3a2a20;color-scheme:dark}}
body{{background:var(--bg);color:var(--ink);font-family:var(--body);font-size:15px;line-height:1.45;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));padding-block:28px 48px}}
main{{max-width:1180px;margin:0 auto;display:flex;flex-direction:column;gap:28px}}
h1{{font-family:var(--display);font-size:2rem;margin:0;text-wrap:balance}}
.intro{{max-width:68ch;color:var(--muted);display:flex;flex-direction:column;gap:8px}} .intro p{{margin:0}}
.reparto{{display:flex;flex-wrap:wrap;gap:8px}} .reparto span{{background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:3px 10px;font-size:.85rem;color:var(--ink)}}
h2{{font-family:var(--display);font-size:1.3rem;margin:0 0 12px;color:var(--accent)}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:14px}}
.ficha{{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:10px;min-width:0}}
.ficha header{{display:flex;align-items:baseline;gap:10px}} .num{{font-variant-numeric:tabular-nums;color:var(--muted);font-size:.85rem}}
h3{{margin:0;font-size:1.08rem}}
.cols{{display:grid;grid-template-columns:1.6fr 1fr;gap:12px}} @media (max-width:520px){{.cols{{grid-template-columns:1fr}}}}
.lbl{{margin:0 0 4px;font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;font-weight:700}} .lbl.si{{color:var(--si)}} .lbl.no{{color:var(--no)}}
ol{{margin:0;padding-left:1.2em;display:flex;flex-direction:column;gap:3px;font-size:.9rem}}
.tag{{display:inline-block;font-size:.66rem;border-radius:4px;padding:0 5px;margin-right:6px;color:var(--ink);vertical-align:1px}} .tag.c{{background:var(--c)}} .tag.f{{background:var(--f)}}
.contra{{margin:0;font-size:.85rem;color:var(--muted)}}
</style>
<main>
<div class="intro"><h1>Fichas de los conocidos</h1>
<p>Borrador para revisar: {n} estímulos conocidos para el piloto de Coordinación, agrupados por el tipo de función (los antiguos programas del 2.5).</p>
<p>Las preguntas se muestran con el conocido. En los tests se dicen con el desconocido y la app ajusta el género: «¿Es roja la manzana?» → «¿Es rojo el FEM?».</p>
<p>Uso de cada ficha:</p>
<div class="reparto"><span>Comprobar lo que sabe del conocido: todas</span><span>Test sobre B: 2 «sí» + 2 «no»</span><span>Test sobre C: otras 2 «sí» (nunca preguntadas sobre B)</span><span>Reserva para repetir: 2 «sí»</span></div>
<p>Dime por número qué quitar, cambiar o añadir.</p></div>
{secs}
</main>'''
open('fichas.html','w').write(page)
print(n)
