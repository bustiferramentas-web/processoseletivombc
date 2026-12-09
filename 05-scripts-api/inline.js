
const D = window.DADOS || {mods:[],trilhas:[]};
const $ = (s,r=document)=>r.querySelector(s);
const app = $('#app');
const enc = p => p.split('/').map(encodeURIComponent).join('/');
const esc = s => String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm = s => String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const store = {
  get(k,d){try{return JSON.parse(localStorage.getItem('fdz:'+k))??d}catch(e){return d}},
  set(k,v){try{localStorage.setItem('fdz:'+k,JSON.stringify(v))}catch(e){}}
};
const seen = store.get('seen',{});     // {video: true}
const pos  = store.get('pos',{});      // {video: seconds}
const key = a => a.video;
const modLabel = m => m.titulo.replace(/^Filosofia do Zero \|\s*/,'');
const cap = a => a.capa ? `style="background-image:url('${enc(a.capa)}')"` : '';
const modCover = m => (m.aulas.find(a=>a.capa)||{}).capa;
const ready = m => m.aulas.filter(a=>a.video).length;

function setNav(k){document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.k===k))}

function cardAula(a, m){
  const on = !!a.video, vis = on && seen[a.video];
  const href = on ? `#/aula/${m.idx}/${a.n}` : '#';
  const pct = on && pos[a.video] ? '' : '';
  return `<a class="card ${on?'':'off'}" href="${href}" ${on?'':'onclick="return false"'}>
    <div class="cover" ${cap(a)}>${on?'':'<span class="tag-off">BAIXANDO</span>'}<span class="badge ${vis?'ok':''}">${vis?'✓ Assistida':'Aula '+a.n}</span></div>
    <div class="body"><h3>${esc(a.titulo)}</h3><small>${esc(modLabel(m))}</small></div></a>`;
}

function home(){
  setNav('home');
  const tot = D.mods.reduce((s,m)=>s+m.aulas.length,0);
  const pr = D.mods.reduce((s,m)=>s+ready(m),0);
  const vis = Object.keys(seen).length;
  const cont = [];
  D.mods.forEach(m=>m.aulas.forEach(a=>{ if(a.video && pos[a.video]>5 && !seen[a.video]) cont.push([a,m]) }));
  app.innerHTML = `
  <section class="hero"><span class="pill">THE ACADEMY · OFFLINE</span>
    <h1>Sua jornada filosófica<br>começa aqui</h1>
    <p>Todas as suas aulas, direto do seu computador — sem precisar de internet.</p>
    <div class="stats"><div><b>${pr}</b>aulas no PC</div><div><b>${tot}</b>no total</div><div><b>${vis}</b>assistidas</div></div></section>
  <main>
    ${cont.length?`<h2>Continuar assistindo</h2><div class="grid" style="margin-bottom:38px">${cont.slice(0,6).map(([a,m])=>cardAula(a,m)).join('')}</div>`:''}
    <h2>Módulos</h2><div class="grid">${D.mods.map(cardMod).join('')}</div>
  </main>`;
}

function cardMod(m){
  const n = ready(m);
  return `<a class="card" href="#/modulo/${m.idx}">
    <div class="cover" ${modCover(m)?`style="background-image:url('${enc(modCover(m))}')"`:''}><span class="badge ${n===m.aulas.length?'ok':''}">${m.aulas.length} aulas${n<m.aulas.length?` · ${n} no PC`:''}</span></div>
    <div class="body"><h3>${esc(modLabel(m))}</h3><small>${m.pdfs.length?m.pdfs.length+' material(is) de apoio':'Começar'}</small></div></a>`;
}

function modulos(){ setNav('modulos'); app.innerHTML = `<main><h2>Módulos</h2><div class="grid">${D.mods.map(cardMod).join('')}</div></main>`; }

function modulo(idx){
  setNav('modulos');
  const m = D.mods.find(x=>x.idx==idx); if(!m) return home();
  app.innerHTML = `<main><div class="crumb"><a href="#/modulos">Módulos</a> › <span>${esc(modLabel(m))}</span></div>
  <h2>${esc(modLabel(m))}</h2>
  <div class="grid">${m.aulas.map(a=>cardAula(a,m)).join('')}</div>
  ${m.pdfs.length?`<div class="pdfs"><h2>Materiais de apoio</h2>${m.pdfs.map(p=>`<a class="pdf" target="_blank" href="${enc(p.arquivo)}">📄 ${esc(p.nome)}</a>`).join('')}</div>`:''}</main>`;
}

function aulas(q){
  setNav('aulas');
  const nq = norm(q||'');
  const list=[]; D.mods.forEach(m=>m.aulas.forEach(a=>{ if(!nq || norm(a.titulo).includes(nq) || norm(m.titulo).includes(nq)) list.push([a,m]) }));
  app.innerHTML = `<main><h2>${nq?`Resultados para “${esc(q)}” (${list.length})`:`Todas as aulas (${list.length})`}</h2>
  ${list.length?`<div class="grid">${list.map(([a,m])=>cardAula(a,m)).join('')}</div>`:'<div class="empty">Nenhuma aula encontrada.</div>'}</main>`;
}

function trilha(){
  setNav('trilha');
  app.innerHTML = `<main><h2>Trilha</h2>${D.trilhas.map(t=>`<div class="trail"><h3>${t.ordem}. ${esc(t.titulo)}</h3>
    ${t.aulas.map(a=>`<div class="item ${a.video?'':'off'}" ${a.video?`data-v="${esc(a.video)}"`:''}><span class="n">${a.ordem}</span><span>${esc(a.titulo)}</span>${a.video&&seen[a.video]?'<span class="ck">✓</span>':''}${a.video?'':'<span class="ck" style="color:var(--muted)">baixando…</span>'}</div>`).join('')}</div>`).join('')||'<div class="empty">Trilha indisponível.</div>'}</main>`;
  document.querySelectorAll('.item[data-v]').forEach(el=>el.onclick=()=>tocar(el.dataset.v));
}

function tocar(video){
  for(const m of D.mods) for(const a of m.aulas) if(a.video===video){ location.hash=`#/aula/${m.idx}/${a.n}`; return }
  app.innerHTML = `<main><div class="crumb"><a href="#/trilha">Trilha</a></div><div class="player"><div><video id="v" controls autoplay src="${enc(video)}"></video></div></div></main>`;
  wire(video);
}

function aula(idx, n){
  setNav('modulos');
  const m = D.mods.find(x=>x.idx==idx); const a = m && m.aulas.find(x=>x.n==n);
  if(!a||!a.video) return modulo(idx);
  const lista = m.aulas;
  const i = lista.indexOf(a);
  const prev = lista.slice(0,i).reverse().find(x=>x.video), next = lista.slice(i+1).find(x=>x.video);
  app.innerHTML = `<main><div class="crumb"><a href="#/modulos">Módulos</a> › <a href="#/modulo/${m.idx}">${esc(modLabel(m))}</a> › <span>${esc(a.titulo)}</span></div>
  <div class="player"><div>
    <video id="v" controls autoplay src="${enc(a.video)}"></video>
    <h2 style="margin-top:16px">${esc(a.titulo)}</h2>
    <div class="ctrl">
      ${prev?`<a class="btn ghost" href="#/aula/${m.idx}/${prev.n}">← Anterior</a>`:''}
      ${next?`<a class="btn" href="#/aula/${m.idx}/${next.n}">Próxima →</a>`:''}
      <button class="btn ghost" id="seen">${seen[a.video]?'✓ Assistida':'Marcar como assistida'}</button>
      <select id="rate" class="btn ghost" style="appearance:auto"><option value="0.75">0,75x</option><option value="1" selected>1x</option><option value="1.25">1,25x</option><option value="1.5">1,5x</option><option value="1.75">1,75x</option><option value="2">2x</option></select>
    </div>
    ${m.pdfs.length?`<div class="pdfs"><h2 style="font-size:16px">Materiais de apoio</h2>${m.pdfs.map(p=>`<a class="pdf" target="_blank" href="${enc(p.arquivo)}">📄 ${esc(p.nome)}</a>`).join('')}</div>`:''}
  </div>
  <div class="side"><h4>${esc(modLabel(m))}</h4>${lista.map(x=>`<div class="item ${x.video?'':'off'} ${x===a?'cur':''}" ${x.video?`data-n="${x.n}"`:''}><span class="n">${x.n}</span><span>${esc(x.titulo)}</span>${x.video&&seen[x.video]?'<span class="ck">✓</span>':''}</div>`).join('')}</div></div></main>`;
  document.querySelectorAll('.item[data-n]').forEach(el=>el.onclick=()=>location.hash=`#/aula/${m.idx}/${el.dataset.n}`);
  const cur = $('.item.cur'); if(cur) cur.scrollIntoView({block:'center'});
  $('#seen').onclick = e=>{ seen[a.video]=!seen[a.video]; if(!seen[a.video]) delete seen[a.video]; store.set('seen',seen); e.target.textContent=seen[a.video]?'✓ Assistida':'Marcar como assistida' };
  wire(a.video, next && (()=>location.hash=`#/aula/${m.idx}/${next.n}`));
}

function wire(video, onEnd){
  const v = $('#v'); if(!v) return;
  v.addEventListener('loadedmetadata',()=>{ const p=pos[video]; if(p && p<v.duration-15) v.currentTime=p; const r=$('#rate'); if(r){ r.value=store.get('rate','1'); v.playbackRate=+r.value } });
  let last=0; v.addEventListener('timeupdate',()=>{ if(Date.now()-last>3000){ last=Date.now(); pos[video]=Math.floor(v.currentTime); store.set('pos',pos) } if(v.duration && v.currentTime>v.duration*0.92 && !seen[video]){ seen[video]=true; store.set('seen',seen) } });
  v.addEventListener('ended',()=>{ if(onEnd) onEnd() });
  const r=$('#rate'); if(r) r.onchange=()=>{ v.playbackRate=+r.value; store.set('rate',r.value) };
  v.addEventListener('error',()=>{ v.insertAdjacentHTML('afterend','<p class="empty">Não foi possível abrir este vídeo. Ele pode ainda estar sendo baixado.</p>') });
}

function route(){
  const h = location.hash.replace(/^#\/?/,'').split('/');
  window.scrollTo(0,0);
  if(h[0]==='modulos') return modulos();
  if(h[0]==='modulo') return modulo(h[1]);
  if(h[0]==='aula') return aula(h[1],h[2]);
  if(h[0]==='aulas') return aulas();
  if(h[0]==='trilha') return trilha();
  home();
}
window.addEventListener('hashchange',route);
$('#q').addEventListener('input',e=>{ const q=e.target.value.trim(); if(q){ if(!location.hash.startsWith('#/aulas')) history.replaceState(null,'','#/aulas'); aulas(q) } else route() });
route();
