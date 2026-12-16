// pagina.ts — verde escuro, vidro, neon lima, rótulo nutricional-herói,
// montar o prato com sliders e quiz de mitos.
export function paginaHtml(): string {
  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 149 — Nutrição Essencial</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:Verdana,Geneva,sans-serif;
background:radial-gradient(900px 500px at 85% -10%,#14532d 0,transparent 60%),
radial-gradient(700px 420px at 0 110%,#052e16 0,transparent 55%),#0a1f0d;
color:#f0ffe6;min-height:100vh}
header{max-width:1080px;margin:0 auto;padding:26px 18px 0}
h1{margin:0;font-size:34px}h1 span{color:#a3e635}
.sub{color:#8fce7a;margin:6px 0 0}
main{max-width:1080px;margin:0 auto;padding:18px;display:grid;
grid-template-columns:.9fr 1.1fr;gap:16px}
@media(max-width:820px){main{grid-template-columns:1fr}}
.vidro{background:#ffffff0d;border:1px solid #ffffff22;border-radius:20px;
padding:20px;backdrop-filter:blur(14px);box-shadow:0 18px 40px #0008}
.rotulo{background:#f7f7f2;color:#1c1c1c;border-radius:14px;padding:18px;
box-shadow:0 16px 34px #0009;transform:rotate(-1.2deg)}
.rotulo h2{margin:0 0 2px;font-size:22px;border-bottom:10px solid #1c1c1c;padding-bottom:6px}
.rotulo table{width:100%;border-collapse:collapse;font-size:14px}
.rotulo td{border-bottom:1px solid #bbb;padding:5px 2px}
.rotulo td:last-child{text-align:right;font-weight:bold}
.lupa{display:inline-block;background:#1c1c1c;color:#fff;border-radius:999px;
padding:4px 12px;margin:8px 6px 0 0;font-size:12px;font-weight:bold}
.numero{font-size:64px;font-weight:bold;color:#a3e635;line-height:1;
text-shadow:0 0 26px #a3e63566;text-align:center;margin-top:14px}
.rotulo-num{color:#8fce7a;font-size:13px;text-transform:uppercase;
letter-spacing:2px;text-align:center}
label{display:block;font-size:13px;color:#8fce7a;margin:14px 0 4px}
label output{color:#bef264;font-weight:bold;float:right}
input[type=range]{width:100%;accent-color:#a3e635}
.prato{width:210px;height:210px;border-radius:50%;margin:14px auto;
border:10px solid #ffffff22;box-shadow:inset 0 0 0 6px #ffffff10,0 14px 30px #0008;
transition:background .4s}
button.acao{margin-top:16px;background:linear-gradient(90deg,#65a30d,#a3e635);
border:0;border-radius:999px;padding:12px 22px;font:inherit;font-weight:bold;
color:#1a2e05;cursor:pointer;box-shadow:0 0 22px #a3e63566}
.cartao{background:#ffffff10;border:1px solid #a3e63544;border-radius:16px;
padding:14px 16px;margin:10px 0}.cartao b{color:#bef264}
.mito button{background:#ffffff12;border:1px solid #a3e63566;color:#dff5d2;
border-radius:999px;padding:6px 14px;font:inherit;cursor:pointer;margin-right:8px}
.mito button.ativo{background:#a3e635;color:#1a2e05;font-weight:bold}
.aviso{max-width:1080px;margin:0 auto 22px;padding:0 18px;color:#facc15;font-size:13px}
li{margin:6px 0}
</style></head><body>
<header><h1>ARA 149 · <span>Nutrição Essencial</span></h1>
<p class="sub">Rótulos, grupos alimentares e mitos comuns — 127.0.0.1:1490</p></header>
<main>
<section class="vidro" aria-label="Rótulo nutricional da demo">
<div class="rotulo"><h2 id="nome-rotulo">Informação nutricional</h2>
<div id="porcao"></div>
<table id="tabela"></table>
<div id="lupas"></div></div>
<div class="numero" id="pontos">–</div>
<div class="rotulo-num">pontos do rótulo (leitura educacional)</div>
<p id="veredito" style="text-align:center"></p>
<ul id="dicas"></ul>
</section>
<section class="vidro">
<h2 style="margin-top:0">Monte o prato equilibrado</h2>
<div class="prato" id="prato" aria-hidden="true"></div>
<label>Vegetais e frutas <output id="o-vegetais"></output></label>
<input type="range" id="vegetais" min="0" max="90" step="5" value="40">
<label>Proteína <output id="o-proteina"></output></label>
<input type="range" id="proteina" min="0" max="90" step="5" value="30">
<label>Grãos e tubérculos <output id="o-graos"></output></label>
<input type="range" id="graos" min="0" max="90" step="5" value="20">
<label>Extras (fritura, molho, doce) <output id="o-extras"></output></label>
<input type="range" id="extras" min="0" max="90" step="5" value="10">
<button class="acao" id="analisar">Analisar prato + quiz</button>
<div id="resultado-prato"></div>
<h2>Mito ou verdade?</h2>
<div id="quiz"></div>
<div id="resultado-quiz"></div>
</section>
</main>
<p class="aviso">🥗 Conteúdo educacional: <b>não é plano alimentar nem
substitui nutricionista</b>. Em caso de condição de saúde, procure
orientação profissional. Tudo roda local: nada sai da sua máquina.</p>
<script>
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let respostas=[false,false,true,false,true,false];
function mostrarRotulo(r){
 document.getElementById('nome-rotulo').textContent=r.nome;
 document.getElementById('porcao').textContent='Porção de '+r.porcao_g+' g · valores por porção e por 100 g';
 document.getElementById('tabela').innerHTML=r.linhas.map(l=>
  '<tr><td>'+esc(l.nutriente)+'</td><td>'+l.por_porcao+'</td><td>'+
  l.por_100+' /100g</td><td>'+l.pct_vd_porcao+'% VD</td></tr>').join('');
 document.getElementById('lupas').innerHTML=r.lupa_frontal.map(l=>
  '<span class="lupa">🔎 '+esc(l)+'</span>').join('')||
  '<span class="lupa">sem lupa frontal</span>';
 document.getElementById('pontos').textContent=r.pontos;
 document.getElementById('veredito').textContent=r.veredito;
 document.getElementById('dicas').innerHTML=r.dicas.map(d=>'<li>'+esc(d)+'</li>').join('');
}
const campos=['vegetais','proteina','graos','extras'];
function desenharPrato(){
 const v=campos.map(id=>+document.getElementById(id).value);
 campos.forEach((id,i)=>document.getElementById('o-'+id).textContent=v[i]+'%');
 const total=v.reduce((s,x)=>s+x,0)||1;
 const p=v.map(x=>x/total*100);
 document.getElementById('prato').style.background=
  'conic-gradient(#65a30d 0 '+p[0]+'%, #f59e0b '+p[0]+'% '+(p[0]+p[1])+
  '%, #eab308 '+(p[0]+p[1])+'% '+(p[0]+p[1]+p[2])+'%, #ef4444 '+
  (p[0]+p[1]+p[2])+'% 100%)';
 return v;
}
campos.forEach(id=>document.getElementById(id).oninput=desenharPrato);
desenharPrato();
fetch('/api/mitos').then(r=>r.json()).then(mitos=>{
 document.getElementById('quiz').innerHTML=mitos.map((m,i)=>
  '<div class="cartao mito"><p>'+esc(m)+'</p>'+
  '<button data-i="'+i+'" data-v="true">verdade</button>'+
  '<button data-i="'+i+'" data-v="false">mito</button></div>').join('');
 const pintar=()=>document.querySelectorAll('#quiz button').forEach(b=>
  b.classList.toggle('ativo',respostas[+b.dataset.i]===(b.dataset.v==='true')));
 document.querySelectorAll('#quiz button').forEach(b=>b.onclick=()=>{
  respostas[+b.dataset.i]=b.dataset.v==='true';pintar()});
 pintar();
});
document.getElementById('analisar').onclick=async()=>{
 const v=desenharPrato();const total=v.reduce((s,x)=>s+x,0)||1;
 const prato={vegetais_pct:Math.round(v[0]/total*100),
  proteina_pct:Math.round(v[1]/total*100),graos_pct:Math.round(v[2]/total*100),
  extras_pct:0};
 prato.extras_pct=100-prato.vegetais_pct-prato.proteina_pct-prato.graos_pct;
 const r=await fetch('/api/analisar',{method:'POST',
  headers:{'content-type':'application/json'},
  body:JSON.stringify({prato,quiz:respostas})});
 const d=await r.json();
 if(d.erro){document.getElementById('resultado-prato').innerHTML='<p>⚠️ '+esc(d.erro)+'</p>';return}
 document.getElementById('resultado-prato').innerHTML=
  '<div class="cartao"><b>Prato: '+d.prato.pontos+'/100</b> — '+
  esc(d.prato.referencia)+'<ul>'+d.prato.dicas.map(x=>'<li>'+esc(x)+'</li>').join('')+
  '</ul></div>';
 document.getElementById('resultado-quiz').innerHTML=
  '<div class="cartao"><b>Quiz: '+d.quiz.acertos+'/'+d.quiz.total+' acertos</b>'+
  d.quiz.detalhes.map(x=>'<p>'+(x.correta?'✅':'❌')+' '+esc(x.afirmacao)+
  '<br><small>'+esc(x.explicacao)+'</small></p>').join('')+'</div>';
};
fetch('/api/demo').then(r=>r.json()).then(d=>mostrarRotulo(d.rotulo));
</script></body></html>
`;
}
