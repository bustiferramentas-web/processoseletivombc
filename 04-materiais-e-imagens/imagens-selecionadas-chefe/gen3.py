import re,os
src=open("gen2.py",encoding="utf-8").read()
CSS=re.search(r'CSS="""(.*?)"""',src,re.S).group(1)
CSS+="""
.c{right:480px;top:96px}
h1{font-size:58px;margin:8px 0 10px}
.lead{font-size:20px;max-width:none}
.row{margin-top:20px;gap:12px}
.stat{padding:14px 16px}.stat small{font-size:12px}.stat b{font-size:20px;line-height:1.15}
.photo{width:300px;height:345px;top:100px}
.g3{position:absolute;left:80px;right:80px;top:470px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;z-index:1}
.card{padding:22px 26px}.top{top:26px;align-items:center}.top img{height:40px;margin-right:12px;vertical-align:middle}.top .b{display:flex;align-items:center}.card h3{font-size:13px;margin-bottom:10px}
li{font-size:18.5px;line-height:1.4;padding-left:20px}ul{gap:7px}
.wm{font-size:520px}
"""
def ul(l): return "<ul>"+"".join(f"<li>{x}</li>" for x in l)+"</ul>"
def build(fn,wm,tag,name,lead,stats,cards):
    st="".join(f"<div class='stat{' hl' if h else ''}'><small>{a}</small><b>{b}</b></div>" for a,b,h in stats)
    cs="".join(f"<div class='card{' w' if w else ''}'><h3>{t}</h3>{ul(l)}</div>" for t,l,w in cards)
    ph=f"<img src='foto-{fn[:-5]}.webp' style='--op:{'62% 20%' if fn.startswith('luana') else '50% 25%'}'>"
    open(fn,"w",encoding="utf-8").write(f"""<html><head><meta charset=utf-8><style>{CSS}</style></head><body>
<div class=top><div class=b><img src='logo.png'>MBC · <strong>Produto &amp; CS</strong></div><div>Seleção de estágio · Dez/2026</div></div><div class=wm>{wm}</div>
<div class='photo has'>{ph}</div>
<div class=c><div class=eyebrow>{tag}</div><h1>{name}</h1><p class=lead>{lead}</p><div class=row>{st}</div></div>
<div class=g3>{cs}</div><div class=bar></div></body></html>""")
build("camila.html","C","Candidata selecionada · Entrevista 09/12","Camila Alvarenga Enseñat",
 "Quer unir experiência do usuário e automação de processos. Alinhada com a carga de 6h por dia, 100% remoto.",
 [("Formação","6º período, Sistemas de Informação",0),("Cidade","Volta Redonda, RJ",0),("Início","Imediato",0),("Pretensão","R$ 1.500 a 1.800",1)],
 [("Destaques",["Aprende do zero rápido: pegou UX e Figma em pouco tempo e foi além","Iniciativa: melhorou a tela inicial do app Torv após teste de usabilidade","Prefere tentar sozinha e pede apoio mostrando o que já testou","Enviou o vídeo antes da entrevista"],0),
  ("Formação e projetos",["Front-end (HTML, CSS, JavaScript) desde o 1º período","UX/UI: pesquisa com usuários, mapa de empatia e Figma; cursos extras em conclusão","Torv (app fitness), Greenways (site), CodeGuide (n8n), dashboard Power BI, Fresco (em andamento)"],0),
  ("Alinhamento e atenção",["Alinhada com 6h por dia, remoto, e disponível agora","Busca vaga 100% remota por morar no interior; rotina livre de manhã e tarde","Atenção: primeira experiência profissional e n8n ainda básico","Pretensão flexível, aberta a benefícios (a vaga só tem a bolsa)"],1)])
build("luana.html","L","Candidata selecionada · Entrevista 03/12","Luana Dias Caser",
 "Estagia em tecnologia na Assembleia Legislativa do ES e já entrega projetos próprios. Alinhada com 6h por dia, remoto.",
 [("Formação","Ciência da Computação",0),("Cidade","Guarapari, ES",0),("Início","Janeiro/2027",0),("Pretensão","R$ 1.570",1)],
 [("Destaques",["Estágio desde jan/2026: RH e hoje Diretoria de Inovação e Tecnologia","Propôs fluxogramas que cortaram etapas de processos de 3-4 para 1-2","Tenta sozinha e pede ajuda quando precisa; usa IA com critério e cuida de dados sensíveis","Perfil esponja: se oferece para aprender em qualquer área"],0),
  ("Projetos próprios",["Site de imobiliária com painel admin, permuta e termos","Chatbot que direciona o interessado ao corretor","Sites e landing pages para lojas e confeitaria","Integrações via API"],0),
  ("Alinhamento e atenção",["Alinhada com 6h por dia, remoto; contrato atual termina em 31/12","Motivo da troca: ~4h por dia de transporte (50 km até Vitória), que atrapalha os estudos","Atenção: sem experiência em operações e automação só em chatbots"],1)])
