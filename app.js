(function(){
'use strict';
/* ---------- utilidades ---------- */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const addDays=(n)=>{const d=new Date();d.setDate(d.getDate()+n);return d};
const parseD=s=>new Date(String(s).length<=10?s+'T12:00:00':s);
const fmtD=s=>s?parseD(s).toLocaleDateString('pt-BR'):'—';
const fmtDT=s=>s?parseD(s).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'—';
const diasEntre=(a,b)=>Math.floor((parseD(b)-parseD(a))/86400000);
const clean=o=>JSON.parse(JSON.stringify(o));
const MESES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const ICONS={
 alert:'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z M12 9v4 M12 17h.01',
 check:'M9 2h6a1 1 0 0 1 1 1v2H8V3a1 1 0 0 1 1-1z M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2 M9 14l2 2 4-4',
 cal:'M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
 fire:'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z',
 chart:'M3 3v18h18 M8 17V9 M13 17V5 M18 17v-6',
 users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8',
 home:'M3 11l9-8 9 8 M5 10v10h14V10',
 tasks:'M9 6h11 M9 12h11 M9 18h11 M3 6l1 1 2-2 M3 12l1 1 2-2 M3 18l1 1 2-2',
 plus:'M12 5v14 M5 12h14',
 more:'M5 12h.01 M12 12h.01 M19 12h.01',
 cam:'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
 bulb:'M9 18h6 M10 22h4 M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z',
 mega:'M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z M15 9a4 4 0 0 1 0 6 M18 6a8 8 0 0 1 0 12',
 book:'M4 19.5A2.5 2.5 0 0 1 6.5 17H20 M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z',
 x:'M18 6 6 18 M6 6l12 12',
 back:'M15 18l-6-6 6-6',
 right:'M9 6l6 6-6 6',
 down:'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3'
};
const ic=(n,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;

/* ---------- constantes do domínio ---------- */
const SETORES=['Produção de garrafões','Galpão de carregamento','Expedição','Armazenamento','Manutenção','Área de circulação de empilhadeiras','Estacionamento','Área administrativa','Geradores e transformadores','Pátio de caminhões e carretas'];
const CLASSES=[['Risco físico','Ruído, calor, vibração'],['Risco de acidente','Queda, colisão, prensamento'],['Ergonômico','Postura inadequada'],['Condição estrutural','Piso, escadas, proteções'],['Organização','Limpeza e arrumação'],['Proteção coletiva','Guarda-corpo, isolamento'],['Proteção individual','Uso e conservação de EPI']];
const STATUS_REG=['Identificado','Em avaliação','Providência solicitada','Em andamento','Concluído'];
const PRIOS=['Baixa','Média','Alta'];
const CARGOS=['Presidente','Vice-presidente','Secretário','Titular','Suplente'];
const AGENTES=['Água pressurizada','Pó químico (PQS)','CO₂','Espuma mecânica','Outro'];
const NRS=[['NR-01','Disposições gerais e gerenciamento de riscos ocupacionais'],['NR-05','Comissão Interna de Prevenção de Acidentes'],['NR-06','Equipamento de proteção individual'],['NR-07','Programa de controle médico de saúde ocupacional'],['NR-10','Segurança em instalações e serviços em eletricidade'],['NR-11','Transporte, movimentação, armazenagem e manuseio de materiais'],['NR-12','Segurança no trabalho em máquinas e equipamentos'],['NR-17','Ergonomia'],['NR-23','Proteção contra incêndios'],['NR-26','Sinalização de segurança'],['NR-35','Trabalho em altura']];
const LOGO='data:image/png;base64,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';
const NR_URL='https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/seguranca-e-saude-no-trabalho/ctpp-nrs/normas-regulamentadoras-nrs';
const TIPOS_SUG=['Sugestão de melhoria','Condição insegura','Quase acidente','Avaliação de ambiente','Sugestão de campanha'];
const TIPOS_CAMP=['SIPAT','DDS','Palestra','Campanha','Treinamento'];
const COLS=['membros','inspecoes','registros','extintores','reunioes','acoes','sugestoes','campanhas','eleicoes'];

/* ---------- estado e dados ---------- */
const S={};COLS.forEach(c=>S[c]=[]);
let db=null,DL=null,loaded=false,localMode=false;
const UI={regSeg:'cond',regF:'abertos',acF:'todas',period:'ano'};
let route='inicio',pendingExt=null,EU='',UID=null,ISADMIN=false;
try{EU=localStorage.getItem('cipa.eu')||''}catch(e){}
const useCap=(n)=>(window.claude&&window.claude.use)?window.claude.use(n).catch(()=>null):Promise.resolve(null);

function upsertLocal(c,o){const i=S[c].findIndex(x=>x.id===o.id);if(i>=0)S[c][i]=o;else S[c].push(o)}
async function put(c,o){
  o=clean(o);upsertLocal(c,o);scheduleRender();
  if(db){try{await db.doc(c+'/'+o.id).set(o)}catch(e){console.error(e);toast('Não foi possível salvar. Confira se você tem permissão para editar.',true)}}
  return o;
}
async function del(c,id){
  S[c]=S[c].filter(x=>x.id!==id);scheduleRender();
  if(db){try{await db.doc(c+'/'+id).delete()}catch(e){console.error(e);toast('Não foi possível excluir.',true)}}
}
const fotoCache=new Map();
async function savePhoto(url){
  const id=uid();fotoCache.set(id,url);
  if(db){try{await db.doc('fotos/'+id).set({d:url,criado:new Date().toISOString()})}catch(e){console.error(e);toast('A foto não foi salva.',true);return null}}
  return id;
}
async function getPhoto(id){
  if(!id)return null;if(fotoCache.has(id))return fotoCache.get(id);if(!db)return null;
  try{const s=await db.doc('fotos/'+id).get();if(s.exists){const d=s.data().d;fotoCache.set(id,d);return d}}catch(e){}
  return null;
}
function compress(file,max,q){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(file),img=new Image();
    img.onload=()=>{const r=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',q))};
    img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('img'))};img.src=url;
  });
}
async function initData(){
  db=await useCap('db');DL=await useCap('downloads');
  try{const uc=await useCap('user');if(uc){UID=await uc.id();ISADMIN=!!(await uc.canEdit())||!!(await uc.isOwner())}}catch(e){UID=null}
  if(!db){localMode=true;loaded=true;scheduleRender();return}
  const pending=new Set(COLS);
  const timer=setTimeout(()=>{if(!loaded){loaded=true;scheduleRender()}},10000);
  COLS.forEach(c=>{
    db.collection(c).onSnapshot(snap=>{
      S[c]=snap.docs.map(d=>Object.assign({},d.data(),{id:d.id}));
      pending.delete(c);if(!pending.size){loaded=true;clearTimeout(timer)}
      scheduleRender();
    },err=>{console.error(err);pending.delete(c);if(!pending.size){loaded=true;clearTimeout(timer)}scheduleRender()});
  });
}

/* ---------- derivados ---------- */
const eu=()=>S.membros.find(m=>m.id===EU);
const canDel=()=>!UID||ISADMIN;
function syncEU(){if(UID){const m=S.membros.find(x=>x.userId===UID);EU=m?m.id:''}}
const euNome=()=>eu()?eu().nome:'Não identificado';
const ativos=()=>S.membros.filter(m=>m.situacao!=='Encerrado'&&m.situacao!=='Afastado');
const iniciais=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(p=>p[0]).join('').toUpperCase();
const abertos=()=>S.registros.filter(r=>r.status!=='Concluído');
const atrasada=a=>a.status!=='Concluído'&&a.prazo&&a.prazo<today();
const ultimaVist=e=>(e.vistorias&&e.vistorias.length)?e.vistorias[e.vistorias.length-1]:null;
function statusExt(e){
  const v=ultimaVist(e);if(!v)return{k:'sem',t:'Sem vistoria',c:'media'};
  const d=diasEntre(v.em,new Date().toISOString());
  if(!v.ok)return{k:'nc',t:'Não conforme',c:'alta',d};
  if(d>30)return{k:'venc',t:'Vistoria há '+d+' dias',c:'media',d};
  return{k:'ok',t:'Conforme',c:'ok',d};
}
function proxReuniao(){return S.reunioes.filter(r=>!r.realizada&&r.data>=today()).sort((a,b)=>(a.data+a.hora)<(b.data+b.hora)?-1:1)[0]||null}
function participacao(lista){
  const real=(lista||S.reunioes).filter(r=>r.realizada&&r.presentes&&r.presentes.length!==undefined);
  if(!real.length)return null;
  const base=Math.max(ativos().length,1);
  const p=real.map(r=>Math.min(1,r.presentes.length/base));
  return Math.round(100*p.reduce((a,b)=>a+b,0)/p.length);
}
function nextProto(){
  const y=new Date().getFullYear(),pre='CIPA-'+y+'-';
  const n=S.registros.map(r=>r.protocolo||'').filter(p=>p.startsWith(pre)).map(p=>parseInt(p.split('-')[2],10)||0);
  return pre+pad(0).slice(0,0)+String((n.length?Math.max.apply(null,n):0)+1).padStart(4,'0');
}
const prioCls=p=>p==='Alta'?'alta':p==='Média'?'media':'baixa';
const pillPrio=p=>`<span class="pill ${prioCls(p)}">${esc(p||'—')}</span>`;
const pillSt=s=>`<span class="pill ${s==='Concluído'?'ok':s==='Identificado'?'':'info'}">${esc(s)}</span>`;

/* ---------- toast e folhas ---------- */
let toastT;
function toast(msg,err){const r=$('#toast-root');r.innerHTML=`<div class="toast${err?' err':''}" role="status">${esc(msg)}</div>`;clearTimeout(toastT);toastT=setTimeout(()=>r.innerHTML='',3200)}
const P={};
function openSheet(title,body,mount){
  const root=$('#sheet-root');
  root.innerHTML=`<div class="sheet-bg" data-act="bg"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="sheet-h"><h2>${esc(title)}</h2><button class="back" data-act="closeSheet" aria-label="Fechar">${ic('x',18)}</button></div><div class="sheet-b">${body}</div></div></div>`;
  const sb=$('.sheet-b',root);mountCommon(sb);if(mount)mount(sb);
}
function closeSheet(){$('#sheet-root').innerHTML='';Object.keys(P).forEach(k=>delete P[k])}
function mountCommon(root){
  $$('[data-pick]',root).forEach(btn=>{
    const key=btn.dataset.pick,inp=$('#pf-'+key,root),img=$('#pi-'+key,root);
    btn.addEventListener('click',()=>inp.click());
    inp.addEventListener('change',async()=>{
      const f=inp.files&&inp.files[0];if(!f)return;
      try{const u=await compress(f,key.startsWith('av')?160:900,key.startsWith('av')?.8:.72);P[key]=u;img.src=u;img.hidden=false;btn.lastChild.textContent=' Trocar foto'}catch(e){toast('Não foi possível ler a imagem.',true)}
    });
  });
  $$('.seg',root).forEach(sg=>{
    $$('button',sg).forEach(b=>b.addEventListener('click',()=>{$$('button',sg).forEach(x=>x.classList.remove('on'));b.classList.add('on');sg.dataset.val=b.dataset.v;sg.dispatchEvent(new CustomEvent('seg',{bubbles:true}))}));
  });
  $$('img[data-foto]',root).forEach(async im=>{const u=await getPhoto(im.dataset.foto);if(u){im.src=u}else{im.alt='Foto indisponível'}});
}
const field=(l,inner)=>`<div class="field"><label>${l}</label>${inner}</div>`;
const sel=(id,opts,val,blank)=>`<select id="${id}">${blank?`<option value="">${esc(blank)}</option>`:''}${opts.map(o=>{const v=Array.isArray(o)?o[0]:o,t=Array.isArray(o)?o[1]:o;return `<option value="${esc(v)}"${v===val?' selected':''}>${esc(t)}</option>`}).join('')}</select>`;
const seg=(id,opts,val,cls)=>`<div class="seg ${cls||''}" id="${id}" data-val="${esc(val)}">${opts.map(o=>`<button type="button" data-v="${esc(o[0])}" class="${o[0]===val?'on':''}${o[2]?' '+o[2]:''}">${esc(o[1])}</button>`).join('')}</div>`;
const photoField=(key,label,existing)=>field(label,`<div class="photo-box">${existing?`<img class="foto" data-foto="${esc(existing)}" alt="">`:''}<img class="foto" id="pi-${key}" alt="Pré-visualização" hidden><button type="button" class="btn ghost" data-pick="${key}">${ic('cam',20)}<span> Fotografar ou escolher</span></button><input type="file" accept="image/*" id="pf-${key}" hidden></div>`);
const val=id=>{const e=document.getElementById(id);return e?(e.dataset&&e.dataset.val!==undefined&&e.classList.contains('seg')?e.dataset.val:e.value):''};
const memberOpts=()=>S.membros.map(m=>[m.nome,m.nome]);

/* ---------- renderização ---------- */
let rq=false;
function scheduleRender(){if(rq)return;rq=true;requestAnimationFrame(()=>{rq=false;render()})}
const TITLES={inicio:'Painel',registros:'Registros',acoes:'Plano de ação',mais:'Mais',extintores:'Extintores',reunioes:'Reuniões',sugestoes:'Sugestões',campanhas:'Campanhas e normas',relatorios:'Relatórios',membros:'Cipeiros',eleicao:'Próxima gestão'};
const TABS=['inicio','registros','acoes','mais'];
function render(){
  syncEU();
  const sub=!TABS.includes(route);
  const m=eu();
  $('#hdr').innerHTML=(sub?`<a class="back" href="#mais" aria-label="Voltar">${ic('back',20)}</a>`:`<div class="logo" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="#12804F"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg></div>`)+
    `<div class="grow"><div class="sub">CIPA Ativa</div><h1>${esc(TITLES[route]||'')}</h1></div>`+
    `<button class="me" data-act="quem" aria-label="Quem é você"><span class="av">${m&&m.foto?`<img src="${m.foto}" alt="">`:esc(m?iniciais(m.nome):'?')}</span><span class="n">${esc(m?m.nome.split(' ')[0]:(UID?'Vincular acesso':'Quem é você?'))}</span></button>`;
  $('#nav').innerHTML=`<div class="nav-in">
    <a href="#inicio" class="${route==='inicio'?'on':''}">${ic('home')}Início</a>
    <a href="#registros" class="${route==='registros'?'on':''}">${ic('alert')}Registros</a>
    <button class="nb" data-act="novo" aria-label="Novo registro"><span class="fab">${ic('plus',26)}</span></button>
    <a href="#acoes" class="${route==='acoes'?'on':''}">${ic('tasks')}Ações</a>
    <a href="#mais" class="${!['inicio','registros','acoes'].includes(route)?'on':''}">${ic('more')}Mais</a></div>`;
  const V={inicio:vInicio,registros:vRegistros,acoes:vAcoes,mais:vMais,extintores:vExtintores,reunioes:vReunioes,sugestoes:vSugestoes,campanhas:vCampanhas,relatorios:vRelatorios,membros:vMembros,eleicao:vEleicao}[route]||vInicio;
  $('#main').innerHTML=(UID&&loaded&&!EU?`<div class="banner info"><div style="margin-bottom:8px">Vincule seu acesso a um cipeiro para o app registrar tudo com o seu nome, em qualquer aparelho.</div><button class="btn sm primary" data-act="quem">Vincular agora</button></div>`:'')+(window.CIPA_MODE==='local'?`<div class="banner">Modo local: os dados ficam só neste aparelho. Para os cipeiros compartilharem os registros, preencha o config.js com o Supabase.</div>`:'')+(loaded?V():`<div class="empty"><b>Carregando dados da CIPA…</b>Aguarde alguns segundos.</div>`);
  if(loaded&&pendingExt){const e=S.extintores.find(x=>x.id===pendingExt);pendingExt=null;if(e)sheetExt(e.id);else toast('Extintor não encontrado.',true)}
}
const empty=(t,d)=>`<div class="empty"><b>${t}</b>${d||''}</div>`;

/* --- Início --- */
function nm(n){return pad(n)}
function monthSeries(n){
  const now=new Date(),out=[];
  for(let i=n-1;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);out.push({k:d.getFullYear()+'-'+pad(d.getMonth()+1),l:MESES[d.getMonth()],a:0,b:0})}
  S.inspecoes.forEach(x=>{const k=String(x.data).slice(0,7),o=out.find(m=>m.k===k);if(o)o.a++});
  S.registros.forEach(x=>{const k=String(x.criado).slice(0,7),o=out.find(m=>m.k===k);if(o)o.b++});
  return out;
}
function chartSVG(ser){
  const mx=Math.max.apply(null,ser.map(s=>Math.max(s.a,s.b)).concat([1]));
  const top=[4,10,20,40,100,200,400,1000,2000].find(v=>v>=mx)||mx;
  const W=320,H=150,L=26,B=22,T=8,pw=W-L-6,ph=H-B-T,gw=pw/ser.length,bw=Math.min(16,gw/2-3);
  let g='';
  [0,top/2,top].forEach(t=>{const y=T+ph-(t/top)*ph;g+=`<line class="gl" x1="${L}" x2="${W-4}" y1="${y}" y2="${y}"/><text x="${L-5}" y="${y+3}" text-anchor="end">${t}</text>`});
  ser.forEach((s,i)=>{
    const cx=L+gw*i+gw/2,h1=(s.a/top)*ph,h2=(s.b/top)*ph;
    g+=`<rect class="b1" x="${cx-bw-1}" y="${T+ph-h1}" width="${bw}" height="${h1}" rx="2"/><rect class="b2" x="${cx+1}" y="${T+ph-h2}" width="${bw}" height="${h2}" rx="2"/><text x="${cx}" y="${H-7}" text-anchor="middle">${s.l}</text>`;
  });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Inspeções e condições registradas por mês">${g}</svg><div class="legend"><span><i style="background:var(--brand)"></i>Inspeções</span><span><i style="background:var(--alta)"></i>Condições registradas</span></div>`;
}
function vInicio(){
  const pr=proxReuniao(),part=participacao();
  const ab=abertos(),conc=S.acoes.filter(a=>a.status==='Concluído').length;
  const atras=S.acoes.filter(atrasada),altas=ab.filter(r=>r.prioridade==='Alta');
  const extPend=S.extintores.filter(e=>{const s=statusExt(e).k;return s==='nc'||s==='sem'||s==='venc'});
  let h=`<div class="org"><img src="${LOGO}" alt="Minalba Brasil"><div class="ot"><b>CIPA · Unidade Belém/PA</b><span>Minalba Brasil</span></div></div>`;
  if(!S.membros.length)h+=`<div class="card stack"><h2>Comece cadastrando a comissão</h2><div class="small muted">Cadastre os cipeiros para identificar quem registra cada inspeção, confirmar presença nas reuniões e acompanhar a participação.</div><div class="row wrap"><button class="btn primary" data-act="novoMembro">Cadastrar primeiro membro</button><button class="btn ghost" data-act="seed">Ver com dados de exemplo</button></div></div>`;
  if(pr){const d=diasEntre(today(),pr.data);if(d<=7)h+=`<div class="banner info">Próxima reunião ${d===0?'é hoje':d===1?'é amanhã':'em '+d+' dias'} (${fmtD(pr.data)} às ${esc(pr.hora||'')}). Confirme sua presença em Reuniões.</div>`}
  const al=eleicaoAlerta();if(al)h+=`<a class="banner ${al.c}" href="#eleicao" style="display:block;text-decoration:none">${esc(al.t)}</a>`;
  h+=`<section><h2>Visão geral da CIPA</h2><div class="stats">
    <div class="stat"><b>${nm(S.inspecoes.length)}</b><span>Inspeções realizadas</span></div>
    <div class="stat"><b>${nm(S.registros.length)}</b><span>Condições registradas</span></div>
    <div class="stat${ab.length?' hot':''}"><b>${nm(ab.length)}</b><span>Pendentes de solução</span></div>
    <div class="stat"><b>${nm(conc)}</b><span>Ações concluídas</span></div>
    <div class="stat"><b class="sm">${pr?fmtD(pr.data):'—'}</b><span>Próxima reunião${pr&&pr.hora?' · '+esc(pr.hora):''}</span></div>
    <div class="stat"><b>${part==null?'—':part+'%'}</b><span>Participação dos membros</span></div></div></section>`;
  h+=`<section><h2>Atalhos rápidos</h2><div class="tiles">
    <button class="tile risk" data-act="risco"><span class="i">${ic('alert')}</span>Registrar risco</button>
    <button class="tile" data-act="inspecao"><span class="i">${ic('check')}</span>Inspeção</button>
    <a class="tile" href="#reunioes"><span class="i">${ic('cal')}</span>Reuniões</a>
    <a class="tile" href="#extintores"><span class="i">${ic('fire')}</span>Extintores</a>
    <a class="tile" href="#relatorios"><span class="i">${ic('chart')}</span>Relatórios</a>
    <a class="tile" href="#membros"><span class="i">${ic('users')}</span>Cipeiros</a></div></section>`;
  const at=[];
  altas.slice(0,3).forEach(r=>at.push(`<button class="item prio-alta" data-act="reg" data-id="${r.id}"><div class="row"><span class="proto">${esc(r.protocolo)}</span>${pillPrio(r.prioridade)}${pillSt(r.status)}</div><div class="t">${esc(r.descricao)}</div><div class="small muted">${esc(r.setor)}${r.local?' · '+esc(r.local):''}</div></button>`));
  atras.slice(0,3).forEach(a=>at.push(`<button class="item prio-alta" data-act="acao" data-id="${a.id}"><div class="row"><span class="pill alta">Ação atrasada</span><span class="small muted">prazo ${fmtD(a.prazo)}</span></div><div class="t">${esc(a.titulo)}</div><div class="small muted">${esc(a.responsavel||'Sem responsável')}</div></button>`));
  if(extPend.length)at.push(`<a class="item prio-media" href="#extintores" style="text-decoration:none;color:inherit"><div class="t">${extPend.length} extintor(es) com pendência ou sem vistoria recente</div><div class="small muted">Abra Extintores para registrar a vistoria.</div></a>`);
  if(at.length)h+=`<section><h2>Precisa de atenção</h2><div class="stack">${at.join('')}</div></section>`;
  h+=`<section><h2>Evolução mensal <small>últimos 6 meses</small></h2><div class="card">${chartSVG(monthSeries(6))}</div></section>`;
  return h;
}

/* --- Registros --- */
function vRegistros(){
  let h=`<div class="chips"><button class="chip ${UI.regSeg==='cond'?'on':''}" data-act="regSeg" data-v="cond">Condições</button><button class="chip ${UI.regSeg==='insp'?'on':''}" data-act="regSeg" data-v="insp">Inspeções</button></div>`;
  if(UI.regSeg==='insp'){
    const l=S.inspecoes.slice().sort((a,b)=>a.data<b.data?1:-1);
    h+=`<div class="row"><button class="btn primary grow" data-act="inspecao">${ic('check',20)} Nova inspeção</button></div>`;
    h+=l.length?`<div class="stack">${l.map(i=>`<div class="item" style="cursor:default"><div class="row"><span class="t grow">${esc(i.setor)}${i.local?' · '+esc(i.local):''}</span><span class="pill ${i.resultado==='ok'?'ok':'alta'}">${i.resultado==='ok'?'Sem alteração':'Condição encontrada'}</span></div><div class="small muted">${fmtDT(i.data)} · ${esc(i.membroNome||'')}</div></div>`).join('')}</div>`:empty('Nenhuma inspeção ainda','Toque em “Nova inspeção” para registrar a primeira.');
    return h;
  }
  const F=[['abertos','Em aberto'],['alta','Prioridade alta'],['concluidos','Concluídos'],['todos','Todos']];
  h+=`<div class="chips">${F.map(f=>`<button class="chip ${UI.regF===f[0]?'on':''}" data-act="regF" data-v="${f[0]}">${f[1]}</button>`).join('')}</div>`;
  let l=S.registros.slice().sort((a,b)=>a.criado<b.criado?1:-1);
  if(UI.regF==='abertos')l=l.filter(r=>r.status!=='Concluído');
  if(UI.regF==='alta')l=l.filter(r=>r.prioridade==='Alta'&&r.status!=='Concluído');
  if(UI.regF==='concluidos')l=l.filter(r=>r.status==='Concluído');
  h+=`<div class="row"><button class="btn primary grow" data-act="risco">${ic('alert',20)} Registrar risco</button></div>`;
  h+=l.length?`<div class="stack">${l.map(r=>`<button class="item prio-${prioCls(r.prioridade)}" data-act="reg" data-id="${r.id}"><div class="row wrap"><span class="proto">${esc(r.protocolo)}</span>${pillPrio(r.prioridade)}${pillSt(r.status)}${r.fotoId?'<span class="tiny muted">com foto</span>':''}</div><div class="t">${esc(r.descricao)}</div><div class="small muted">${esc(r.setor)}${r.local?' · '+esc(r.local):''} · ${fmtD(r.criado)}</div></button>`).join('')}</div>`:empty('Nada por aqui','Nenhum registro neste filtro.');
  return h;
}
function formRegistro(mode){
  const insp=mode==='inspecao';
  openSheet(insp?'Nova inspeção':'Registrar risco',`
    ${field('Setor',sel('f-setor',SETORES,'','Selecione o setor'))}
    ${field('Local específico',`<input id="f-local" placeholder="Ex.: doca 2, lado esquerdo" autocomplete="off">`)}
    ${insp?field('Resultado da inspeção',seg('f-res',[['cond','Condição encontrada'],['ok','Sem alteração']],'cond')):''}
    <div id="f-cond" class="stack">
      ${field('Classificação',sel('f-classe',CLASSES.map(c=>[c[0],c[0]+' — '+c[1]]),'','Selecione'))}
      ${field('Descrição da situação',`<textarea id="f-desc" placeholder="O que você viu?"></textarea>`)}
      ${field('Prioridade',seg('f-prio',[['Baixa','Baixa'],['Média','Média'],['Alta','Alta','neg']],'Média','bad'))}
      ${field('Sugestão de providência',`<textarea id="f-sug" style="min-height:64px"></textarea>`)}
      ${photoField('a','Foto da situação')}
    </div>
    <div class="note">Para emergências, acione imediatamente os canais formais da empresa. Este registro não substitui a comunicação de risco nem o acionamento de emergência.</div>
    <button class="btn primary block" id="f-save">${insp?'Registrar inspeção':'Enviar registro'}</button>`,root=>{
    const showC=()=>{$('#f-cond').hidden=insp&&val('f-res')==='ok'};
    root.addEventListener('seg',showC);
    $('#f-save').addEventListener('click',async ev=>{
      const setor=val('f-setor'),ok=insp&&val('f-res')==='ok';
      if(!setor){toast('Selecione o setor.',true);return}
      if(!ok){if(!val('f-classe')){toast('Selecione a classificação.',true);return}if(!val('f-desc').trim()){toast('Descreva a situação.',true);return}}
      ev.target.disabled=true;const now=new Date().toISOString();let rid=null;
      if(!ok){
        const fid=P.a?await savePhoto(P.a):null;
        const r={id:uid(),protocolo:nextProto(),criado:now,autorId:EU,autorNome:euNome(),setor,local:val('f-local').trim(),classe:val('f-classe'),descricao:val('f-desc').trim(),prioridade:val('f-prio'),sugestao:val('f-sug').trim(),fotoId:fid,status:'Identificado',historico:[{status:'Identificado',em:now,por:euNome()}],origem:insp?'inspecao':'risco'};
        rid=r.id;await put('registros',r);
      }
      if(insp)await put('inspecoes',{id:uid(),data:now,membroId:EU,membroNome:euNome(),setor,local:val('f-local').trim(),resultado:ok?'ok':'cond',registroId:rid});
      closeSheet();toast(ok?'Inspeção registrada.':'Registro enviado.');
      if(!ok&&rid){const r=S.registros.find(x=>x.id===rid);if(r)toast('Protocolo '+r.protocolo+' criado.')}
    });
  });
}
function sheetReg(id){
  const r=S.registros.find(x=>x.id===id);if(!r)return;
  openSheet(r.protocolo,`
    <div class="row wrap">${pillPrio(r.prioridade)}${pillSt(r.status)}<span class="pill">${esc(r.classe)}</span></div>
    <dl class="kv"><dt>Setor</dt><dd>${esc(r.setor)}</dd><dt>Local</dt><dd>${esc(r.local||'—')}</dd><dt>Registrado</dt><dd>${fmtDT(r.criado)} por ${esc(r.autorNome||'—')}</dd></dl>
    <div><b>Situação</b><div>${esc(r.descricao)}</div></div>
    ${r.sugestao?`<div><b>Sugestão de providência</b><div>${esc(r.sugestao)}</div></div>`:''}
    ${r.fotoId?`<div><b>Antes</b><img class="foto" data-foto="${esc(r.fotoId)}" alt="Foto da situação"></div>`:''}
    ${r.fotoDepoisId?`<div><b>Depois (correção)</b><img class="foto" data-foto="${esc(r.fotoDepoisId)}" alt="Foto da correção"></div>`:''}
    <div><b>Andamento</b><ol class="tl" style="margin-top:8px">${(r.historico||[]).map(h=>`<li><div><b>${esc(h.status)}</b> <span class="small muted">${fmtDT(h.em)}${h.por?' · '+esc(h.por):''}</span>${h.nota?`<div class="small">${esc(h.nota)}</div>`:''}</div></li>`).join('')}</ol></div>
    <div class="stack">
      <button class="btn primary block" data-act="avancar" data-id="${r.id}">Atualizar andamento</button>
      ${r.acaoId&&S.acoes.some(a=>a.id===r.acaoId)?`<button class="btn block" data-act="acao" data-id="${r.acaoId}">Ver ação no plano</button>`:`<button class="btn block" data-act="reg2acao" data-id="${r.id}">Criar ação no plano</button>`}
      ${r.status==='Concluído'&&!r.fotoDepoisId?`<button class="btn block" data-act="avancar" data-id="${r.id}">Anexar foto da correção</button>`:''}
      ${canDel()?`<button class="btn danger block" data-act="delReg" data-id="${r.id}">Excluir registro</button>`:''}</div>`);
}
function sheetAvancar(id){
  const r=S.registros.find(x=>x.id===id);if(!r)return;
  const i=STATUS_REG.indexOf(r.status),nx=STATUS_REG[Math.min(i+1,STATUS_REG.length-1)];
  openSheet('Atualizar '+r.protocolo,`
    ${field('Novo status',sel('f-st',STATUS_REG,nx))}
    ${field('Observação',`<input id="f-nota" placeholder="Ex.: pedido aberto na manutenção" autocomplete="off">`)}
    ${photoField('d','Foto da correção (para concluir)')}
    <button class="btn primary block" id="f-save">Salvar</button>`,()=>{
    $('#f-save').addEventListener('click',async ev=>{
      ev.target.disabled=true;const st=val('f-st'),now=new Date().toISOString();
      const n=Object.assign({},r);
      if(P.d){const f=await savePhoto(P.d);if(f)n.fotoDepoisId=f}
      if(st!==r.status||val('f-nota').trim()||P.d)n.historico=(r.historico||[]).concat([{status:st,em:now,por:euNome(),nota:val('f-nota').trim()}]);
      n.status=st;if(st==='Concluído')n.concluidoEm=r.concluidoEm||now;else delete n.concluidoEm;
      await put('registros',n);
      if(st==='Concluído'&&n.acaoId){const a=S.acoes.find(x=>x.id===n.acaoId);if(a&&a.status!=='Concluído')await put('acoes',Object.assign({},a,{status:'Concluído',concluidoEm:now}))}
      toast('Andamento atualizado.');sheetReg(id);
    });
  });
}
async function reg2acao(id){
  const r=S.registros.find(x=>x.id===id);if(!r)return;
  const a={id:uid(),titulo:(r.classe+': '+r.descricao).slice(0,120),origem:'Registro',origemRef:r.id,responsavel:'',prazo:ymd(addDays(r.prioridade==='Alta'?7:r.prioridade==='Média'?15:30)),prioridade:r.prioridade,status:'Pendente',criado:new Date().toISOString()};
  await put('acoes',a);await put('registros',Object.assign({},r,{acaoId:a.id}));toast('Ação criada no plano.');sheetAcao(a.id);
}

/* --- Ações --- */
function vAcoes(){
  const F=[['todas','Todas'],['pendente','Pendentes'],['andamento','Em andamento'],['atrasada','Atrasadas'],['concluida','Concluídas']];
  let l=S.acoes.slice().sort((a,b)=>(a.prazo||'9')<(b.prazo||'9')?-1:1);
  const f=UI.acF;
  if(f==='pendente')l=l.filter(a=>a.status==='Pendente');if(f==='andamento')l=l.filter(a=>a.status==='Em andamento');
  if(f==='atrasada')l=l.filter(atrasada);if(f==='concluida')l=l.filter(a=>a.status==='Concluído');
  const tot=S.acoes.length,c=S.acoes.filter(a=>a.status==='Concluído').length,at=S.acoes.filter(atrasada).length;
  let h=`<div class="stats"><div class="stat"><b>${nm(tot)}</b><span>Ações no plano</span></div><div class="stat"><b>${nm(c)}</b><span>Concluídas</span></div><div class="stat${at?' hot':''}"><b>${nm(at)}</b><span>Atrasadas</span></div></div>
   <div class="chips">${F.map(x=>`<button class="chip ${f===x[0]?'on':''}" data-act="acF" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
   <button class="btn primary block" data-act="novaAcao">${ic('plus',20)} Nova ação</button>`;
  h+=l.length?`<div class="stack">${l.map(a=>`<button class="item prio-${prioCls(a.prioridade)}" data-act="acao" data-id="${a.id}"><div class="row wrap">${atrasada(a)?'<span class="pill alta">Atrasada</span>':''}${pillSt(a.status==='Pendente'?'Identificado':a.status).replace('Identificado','Pendente')}<span class="tiny muted">${esc(a.origem||'')}</span></div><div class="t">${esc(a.titulo)}</div><div class="small muted">${esc(a.responsavel||'Sem responsável')} · prazo ${fmtD(a.prazo)}</div></button>`).join('')}</div>`:empty('Nenhuma ação neste filtro','Ações nascem de inspeções, reuniões e sugestões, ou você cria direto aqui.');
  return h;
}
function sheetAcao(id){
  const novo=!id,a=novo?{id:uid(),titulo:'',origem:'Outra',responsavel:'',prazo:ymd(addDays(15)),prioridade:'Média',status:'Pendente'}:S.acoes.find(x=>x.id===id);if(!a)return;
  openSheet(novo?'Nova ação':'Ação',`
    ${field('O que precisa ser feito',`<textarea id="f-t">${esc(a.titulo)}</textarea>`)}
    ${field('Origem',sel('f-o',['Inspeção','Reunião','Sugestão','Registro','Outra'],a.origem))}
    ${field('Responsável (pessoa ou setor)',`<input id="f-r" list="dl-m" value="${esc(a.responsavel||'')}" autocomplete="off"><datalist id="dl-m">${S.membros.map(m=>`<option value="${esc(m.nome)}">`).join('')}</datalist>`)}
    ${field('Prazo',`<input id="f-p" type="date" value="${esc(a.prazo||'')}">`)}
    ${field('Prioridade',seg('f-pr',PRIOS.map(p=>[p,p]),a.prioridade))}
    ${field('Status',seg('f-s',[['Pendente','Pendente'],['Em andamento','Em andamento'],['Concluído','Concluído']],a.status))}
    ${photoField('e','Evidência (foto)',a.evidenciaFotoId)}
    <button class="btn primary block" id="f-save">Salvar</button>
    ${novo||!canDel()?'':`<button class="btn danger block" id="f-del">Excluir ação</button>`}`,()=>{
    $('#f-save').addEventListener('click',async ev=>{
      if(!val('f-t').trim()){toast('Descreva a ação.',true);return}
      ev.target.disabled=true;const n=Object.assign({},a,{titulo:val('f-t').trim(),origem:val('f-o'),responsavel:val('f-r').trim(),prazo:val('f-p'),prioridade:val('f-pr'),status:val('f-s')});
      if(!n.criado)n.criado=new Date().toISOString();
      if(P.e){const f=await savePhoto(P.e);if(f)n.evidenciaFotoId=f}
      if(n.status==='Concluído'&&!n.concluidoEm)n.concluidoEm=new Date().toISOString();if(n.status!=='Concluído')delete n.concluidoEm;
      await put('acoes',n);closeSheet();toast('Ação salva.');
    });
    const d=$('#f-del');if(d)d.addEventListener('click',async()=>{await del('acoes',a.id);closeSheet();toast('Ação excluída.')});
  });
}

/* --- Extintores --- */
function vExtintores(){
  const st=S.extintores.map(statusExt);
  const ok=st.filter(s=>s.k==='ok').length,nc=st.filter(s=>s.k==='nc').length,sv=st.filter(s=>s.k==='sem'||s.k==='venc').length;
  let h=`<div class="note">Acompanhamento visual feito pela CIPA. Não substitui as inspeções técnicas, manutenções e recargas exigidas para os equipamentos de combate a incêndio. O alerta de 30 dias é uma referência interna deste app.</div>
  <div class="stats"><div class="stat"><b>${nm(S.extintores.length)}</b><span>Extintores cadastrados</span></div><div class="stat"><b>${nm(ok)}</b><span>Conformes</span></div><div class="stat${nc?' hot':''}"><b>${nm(nc)}</b><span>Não conformes</span></div><div class="stat"><b>${nm(sv)}</b><span>Sem vistoria recente</span></div></div>
  <button class="btn primary block" data-act="novoExt">${ic('plus',20)} Cadastrar extintor</button>`;
  h+=S.extintores.length?`<div class="stack">${S.extintores.slice().sort((a,b)=>String(a.codigo).localeCompare(String(b.codigo),'pt-BR',{numeric:true})).map(e=>{const s=statusExt(e),v=ultimaVist(e);return `<button class="item" data-act="ext" data-id="${e.id}"><div class="row wrap"><span class="proto">${esc(e.codigo)}</span><span class="pill ${s.c}">${esc(s.t)}</span></div><div class="t">${esc(e.local||e.setor||'')}</div><div class="small muted">${esc(e.agente||'')} ${esc(e.capacidade||'')} · ${v?'última vistoria '+fmtD(v.em):'nunca vistoriado'}</div></button>`}).join('')}</div>`:empty('Nenhum extintor cadastrado','Cadastre cada extintor e use o QR Code para abrir a ficha pelo celular.');
  return h;
}
function sheetExtForm(id){
  const e=id?S.extintores.find(x=>x.id===id):{id:uid(),vistorias:[]};
  openSheet(id?'Editar extintor':'Cadastrar extintor',`
    ${field('Código de identificação',`<input id="f-cod" value="${esc(e.codigo||'')}" placeholder="EXT-001" autocomplete="off">`)}
    ${field('Número patrimonial ou interno',`<input id="f-pat" value="${esc(e.patrimonio||'')}" autocomplete="off">`)}
    ${field('Setor',sel('f-setor',SETORES,e.setor||'','Selecione'))}
    ${field('Localização',`<input id="f-loc" value="${esc(e.local||'')}" placeholder="Ex.: coluna C4, próximo à doca 1" autocomplete="off">`)}
    ${field('Tipo de agente extintor',sel('f-ag',AGENTES,e.agente||'Pó químico (PQS)'))}
    ${field('Capacidade',`<input id="f-cap" value="${esc(e.capacidade||'')}" placeholder="Ex.: 6 kg" autocomplete="off">`)}
    ${field('Observações',`<textarea id="f-obs" style="min-height:64px">${esc(e.obs||'')}</textarea>`)}
    ${photoField('x','Foto do equipamento',e.fotoId)}
    <button class="btn primary block" id="f-save">Salvar</button>
    ${id&&canDel()?`<button class="btn danger block" id="f-del">Excluir extintor</button>`:''}`,()=>{
    $('#f-save').addEventListener('click',async ev=>{
      if(!val('f-cod').trim()){toast('Informe o código do extintor.',true);return}
      ev.target.disabled=true;
      const n=Object.assign({},e,{codigo:val('f-cod').trim(),patrimonio:val('f-pat').trim(),setor:val('f-setor'),local:val('f-loc').trim(),agente:val('f-ag'),capacidade:val('f-cap').trim(),obs:val('f-obs').trim()});
      if(P.x){const f=await savePhoto(P.x);if(f)n.fotoId=f}
      await put('extintores',n);toast('Extintor salvo.');sheetExt(n.id);
    });
    const d=$('#f-del');if(d)d.addEventListener('click',async()=>{await del('extintores',e.id);closeSheet();toast('Extintor excluído.')});
  });
}
function extLink(id){return location.href.split('#')[0]+'#ext-'+id}
function sheetExt(id){
  const e=S.extintores.find(x=>x.id===id);if(!e)return;const s=statusExt(e);
  openSheet(e.codigo,`
    <div class="row wrap"><span class="pill ${s.c}">${esc(s.t)}</span></div>
    <dl class="kv"><dt>Patrimônio</dt><dd>${esc(e.patrimonio||'—')}</dd><dt>Setor</dt><dd>${esc(e.setor||'—')}</dd><dt>Local</dt><dd>${esc(e.local||'—')}</dd><dt>Agente</dt><dd>${esc(e.agente||'—')} ${esc(e.capacidade||'')}</dd><dt>Observações</dt><dd>${esc(e.obs||'—')}</dd></dl>
    ${e.fotoId?`<img class="foto" data-foto="${esc(e.fotoId)}" alt="Foto do extintor">`:''}
    <button class="btn primary block" data-act="vistoria" data-id="${e.id}">Registrar vistoria</button>
    <div><b>Histórico de vistorias</b>${(e.vistorias&&e.vistorias.length)?`<ol class="tl" style="margin-top:8px">${e.vistorias.slice().reverse().slice(0,12).map(v=>`<li><div><b>${v.ok?'Conforme':'Não conforme'}</b> <span class="small muted">${fmtDT(v.em)} · ${esc(v.por||'')}</span><div class="small">Lacre/pino: ${esc(v.lacre)} · Manômetro: ${esc(v.mano)} · Conservação: ${esc(v.cons)} · Acesso: ${esc(v.acesso)} · Sinalização: ${esc(v.sinal)}</div>${v.obs?`<div class="small">${esc(v.obs)}</div>`:''}</div></li>`).join('')}</ol>`:'<div class="small muted">Nenhuma vistoria registrada.</div>'}</div>
    <div><b>QR Code do extintor</b><div class="small muted" style="margin:4px 0 8px">Cole o QR no equipamento. Ao ler com a câmera do celular, a ficha abre direto aqui.</div><div class="qr" id="qrbox"></div><div class="row wrap" style="margin-top:8px"><button class="btn sm" data-act="copyLink" data-id="${e.id}">Copiar link da ficha</button><button class="btn sm" data-act="saveQR" data-id="${e.id}">${ic('down',16)} Baixar QR</button></div></div>
    <button class="btn block" data-act="editExt" data-id="${e.id}">Editar cadastro</button>`,()=>{
    const box=$('#qrbox');
    try{if(window.qrcode){const q=window.qrcode(0,'M');q.addData(extLink(e.id));q.make();box.innerHTML=q.createSvgTag(4,2)}else box.textContent='QR indisponível agora. Use “Copiar link da ficha”.'}catch(x){box.textContent='QR indisponível agora.'}
  });
}
function sheetVistoria(id){
  const e=S.extintores.find(x=>x.id===id);if(!e)return;
  const sn=(i,l)=>field(l,seg(i,[['Sim','Sim'],['Não','Não','neg']],'Sim','bad'));
  openSheet('Vistoria · '+e.codigo,`
    ${sn('f-lacre','Lacre e pino íntegros?')}
    ${field('Manômetro',seg('f-mano',[['Na faixa','Na faixa'],['Fora da faixa','Fora da faixa','neg'],['Não se aplica','Não se aplica']],'Na faixa','bad'))}
    ${field('Estado de conservação',seg('f-cons',[['Bom','Bom'],['Regular','Regular'],['Ruim','Ruim','neg']],'Bom','bad'))}
    ${sn('f-acesso','Acesso desobstruído?')}
    ${sn('f-sinal','Sinalização adequada?')}
    ${field('Observações',`<textarea id="f-obs" style="min-height:64px"></textarea>`)}
    ${photoField('v','Foto da vistoria')}
    <button class="btn primary block" id="f-save">Salvar vistoria</button>`,()=>{
    $('#f-save').addEventListener('click',async ev=>{
      ev.target.disabled=true;const now=new Date().toISOString();
      const v={em:now,por:euNome(),lacre:val('f-lacre'),mano:val('f-mano'),cons:val('f-cons'),acesso:val('f-acesso'),sinal:val('f-sinal'),obs:val('f-obs').trim()};
      v.ok=v.lacre==='Sim'&&v.mano!=='Fora da faixa'&&v.cons!=='Ruim'&&v.acesso==='Sim'&&v.sinal==='Sim';
      if(P.v){const f=await savePhoto(P.v);if(f)v.fotoId=f}
      await put('extintores',Object.assign({},e,{vistorias:(e.vistorias||[]).concat([v])}));
      if(!v.ok){
        const pend=[];if(v.lacre!=='Sim')pend.push('lacre/pino');if(v.mano==='Fora da faixa')pend.push('manômetro fora da faixa');if(v.cons==='Ruim')pend.push('conservação ruim');if(v.acesso!=='Sim')pend.push('acesso obstruído');if(v.sinal!=='Sim')pend.push('sinalização inadequada');
        await put('registros',{id:uid(),protocolo:nextProto(),criado:now,autorId:EU,autorNome:euNome(),setor:e.setor||'—',local:(e.codigo+(e.local?' · '+e.local:'')),classe:'Proteção coletiva',descricao:'Extintor '+e.codigo+' com pendência na vistoria: '+pend.join(', ')+'.',prioridade:'Alta',sugestao:'',fotoId:v.fotoId||null,status:'Identificado',historico:[{status:'Identificado',em:now,por:euNome()}],origem:'extintor'});
        toast('Vistoria salva. Pendência registrada em Registros.');
      }else toast('Vistoria salva.');
      sheetExt(id);
    });
  });
}

/* --- Reuniões --- */
function vReunioes(){
  const pr=proxReuniao(),me=EU;
  const prox=S.reunioes.filter(r=>!r.realizada&&r.data>=today()).sort((a,b)=>a.data<b.data?-1:1);
  const pass=S.reunioes.filter(r=>r.realizada||r.data<today()).sort((a,b)=>a.data<b.data?1:-1);
  let h=`<div class="row wrap"><button class="btn primary grow" data-act="novaReu">${ic('plus',20)} Nova reunião</button><button class="btn grow" data-act="calAnual">${ic('cal',20)} Gerar calendário anual</button></div>`;
  if(pr){const st=(pr.presencas||{})[me];h+=`<div class="card stack"><div class="row wrap"><span class="pill info">Próxima reunião</span><span class="pill">${esc(pr.tipo)}</span></div><h2>${fmtD(pr.data)} às ${esc(pr.hora||'')}</h2><div class="small muted">${esc(pr.local||'Local a definir')}</div>
    ${me?`<div class="seg" id="pres-seg">${[['Confirmou','Vou participar'],['Recusou','Não poderei']].map(o=>`<button type="button" class="${st===o[0]?'on':''}" data-act="presenca" data-id="${pr.id}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`:`<div class="small muted">Toque em “Quem é você?” no topo para confirmar presença.</div>`}
    <button class="btn block" data-act="reu" data-id="${pr.id}">Abrir pauta e participantes</button></div>`}
  const li=r=>`<button class="item" data-act="reu" data-id="${r.id}"><div class="row wrap"><span class="t">${fmtD(r.data)} · ${esc(r.hora||'')}</span><span class="pill ${r.realizada?'ok':''}">${r.realizada?'Realizada':'Agendada'}</span><span class="tiny muted">${esc(r.tipo)}</span></div><div class="small muted">${esc(r.local||'Local a definir')}${r.realizada&&r.presentes?' · '+r.presentes.length+' presentes':''}</div></button>`;
  h+=`<section><h2>Agendadas</h2>${prox.length?`<div class="stack">${prox.map(li).join('')}</div>`:empty('Nenhuma reunião agendada','Crie uma reunião ou gere o calendário anual.')}</section>`;
  if(pass.length)h+=`<section><h2>Histórico</h2><div class="stack">${pass.map(li).join('')}</div></section>`;
  return h;
}
function gerarPauta(){
  const L=['Leitura e aprovação da ata anterior'];
  const ab=abertos();
  if(ab.length){const alta=ab.filter(r=>r.prioridade==='Alta');L.push(`Condições de risco em aberto: ${ab.length}${alta.length?' ('+alta.length+' de prioridade alta)':''} — ${ab.slice(0,3).map(r=>r.protocolo).join(', ')}${ab.length>3?'…':''}`)}
  const at=S.acoes.filter(atrasada);if(at.length)L.push('Ações atrasadas no plano: '+at.length+' — '+at.slice(0,3).map(a=>a.titulo.slice(0,40)).join('; '));
  const pe=S.acoes.filter(a=>a.status!=='Concluído'&&!atrasada(a));if(pe.length)L.push('Acompanhamento das providências deliberadas: '+pe.length+' ação(ões) em andamento ou pendente(s)');
  const last=S.reunioes.filter(r=>r.realizada).sort((a,b)=>a.data<b.data?1:-1)[0];
  const ni=S.inspecoes.filter(i=>!last||String(i.data).slice(0,10)>last.data).length;if(ni)L.push('Inspeções realizadas desde a última reunião: '+ni);
  const sg=S.sugestoes.filter(s=>s.status==='Nova');if(sg.length)L.push('Sugestões dos colaboradores aguardando análise: '+sg.length);
  const ep=S.extintores.filter(e=>{const k=statusExt(e).k;return k==='nc'||k==='sem'||k==='venc'});if(ep.length)L.push('Extintores com pendência ou sem vistoria recente: '+ep.length);
  const cp=S.campanhas.filter(c=>!c.realizada&&c.data>=today());if(cp.length)L.push('Próximas campanhas e treinamentos: '+cp.slice(0,3).map(c=>c.tema).join('; '));
  L.push('Assuntos gerais');return L;
}
function sheetReu(id){
  const novo=!id,base=novo?{id:uid(),data:ymd(addDays(7)),hora:'09:00',local:'',tipo:'Ordinária',pauta:[],presencas:{},presentes:[],discutido:'',deliberacoes:[],realizada:false}:S.reunioes.find(x=>x.id===id);if(!base)return;
  const R=clean(base);
  const drawD=()=>{$('#dlist').innerHTML=R.deliberacoes.length?R.deliberacoes.map((d,i)=>`<div class="drow"><textarea data-d="texto" data-i="${i}" style="min-height:56px" placeholder="Deliberação">${esc(d.texto)}</textarea><div class="row wrap"><input data-d="responsavel" data-i="${i}" list="dl-m" value="${esc(d.responsavel||'')}" placeholder="Responsável" style="flex:2;min-width:120px"><input data-d="prazo" data-i="${i}" type="date" value="${esc(d.prazo||'')}" style="flex:1;min-width:130px"></div><div class="row">${d.acaoId?'<span class="pill ok">Ação criada</span>':''}<button type="button" class="btn sm danger" data-rm="${i}" style="margin-left:auto">Remover</button></div></div>`).join(''):'<div class="small muted">Nenhuma deliberação registrada.</div>'};
  openSheet(novo?'Nova reunião':'Reunião de '+fmtD(base.data),`
    <div class="row wrap"><div class="field grow">${`<label>Data</label><input id="f-d" type="date" value="${esc(base.data)}">`}</div><div class="field grow"><label>Horário</label><input id="f-h" type="time" value="${esc(base.hora||'')}"></div></div>
    ${field('Local',`<input id="f-l" value="${esc(base.local||'')}" placeholder="Sala de reuniões" autocomplete="off">`)}
    ${field('Tipo',seg('f-t',[['Ordinária','Ordinária'],['Extraordinária','Extraordinária']],base.tipo))}
    <div class="field"><label>Pauta (um item por linha)</label><textarea id="f-pauta" style="min-height:130px">${esc((base.pauta||[]).join('\n'))}</textarea><button type="button" class="btn sm" id="f-auto" style="align-self:flex-start">Gerar pauta automática</button><div class="tiny muted">Reúne pendências, ações atrasadas, inspeções, sugestões e extintores.</div></div>
    <div><b>Participantes</b>${ativos().length?ativos().map(m=>`<div class="pres"><span class="t" style="min-width:0;overflow-wrap:anywhere">${esc(m.nome)}<span class="tiny muted"> · ${esc(m.cargo)}</span></span><select data-pres="${m.id}" aria-label="Convite de ${esc(m.nome)}"><option value="">Convocado</option><option value="Confirmou"${(base.presencas||{})[m.id]==='Confirmou'?' selected':''}>Confirmou</option><option value="Recusou"${(base.presencas||{})[m.id]==='Recusou'?' selected':''}>Não vai</option></select><label class="row tiny" style="gap:6px"><input type="checkbox" data-pt="${m.id}"${(base.presentes||[]).includes(m.id)?' checked':''}>Presente</label></div>`).join(''):'<div class="small muted">Cadastre os membros em Cipeiros.</div>'}</div>
    ${field('Assuntos discutidos',`<textarea id="f-disc">${esc(base.discutido||'')}</textarea>`)}
    <div><b>Deliberações</b><datalist id="dl-m">${S.membros.map(m=>`<option value="${esc(m.nome)}">`).join('')}</datalist><div class="stack" id="dlist" style="margin:8px 0"></div><button type="button" class="btn sm" id="f-adddel">${ic('plus',16)} Adicionar deliberação</button><div class="tiny muted" style="margin-top:6px">Cada deliberação vira uma ação no plano ao salvar.</div></div>
    <button class="btn primary block" id="f-save">Salvar reunião</button>
    ${novo?'':`<button class="btn block" id="f-done">${base.realizada?'Reabrir reunião':'Salvar e marcar como realizada'}</button><button class="btn block" id="f-atapdf">${ic('down',18)} Exportar ata em PDF</button><button class="btn block" id="f-ata">${ic('down',18)} Exportar ata em texto (.txt)</button>${canDel()?`<button class="btn danger block" id="f-del">Excluir reunião</button>`:''}`}`,root=>{
    drawD();
    root.addEventListener('input',ev=>{const t=ev.target,i=t.dataset.i;if(t.dataset.d&&i!==undefined)R.deliberacoes[+i][t.dataset.d]=t.value});
    root.addEventListener('click',ev=>{const b=ev.target.closest('[data-rm]');if(b){R.deliberacoes.splice(+b.dataset.rm,1);drawD()}});
    $('#f-adddel').addEventListener('click',()=>{R.deliberacoes.push({texto:'',responsavel:'',prazo:ymd(addDays(15))});drawD()});
    $('#f-auto').addEventListener('click',()=>{$('#f-pauta').value=gerarPauta().join('\n');toast('Pauta gerada. Edite se precisar.')});
    const coletar=()=>{
      const n=Object.assign({},R,{data:val('f-d'),hora:val('f-h'),local:val('f-l').trim(),tipo:val('f-t'),pauta:val('f-pauta').split('\n').map(s=>s.trim()).filter(Boolean),discutido:val('f-disc').trim(),presencas:{},presentes:[]});
      $$('[data-pres]',root).forEach(s=>{if(s.value)n.presencas[s.dataset.pres]=s.value});
      $$('[data-pt]',root).forEach(c=>{if(c.checked)n.presentes.push(c.dataset.pt)});
      n.deliberacoes=R.deliberacoes.filter(d=>d.texto&&d.texto.trim());return n;
    };
    const salvar=async(real)=>{
      const n=coletar();if(!n.data){toast('Informe a data.',true);return false}
      if(real!==undefined)n.realizada=real;
      for(const d of n.deliberacoes){if(!d.acaoId){const a={id:uid(),titulo:d.texto.trim(),origem:'Reunião',origemRef:n.id,responsavel:d.responsavel||'',prazo:d.prazo||'',prioridade:'Média',status:'Pendente',criado:new Date().toISOString()};await put('acoes',a);d.acaoId=a.id}}
      await put('reunioes',n);return n;
    };
    $('#f-save').addEventListener('click',async ev=>{ev.target.disabled=true;const n=await salvar();if(n){closeSheet();toast('Reunião salva.')}else ev.target.disabled=false});
    const dn=$('#f-done');if(dn)dn.addEventListener('click',async ev=>{ev.target.disabled=true;const n=await salvar(!base.realizada);if(n){closeSheet();toast(n.realizada?'Reunião marcada como realizada.':'Reunião reaberta.')}else ev.target.disabled=false});
    const ap=$('#f-atapdf');if(ap)ap.addEventListener('click',()=>pdfAta(coletar()));
    const at=$('#f-ata');if(at)at.addEventListener('click',()=>{const n=coletar();baixar('Ata CIPA '+n.data+'.txt',ataTexto(n))});
    const dl=$('#f-del');if(dl)dl.addEventListener('click',async()=>{await del('reunioes',base.id);closeSheet();toast('Reunião excluída.')});
  });
}
function ataTexto(r){
  const nome=id=>{const m=S.membros.find(x=>x.id===id);return m?m.nome:'(membro removido)'};
  return ['MINALBA BRASIL - UNIDADE BELÉM/PA','ATA DE REUNIÃO '+r.tipo.toUpperCase()+' DA CIPA','Data: '+fmtD(r.data)+'  Horário: '+(r.hora||'')+'  Local: '+(r.local||''),'','PAUTA',...(r.pauta||[]).map((p,i)=>(i+1)+'. '+p),'','PRESENTES ('+(r.presentes||[]).length+')',...(r.presentes||[]).map(id=>'- '+nome(id)),'','ASSUNTOS DISCUTIDOS',r.discutido||'(sem registro)','','DELIBERAÇÕES',...((r.deliberacoes||[]).length?r.deliberacoes.map((d,i)=>(i+1)+'. '+d.texto+' | Responsável: '+(d.responsavel||'—')+' | Prazo: '+fmtD(d.prazo)):['(nenhuma)']),'','Assinaturas:','','______________________   ______________________','Presidente              Secretário'].join('\n');
}
function sheetCalAnual(){
  const y=new Date().getFullYear();
  openSheet('Calendário anual de reuniões',`
    <div class="note">Cria uma reunião ordinária por mês, no mesmo dia do mês. Ajuste cada uma depois, se precisar.</div>
    ${field('Ano',`<input id="f-y" type="number" value="${y}" min="2020" max="2100">`)}
    ${field('Dia do mês (1 a 28)',`<input id="f-dia" type="number" value="15" min="1" max="28">`)}
    ${field('Horário',`<input id="f-h" type="time" value="09:00">`)}
    ${field('Local',`<input id="f-l" placeholder="Sala de reuniões" autocomplete="off">`)}
    <button class="btn primary block" id="f-save">Criar 12 reuniões</button>`,()=>{
    $('#f-save').addEventListener('click',async ev=>{
      const yy=+val('f-y'),dd=Math.min(28,Math.max(1,+val('f-dia')||15));if(!yy){toast('Informe o ano.',true);return}
      ev.target.disabled=true;
      for(let m=0;m<12;m++){const data=yy+'-'+pad(m+1)+'-'+pad(dd);if(S.reunioes.some(r=>r.data===data&&r.tipo==='Ordinária'))continue;await put('reunioes',{id:uid(),data,hora:val('f-h'),local:val('f-l').trim(),tipo:'Ordinária',pauta:[],presencas:{},presentes:[],discutido:'',deliberacoes:[],realizada:false})}
      closeSheet();toast('Calendário criado.');
    });
  });
}

/* --- Sugestões --- */
function vSugestoes(){
  const l=S.sugestoes.slice().sort((a,b)=>a.criado<b.criado?1:-1);
  let h=`<div class="note">Canal para sugestões, condições inseguras e quase acidentes. O envio sem identificação depende dos procedimentos internos da empresa. Neste caso o nome não é gravado.</div><button class="btn primary block" data-act="novaSug">${ic('plus',20)} Enviar sugestão ou comunicação</button>`;
  h+=l.length?`<div class="stack">${l.map(s=>`<button class="item" data-act="sug" data-id="${s.id}"><div class="row wrap"><span class="pill info">${esc(s.tipo)}</span><span class="pill ${s.status==='Nova'?'media':s.status==='Atendida'?'ok':''}">${esc(s.status)}</span></div><div class="t">${esc(s.texto)}</div><div class="small muted">${s.anonima?'Anônimo':esc(s.autorNome||'')} · ${fmtD(s.criado)}${s.setor?' · '+esc(s.setor):''}</div></button>`).join('')}</div>`:empty('Nenhuma sugestão recebida','Compartilhe o link do app para os colaboradores enviarem.');
  return h;
}
function sheetSugForm(){
  openSheet('Nova sugestão',`
    ${field('Tipo',sel('f-tp',TIPOS_SUG,TIPOS_SUG[0]))}
    ${field('Setor (opcional)',sel('f-setor',SETORES,'','Não informar'))}
    ${field('O que você quer comunicar',`<textarea id="f-tx"></textarea>`)}
    <label class="row" style="gap:10px"><input type="checkbox" id="f-an"><span>Enviar sem identificação</span></label>
    <button class="btn primary block" id="f-save">Enviar</button>`,()=>{
    $('#f-save').addEventListener('click',async ev=>{
      if(!val('f-tx').trim()){toast('Escreva a sugestão.',true);return}
      ev.target.disabled=true;const an=$('#f-an').checked;
      const s={id:uid(),tipo:val('f-tp'),setor:val('f-setor'),texto:val('f-tx').trim(),anonima:an,criado:new Date().toISOString(),status:'Nova'};if(!an)s.autorNome=euNome();
      await put('sugestoes',s);closeSheet();toast('Sugestão enviada.');
    });
  });
}
function sheetSug(id){
  const s=S.sugestoes.find(x=>x.id===id);if(!s)return;
  openSheet(s.tipo,`
    <div>${esc(s.texto)}</div><dl class="kv"><dt>Enviada</dt><dd>${fmtDT(s.criado)}</dd><dt>Autor</dt><dd>${s.anonima?'Anônimo':esc(s.autorNome||'—')}</dd><dt>Setor</dt><dd>${esc(s.setor||'—')}</dd></dl>
    ${field('Situação',seg('f-st',['Nova','Em análise','Atendida','Arquivada'].map(x=>[x,x]),s.status))}
    <button class="btn primary block" id="f-save">Salvar situação</button>
    <button class="btn block" id="f-ac">Criar ação no plano</button>
    ${canDel()?`<button class="btn danger block" id="f-del">Excluir</button>`:''}`,()=>{
    $('#f-save').addEventListener('click',async()=>{await put('sugestoes',Object.assign({},s,{status:val('f-st')}));closeSheet();toast('Situação atualizada.')});
    $('#f-ac').addEventListener('click',async()=>{const a={id:uid(),titulo:s.texto.slice(0,120),origem:'Sugestão',origemRef:s.id,responsavel:'',prazo:ymd(addDays(30)),prioridade:'Média',status:'Pendente',criado:new Date().toISOString()};await put('acoes',a);await put('sugestoes',Object.assign({},s,{status:'Em análise'}));toast('Ação criada.');sheetAcao(a.id)});
    const dd=$('#f-del');if(dd)dd.addEventListener('click',async()=>{await del('sugestoes',s.id);closeSheet()});
  });
}

/* --- Campanhas e biblioteca --- */
function vCampanhas(){
  const prox=S.campanhas.filter(c=>!c.realizada&&c.data>=today()).sort((a,b)=>a.data<b.data?-1:1),pass=S.campanhas.filter(c=>c.realizada||c.data<today()).sort((a,b)=>a.data<b.data?1:-1);
  const li=c=>`<button class="item" data-act="camp" data-id="${c.id}"><div class="row wrap"><span class="pill info">${esc(c.tipo)}</span><span class="pill ${c.realizada?'ok':''}">${c.realizada?'Realizada':'Programada'}</span></div><div class="t">${esc(c.tema)}</div><div class="small muted">${fmtD(c.data)}${c.local?' · '+esc(c.local):''}${c.participantes?' · '+c.participantes.split('\n').filter(Boolean).length+' participantes':''}</div></button>`;
  let h=`<button class="btn primary block" data-act="novaCamp">${ic('plus',20)} Registrar campanha, DDS ou treinamento</button>
  <section><h2>Programadas</h2>${prox.length?`<div class="stack">${prox.map(li).join('')}</div>`:empty('Nada programado','Cadastre SIPAT, DDS, palestras e campanhas.')}</section>`;
  if(pass.length)h+=`<section><h2>Histórico</h2><div class="stack">${pass.map(li).join('')}</div></section>`;
  h+=`<section><h2>Biblioteca de normas</h2><div class="libs">${NRS.map(n=>`<a class="lib" href="${NR_URL}" target="_blank" rel="noopener"><b>${n[0]}</b><span class="small">${esc(n[1])}</span></a>`).join('')}</div><div class="note" style="margin-top:10px">Os links levam à página oficial das NRs. Confira sempre a versão vigente e as atividades aplicáveis à empresa.</div></section>`;
  return h;
}
function sheetCamp(id){
  const novo=!id,c=novo?{id:uid(),tipo:'DDS',tema:'',data:today(),local:'',materiais:'',participantes:'',realizada:false}:S.campanhas.find(x=>x.id===id);if(!c)return;
  openSheet(novo?'Nova atividade educativa':c.tema,`
    ${field('Tipo',sel('f-tp',TIPOS_CAMP,c.tipo))}
    ${field('Tema',`<input id="f-tm" value="${esc(c.tema)}" placeholder="Ex.: Uso correto de EPI" autocomplete="off">`)}
    <div class="row wrap"><div class="field grow"><label>Data</label><input id="f-d" type="date" value="${esc(c.data)}"></div><div class="field grow"><label>Local</label><input id="f-l" value="${esc(c.local||'')}" autocomplete="off"></div></div>
    ${field('Materiais educativos',`<textarea id="f-m" style="min-height:64px">${esc(c.materiais||'')}</textarea>`)}
    ${field('Lista de participantes (um nome por linha)',`<textarea id="f-pa">${esc(c.participantes||'')}</textarea>`)}
    ${field('Situação',seg('f-r',[['n','Programada'],['s','Realizada']],c.realizada?'s':'n'))}
    ${photoField('c','Foto da atividade',c.fotoId)}
    <button class="btn primary block" id="f-save">Salvar</button>${novo||!canDel()?'':`<button class="btn danger block" id="f-del">Excluir</button>`}`,()=>{
    $('#f-save').addEventListener('click',async ev=>{
      if(!val('f-tm').trim()){toast('Informe o tema.',true);return}
      ev.target.disabled=true;const n=Object.assign({},c,{tipo:val('f-tp'),tema:val('f-tm').trim(),data:val('f-d'),local:val('f-l').trim(),materiais:val('f-m').trim(),participantes:val('f-pa').trim(),realizada:val('f-r')==='s'});
      if(P.c){const f=await savePhoto(P.c);if(f)n.fotoId=f}
      await put('campanhas',n);closeSheet();toast('Atividade salva.');
    });
    const d=$('#f-del');if(d)d.addEventListener('click',async()=>{await del('campanhas',c.id);closeSheet()});
  });
}

/* --- Relatórios --- */
function range(){
  const n=new Date(),p=UI.period;
  if(p==='mes')return[ymd(new Date(n.getFullYear(),n.getMonth(),1)),'9'];
  if(p==='tri')return[ymd(addDays(-90)),'9'];
  if(p==='ano')return[n.getFullYear()+'-01-01',(n.getFullYear()+1)+'-01-01'];
  return['0','9'];
}
function indicadores(){
  const[a,b]=range(),inR=s=>{s=String(s||'').slice(0,10);return s>=a&&s<b};
  const insp=S.inspecoes.filter(x=>inR(x.data)),reg=S.registros.filter(x=>inR(x.criado));
  const acP=S.acoes.filter(x=>inR(x.prazo)),acC=acP.filter(x=>x.status==='Concluído');
  const reu=S.reunioes.filter(x=>x.realizada&&inR(x.data));
  const vist=new Set();S.extintores.forEach(e=>(e.vistorias||[]).forEach(v=>{if(inR(v.em))vist.add(e.id)}));
  const camp=S.campanhas.filter(x=>x.realizada&&inR(x.data));
  const setores={};reg.forEach(r=>setores[r.setor]=(setores[r.setor]||0)+1);
  const conc=S.registros.filter(r=>r.concluidoEm&&inR(r.concluidoEm));
  const tmed=conc.length?conc.reduce((s,r)=>s+(parseD(r.concluidoEm)-parseD(r.criado))/86400000,0)/conc.length:null;
  return{insp,reg,acP,acC,reu,vist,camp,setores:Object.entries(setores).sort((x,y)=>y[1]-x[1]),conc,tmed,part:participacao(reu)};
}
function vRelatorios(){
  const I=indicadores(),mx=I.setores.length?I.setores[0][1]:1;
  const pct=I.acP.length?Math.round(100*I.acC.length/I.acP.length)+'%':'—';
  const P_=[['mes','Mês atual'],['tri','90 dias'],['ano','Ano'],['tudo','Tudo']];
  let h=`<div class="chips">${P_.map(p=>`<button class="chip ${UI.period===p[0]?'on':''}" data-act="period" data-v="${p[0]}">${p[1]}</button>`).join('')}</div>
  <div class="stats">
   <div class="stat"><b>${nm(I.insp.length)}</b><span>Inspeções realizadas</span></div>
   <div class="stat"><b>${nm(I.reg.length)}</b><span>Condições identificadas</span></div>
   <div class="stat"><b>${nm(I.acC.length)}</b><span>Ações concluídas no prazo previsto do período</span></div>
   <div class="stat"><b>${pct}</b><span>Ações atendidas</span></div>
   <div class="stat"><b>${nm(I.reu.length)}</b><span>Reuniões realizadas</span></div>
   <div class="stat"><b>${I.part==null?'—':I.part+'%'}</b><span>Participação dos membros</span></div>
   <div class="stat"><b>${nm(I.vist.size)}</b><span>Extintores inspecionados</span></div>
   <div class="stat"><b>${nm(I.camp.length)}</b><span>Campanhas realizadas</span></div>
   <div class="stat"><b class="sm">${I.tmed==null?'—':I.tmed.toFixed(1).replace('.',',')+' dias'}</b><span>Tempo médio de atendimento</span></div></div>
  <section><h2>Evolução mensal</h2><div class="card">${chartSVG(monthSeries(6))}</div></section>
  <section><h2>Setores com mais registros</h2>${I.setores.length?`<div class="card bars">${I.setores.slice(0,6).map(s=>`<div class="bar"><span>${esc(s[0])}</span><span class="tr"><i style="width:${Math.round(100*s[1]/mx)}%"></i></span><b>${s[1]}</b></div>`).join('')}</div>`:empty('Sem registros no período')}</section>
  <section><h2>Exportar</h2><div class="stack">
   ${[['resumo','Relatório de desempenho',['pdf']],['insp','Inspeções realizadas',['pdf','csv']],['fotos','Relatório fotográfico',['pdf']],['reg','Condições identificadas',['csv']],['ext','Extintores e vistorias',['pdf','csv']],['acoes','Plano de ação',['pdf','csv']],['reu','Reuniões e presença',['csv']]].map(x=>`<div class="card row"><span class="grow t">${x[1]}</span>${x[2].map(f=>`<button class="btn sm" data-act="exp" data-v="${x[0]}" data-f="${f}">${f==='pdf'?'PDF':'Planilha'}</button>`).join('')}</div>`).join('')}</div>
   <div class="note" style="margin-top:10px">As planilhas abrem no Excel. A ata de cada reunião sai em PDF dentro da própria reunião.</div></section>`;
  return h;
}
/* ---------- PDF ---------- */
const T=s=>String(s==null?'':s).replace(/₂/g,'2').replace(/[^\u0000-ÿ–—‘’“”•…]/g,'?');
function newPDF(){
  const J=window.jspdf&&window.jspdf.jsPDF;
  if(!J){toast('O gerador de PDF não carregou. Atualize a página e tente de novo.',true);return null}
  const doc=new J({unit:'mm',format:'a4'}),W=210,H=297,M=15,CW=W-2*M;let y=0;
  const NAVY=[27,35,128],GREEN=[11,107,77],GREY=[85,102,93],INK=[18,34,27];
  const head=()=>{
    try{doc.addImage(LOGO,'PNG',M,9,27,8.94)}catch(e){}
    doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(...NAVY);doc.text(T('CIPA · Unidade Belém/PA'),W-M,13.5,{align:'right'});
    doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(...GREY);doc.text('Minalba Brasil',W-M,17.5,{align:'right'});
    doc.setDrawColor(...GREEN);doc.setLineWidth(.6);doc.line(M,21,W-M,21);y=28;
  };
  const need=h=>{if(y+h>H-18){doc.addPage();head()}};
  head();
  const o={
    doc,CW,M,need,
    gap(n){y+=n},
    title(t,sub){need(18);doc.setFont('helvetica','bold');doc.setFontSize(15);doc.setTextColor(...INK);doc.text(T(t),M,y);y+=6.5;if(sub){doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(...GREY);doc.text(T(sub),M,y);y+=6}y+=2},
    h2(t){need(16);y+=3;doc.setFont('helvetica','bold');doc.setFontSize(11);doc.setTextColor(...GREEN);doc.text(T(t),M,y);y+=2;doc.setDrawColor(200,210,204);doc.setLineWidth(.2);doc.line(M,y,W-M,y);y+=5},
    bold(t){need(6);doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(...INK);doc.text(T(t),M,y);y+=5},
    p(t,sz){const z=sz||10;doc.setFont('helvetica','normal');doc.setFontSize(z);doc.setTextColor(...INK);doc.splitTextToSize(T(t),CW).forEach(l=>{need(5);doc.text(l,M,y);y+=z*.46});y+=2},
    kv(list){doc.setFontSize(10);list.forEach(kv=>{const ls=doc.splitTextToSize(T(kv[1]||'—'),CW-34);need(ls.length*4.6+1);doc.setFont('helvetica','bold');doc.setTextColor(...INK);doc.text(T(kv[0]),M,y);doc.setFont('helvetica','normal');ls.forEach(l=>{doc.text(l,M+34,y);y+=4.6});y+=.6});y+=2},
    table(cols,rows){
      const hdr=()=>{need(10);doc.setFillColor(...GREEN);doc.rect(M,y-4.5,CW,7,'F');doc.setFont('helvetica','bold');doc.setFontSize(8.5);doc.setTextColor(255,255,255);let x=M;cols.forEach(c=>{doc.text(T(c.h),x+1.5,y);x+=c.w});y+=5.5};
      hdr();
      rows.forEach((r,ri)=>{
        doc.setFont('helvetica','normal');doc.setFontSize(8.5);
        const cells=r.map((c,i)=>doc.splitTextToSize(T(c==null||c===''?'—':c),cols[i].w-3));
        const h=Math.max.apply(null,cells.map(c=>c.length))*3.9+2.4;
        if(y+h>H-18){doc.addPage();head();hdr()}
        if(ri%2===0){doc.setFillColor(238,243,240);doc.rect(M,y-3.6,CW,h,'F')}
        doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(...INK);
        let x=M;cells.forEach((c,i)=>{c.forEach((l,li)=>doc.text(l,x+1.5,y+li*3.9));x+=cols[i].w});
        y+=h;
      });
      y+=3;
    },
    bar(label,v,mx){need(7);doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(...INK);doc.text(T(label).slice(0,40),M,y);doc.setFillColor(227,234,229);doc.rect(M+68,y-3.2,90,4,'F');doc.setFillColor(...GREEN);doc.rect(M+68,y-3.2,Math.max(.8,90*v/Math.max(mx,1)),4,'F');doc.text(String(v),M+162,y);y+=6.5},
    async img(url,w,maxH){const d=await new Promise(res=>{const i=new Image();i.onload=()=>res([i.width,i.height]);i.onerror=()=>res(null);i.src=url});if(!d)return null;let ww=w,hh=w*d[1]/d[0];if(hh>maxH){hh=maxH;ww=hh*d[0]/d[1]}return{url,w:ww,h:hh}},
    save(nome){const n=doc.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(...GREY);doc.text(T('Gerado em '+fmtDT(new Date().toISOString())+' · CIPA Ativa'),M,H-9);doc.text('Página '+i+' de '+n,W-M,H-9,{align:'right'})}return baixar(nome,doc.output('arraybuffer'))}
  };
  Object.defineProperty(o,'y',{get:()=>y,set:v=>{y=v}});
  return o;
}
function pdfAta(r){
  const p=newPDF();if(!p)return;
  const nome=id=>{const m=S.membros.find(x=>x.id===id);return m?m.nome:'(membro removido)'};
  const pres=r.presentes||[],doc=p.doc;
  p.title('Ata de reunião '+r.tipo.toLowerCase()+' da CIPA','Reunião de '+fmtD(r.data));
  p.kv([['Data',fmtD(r.data)],['Horário',r.hora||'—'],['Local',r.local||'—'],['Tipo',r.tipo]]);
  p.h2('Pauta');(r.pauta&&r.pauta.length?r.pauta:['(sem pauta registrada)']).forEach((x,i)=>p.p((r.pauta&&r.pauta.length?(i+1)+'. ':'')+x));
  p.h2('Presentes ('+pres.length+')');p.p(pres.length?pres.map(nome).join(', '):'(nenhuma presença registrada)');
  const aus=ativos().filter(m=>!pres.includes(m.id));
  if(r.realizada&&aus.length){p.h2('Ausentes');p.p(aus.map(m=>m.nome).join(', '))}
  p.h2('Assuntos discutidos');p.p(r.discutido||'(sem registro)');
  p.h2('Deliberações');
  if((r.deliberacoes||[]).length)p.table([{h:'Nº',w:10},{h:'Deliberação',w:98},{h:'Responsável',w:44},{h:'Prazo',w:28}],r.deliberacoes.map((d,i)=>[i+1,d.texto,d.responsavel,fmtD(d.prazo)]));else p.p('(nenhuma)');
  p.need(40);p.gap(18);
  const pr=S.membros.find(m=>m.cargo==='Presidente'),sc=S.membros.find(m=>m.cargo==='Secretário'),y0=p.y;
  doc.setDrawColor(60,60,60);doc.setLineWidth(.3);doc.line(20,y0,90,y0);doc.line(120,y0,190,y0);
  doc.setFont('helvetica','normal');doc.setTextColor(18,34,27);doc.setFontSize(9);doc.text(T(pr?pr.nome:'Presidente'),55,y0+5,{align:'center'});doc.text(T(sc?sc.nome:'Secretário'),155,y0+5,{align:'center'});
  doc.setFontSize(8);doc.text('Presidente',55,y0+9,{align:'center'});doc.text('Secretário',155,y0+9,{align:'center'});
  return p.save('Ata CIPA '+r.data+'.pdf');
}
async function pdfExport(k){
  const I=indicadores();
  const L={mes:'mês atual',tri:'últimos 90 dias',ano:'ano corrente',tudo:'todo o período'}[UI.period];
  const p=newPDF();if(!p)return;
  const sub='Período: '+L;
  if(k==='resumo'){
    p.title('Relatório de desempenho da CIPA',sub);
    const pct=I.acP.length?Math.round(100*I.acC.length/I.acP.length)+'%':'—';
    p.h2('Indicadores');
    p.table([{h:'Indicador',w:125},{h:'Resultado',w:55}],[['Inspeções realizadas',I.insp.length],['Condições identificadas',I.reg.length],['Condições ainda em aberto',abertos().length],['Ações com prazo no período',I.acP.length],['Ações concluídas',I.acC.length],['Percentual de ações atendidas',pct],['Reuniões realizadas',I.reu.length],['Participação média dos membros',I.part==null?'—':I.part+'%'],['Extintores inspecionados',I.vist.size],['Campanhas realizadas',I.camp.length],['Tempo médio de atendimento das providências',I.tmed==null?'—':I.tmed.toFixed(1).replace('.',',')+' dias']]);
    const ms=monthSeries(6);
    p.h2('Evolução mensal (últimos 6 meses)');
    p.table([{h:'Mês',w:60},{h:'Inspeções',w:60},{h:'Condições registradas',w:60}],ms.map(m=>[m.l+'/'+m.k.slice(0,4),m.a,m.b]));
    p.h2('Setores com mais registros');
    if(I.setores.length){const mx=I.setores[0][1];I.setores.slice(0,8).forEach(x=>p.bar(x[0],x[1],mx))}else p.p('Sem registros no período.');
    return p.save('Relatorio de desempenho CIPA.pdf');
  }
  if(k==='insp'){
    p.title('Relatório de inspeções',sub);
    const l=I.insp.slice().sort((a,b)=>a.data<b.data?1:-1);
    p.p('Total: '+l.length+' inspeções · '+l.filter(i=>i.resultado!=='ok').length+' com condição encontrada.');
    if(l.length)p.table([{h:'Data',w:30},{h:'Setor',w:55},{h:'Local',w:35},{h:'Resultado',w:30},{h:'Responsável',w:30}],l.map(i=>[fmtDT(i.data),i.setor,i.local,i.resultado==='ok'?'Sem alteração':'Condição encontrada',i.membroNome]));
    else p.p('Nenhuma inspeção no período.');
    return p.save('Relatorio de inspecoes CIPA.pdf');
  }
  if(k==='ext'){
    p.title('Relatório de extintores','Situação em '+fmtD(new Date().toISOString()));
    p.p('Acompanhamento visual feito pela CIPA. Não substitui as inspeções técnicas, manutenções e recargas exigidas.',9);
    if(S.extintores.length)p.table([{h:'Código',w:20},{h:'Local',w:46},{h:'Agente',w:34},{h:'Última vistoria',w:30},{h:'Situação',w:26},{h:'Observação',w:24}],S.extintores.slice().sort((a,b)=>String(a.codigo).localeCompare(String(b.codigo),'pt-BR',{numeric:true})).map(e=>{const v=ultimaVist(e);return[e.codigo,(e.local||'')+(e.setor?' ('+e.setor+')':''),(e.agente||'')+' '+(e.capacidade||''),v?fmtD(v.em):'Nunca',statusExt(e).t,v&&v.obs?v.obs:'']}));
    else p.p('Nenhum extintor cadastrado.');
    return p.save('Relatorio de extintores CIPA.pdf');
  }
  if(k==='acoes'){
    p.title('Plano de ação da CIPA','Posição em '+fmtD(new Date().toISOString()));
    const l=S.acoes.slice().sort((a,b)=>(a.prazo||'9')<(b.prazo||'9')?-1:1);
    p.p('Total: '+l.length+' · concluídas: '+l.filter(a=>a.status==='Concluído').length+' · atrasadas: '+l.filter(atrasada).length+'.');
    if(l.length)p.table([{h:'Ação',w:70},{h:'Origem',w:20},{h:'Responsável',w:32},{h:'Prazo',w:20},{h:'Prior.',w:15},{h:'Status',w:23}],l.map(a=>[a.titulo,a.origem,a.responsavel,fmtD(a.prazo),a.prioridade,atrasada(a)?a.status+' (atrasada)':a.status]));
    else p.p('Nenhuma ação cadastrada.');
    return p.save('Plano de acao CIPA.pdf');
  }
  if(k==='fotos'){
    p.title('Relatório fotográfico',sub);
    const regs=I.reg.slice().sort((a,b)=>a.criado<b.criado?1:-1),doc=p.doc;
    if(!regs.length)p.p('Nenhuma condição registrada no período.');
    toast('Montando o relatório com fotos…');
    for(const r of regs){
      const a=r.fotoId?await getPhoto(r.fotoId):null,b=r.fotoDepoisId?await getPhoto(r.fotoDepoisId):null;
      const ia=a?await p.img(a,84,62):null,ib=b?await p.img(b,84,62):null;
      const hh=Math.max(ia?ia.h:0,ib?ib.h:0);
      p.need(36+(hh?hh+8:0));
      p.bold(r.protocolo+' · '+r.setor+(r.local?' · '+r.local:''));
      p.p(r.classe+' · Prioridade '+r.prioridade+' · '+r.status+' · registrado em '+fmtD(r.criado),9);
      p.p(r.descricao,9.5);
      if(hh){const y0=p.y;doc.setFontSize(8);doc.setTextColor(85,102,93);
        if(ia){doc.text('Antes',15,y0+1);doc.addImage(ia.url,'JPEG',15,y0+3,ia.w,ia.h)}
        if(ib){doc.text('Depois (correção)',105,y0+1);doc.addImage(ib.url,'JPEG',105,y0+3,ib.w,ib.h)}
        p.y=y0+hh+7;
      }
      p.gap(4);
    }
    return p.save('Relatorio fotografico CIPA.pdf');
  }
}

/* --- Próxima gestão (processo eleitoral da CIPA, NR-5) --- */
const addDias=(s,n)=>{const d=parseD(s);d.setDate(d.getDate()+n);return ymd(d)};
const wdia=s=>parseD(s).getDay();
const utilAntes=s=>{let x=s;while(wdia(x)===0||wdia(x)===6)x=addDias(x,-1);return x};
const proxUtil=s=>{let x=addDias(s,1);while(wdia(x)===0||wdia(x)===6)x=addDias(x,1);return x};
const eleAtual=()=>S.eleicoes.slice().sort((a,b)=>a.fim<b.fim?1:-1)[0]||null;
const EMP='Minalba Brasil – Unidade Belém/PA';
const blank=(v,n)=>v?v:'_'.repeat(n||26);
function datasPadrao(F){
  const conv=utilAntes(addDias(F,-66)),insFim=addDias(conv,16);
  return{convocacao:conv,inscFim:insFim,relacao:proxUtil(insFim),eleicao:utilAntes(addDias(F,-35))};
}
function avisosE(E){
  const F=E.fim,d=E.datas,L=[];
  if(diasEntre(d.convocacao,F)<60)L.push('A convocação precisa sair com no mínimo 60 dias de antecedência do fim do mandato.');
  if(diasEntre(d.convocacao,d.inscFim)<15)L.push('O período de inscrição deve ter no mínimo 15 dias corridos.');
  if(diasEntre(d.eleicao,F)<30)L.push('A eleição precisa acontecer com no mínimo 30 dias de antecedência do fim do mandato.');
  if(d.eleicao<=d.inscFim)L.push('A eleição deve ser depois do fim das inscrições.');
  [['convocação',d.convocacao],['eleição',d.eleicao]].forEach(x=>{const w=wdia(x[1]);if(w===0||w===6)L.push('A data de '+x[0]+' cai em fim de semana. A votação deve ser em dia normal de trabalho.')});
  return L;
}
function etapasE(E){
  const F=E.fim,d=E.datas,posse=proxUtil(F),g=E.grau||'2',h={1:8,2:12,3:16,4:20}[g]||12;
  return[
   {k:'dim',t:'Conferir o dimensionamento da nova CIPA',p:addDias(d.convocacao,-10),tipo:'Sugestão',desc:'Número de membros conforme o Quadro I da NR-5 (empregados e grupo da atividade) e o grau de risco do estabelecimento. Informe as vagas em “Editar dados”.'},
   {k:'ce',t:'Constituir a comissão eleitoral',p:addDias(d.convocacao,-5),tipo:'Sugestão',desc:'Formada pelo presidente e pelo vice-presidente da CIPA, que organizam e acompanham o processo.'},
   {k:'conv',t:'Publicar o edital de convocação e abrir as inscrições',p:d.convocacao,tipo:'Norma',desc:'Convocar com no mínimo 60 dias de antecedência do fim do mandato, com o edital em local de fácil acesso (físico ou eletrônico).',doc:['edital']},
   {k:'sind',t:'Comunicar a convocação ao sindicato da categoria',p:d.convocacao,tipo:'Norma',desc:'Guarde a confirmação de entrega.',doc:['sindicato']},
   {k:'insc',t:'Encerrar as inscrições',p:d.inscFim,tipo:'Norma',desc:'Período mínimo de 15 dias corridos, com liberdade de inscrição a todos os empregados e comprovante para cada candidato.'},
   {k:'rel',t:'Publicar a relação dos empregados inscritos',p:d.relacao,tipo:'Norma',doc:['inscritos']},
   {k:'vot',t:'Realizar a votação',p:d.eleicao,tipo:'Norma',desc:'Voto secreto, em dia normal de trabalho e respeitando os turnos, até 30 dias antes do fim do mandato. Com participação abaixo de 50% não há apuração: prorrogue para o dia seguinte e avise o sindicato.',doc:['prorrog']},
   {k:'apu',t:'Apurar os votos e lavrar a ata de eleição e apuração',p:d.eleicao,tipo:'Norma',desc:'Os não eleitos entram na ata em ordem decrescente de votos. Em caso de empate vale o maior tempo de serviço no estabelecimento.',doc:['ataEleicao']},
   {k:'desig',t:'Designar os representantes do empregador',p:addDias(F,-7),tipo:'Sugestão',desc:'Titulares e suplentes indicados pela empresa, incluindo quem será o presidente.',acao:'designar'},
   {k:'posse',t:'Dar posse à nova gestão',p:posse,tipo:'Norma',desc:'Primeiro dia útil após o término do mandato anterior. Confira feriados locais.',doc:['ataPosse']},
   {k:'trein',t:'Treinar os membros da CIPA',p:addDias(posse,30),tipo:'Norma',desc:'O treinamento ocorre antes da posse. No primeiro mandato, o prazo máximo é de 30 dias após a posse. Carga mínima para o grau de risco '+g+': '+h+' horas, com no máximo 8 horas por dia. Treinamento feito há menos de 2 anos na mesma empresa pode ser aproveitado.'},
   {k:'ref',t:'Passar os novos membros para o app',p:posse,tipo:'Sugestão',desc:'Cria os eleitos e designados em Cipeiros e encerra a gestão anterior.',acao:'transferir'},
   {k:'reun',t:'Gerar o calendário de reuniões mensais da nova gestão',p:addDias(posse,7),tipo:'Norma',desc:'As reuniões ordinárias são mensais.',acao:'calAnual'},
   {k:'arq',t:'Arquivar a documentação da eleição',p:addDias(posse,10),tipo:'Norma',desc:'Guarde por no mínimo 5 anos, à disposição da inspeção do trabalho. Se o sindicato pedir, envie em até 10 dias.'}
  ].sort((a,b)=>a.p<b.p?-1:a.p>b.p?1:0);
}
function stEtapa(E,e){
  if((E.feitas||{})[e.k])return{t:'Concluída',c:'ok'};
  const d=diasEntre(today(),e.p);
  if(d<0)return{t:'Atrasada há '+(-d)+' d',c:'alta'};
  if(d===0)return{t:'Hoje',c:'media'};
  return{t:'Em '+d+' dias',c:d<=7?'media':''};
}
function eleicaoAlerta(){
  const E=eleAtual();if(!E||(E.feitas||{}).posse)return null;
  const e=etapasE(E).find(x=>!(E.feitas||{})[x.k]);if(!e)return null;
  const d=diasEntre(today(),e.p);
  if(d<0)return{c:'red',t:'Processo eleitoral da próxima CIPA: etapa atrasada — '+e.t+' (prazo '+fmtD(e.p)+').'};
  if(d<=14)return{c:'info',t:'Processo eleitoral da próxima CIPA: '+e.t+' até '+fmtD(e.p)+'.'};
  return null;
}
function quorum(E){
  const v=E.votacao||{},a=+v.aptos||0,n=x=>x!==undefined&&x!==null&&x!=='';
  if(!a)return{t:'Informe o total de empregados aptos a votar.',c:'media'};
  const p1=(+v.d1||0)/a;
  if(p1>=.5)return{ok:true,t:'Participação de '+Math.round(p1*100)+'% no 1º dia. Votação válida.',c:'ok'};
  if(!n(v.d2))return{prorrogar:true,t:'Participação de '+Math.round(p1*100)+'% (abaixo de 50%). Não há apuração: prorrogue a votação para o dia seguinte e comunique o sindicato.',c:'alta'};
  const p2=(+v.d2||0)/a;
  if(p2>=1/3)return{ok:true,t:'Participação acumulada de '+Math.round(p2*100)+'% após a prorrogação. Votação válida (mínimo de 1/3).',c:'ok'};
  if(!n(v.d3))return{prorrogar:true,t:'Participação acumulada de '+Math.round(p2*100)+'% (abaixo de 1/3). Prorrogue novamente e comunique o sindicato. Na nova prorrogação vale qualquer número de votantes.',c:'alta'};
  return{ok:true,t:'Votação válida após a segunda prorrogação, com qualquer número de votantes.',c:'ok'};
}
function resultadoE(E){
  const c=(E.candidatos||[]).filter(x=>x.votos!==undefined&&x.votos!==null&&x.votos!=='').map(x=>Object.assign({},x,{votos:+x.votos}));
  c.sort((a,b)=>b.votos-a.votos||((a.admissao||'9999')<(b.admissao||'9999')?-1:(a.admissao||'9999')>(b.admissao||'9999')?1:0));
  const nT=+E.vagasT||0,nS=+E.vagasS||0;
  const empateSemData=c.some((x,i)=>i>0&&c[i-1].votos===x.votos&&(!x.admissao||!c[i-1].admissao));
  return{ord:c,tit:c.slice(0,nT),sup:c.slice(nT,nT+nS),nao:c.slice(nT+nS),empateSemData};
}
function vEleicao(){
  const E=eleAtual();
  let h=`<div class="note">Segue a NR-5: convocação com 60 dias de antecedência, inscrição de no mínimo 15 dias corridos, eleição até 30 dias antes do fim do mandato e posse no primeiro dia útil após o término. Confira sempre o texto oficial vigente. <a href="${NR_URL}" target="_blank" rel="noopener" style="color:inherit">Abrir NRs no site do governo</a></div>`;
  if(!E)return h+`<div class="empty"><b>Nenhum processo eleitoral planejado</b>Informe quando termina o mandato atual e o app monta o calendário, os editais e as atas da próxima gestão.</div><button class="btn primary block" data-act="eleNova">${ic('plus',20)} Planejar a próxima eleição</button>`;
  const F=E.fim,dias=diasEntre(today(),F),q=quorum(E),R=resultadoE(E),et=etapasE(E),av=avisosE(E),feitas=E.feitas||{};
  const prox=et.find(x=>!feitas[x.k]);
  h+=`<div class="card stack"><div class="row wrap"><span class="pill info">Mandato atual</span><span class="pill ${dias<0?'':dias<=60?'media':'ok'}">${dias<0?'encerrado':'faltam '+dias+' dias'}</span></div>
   <h2>Termina em ${fmtD(F)}</h2><div class="small muted">Posse da próxima gestão: ${fmtD(proxUtil(F))} · grau de risco ${esc(E.grau||'—')} · vagas dos empregados: ${E.vagasT||0} titulares e ${E.vagasS||0} suplentes</div>
   ${prox?`<div class="banner ${diasEntre(today(),prox.p)<0?'red':'info'}">Próxima etapa: ${esc(prox.t)} · ${fmtD(prox.p)}</div>`:'<div class="banner info">Todas as etapas concluídas.</div>'}
   <button class="btn block" data-act="eleEdit">Editar dados e datas</button></div>`;
  if(av.length)h+=`<div class="banner red"><b>Atenção aos prazos da norma</b><ul style="margin:6px 0 0;padding-left:18px">${av.map(a=>`<li>${esc(a)}</li>`).join('')}</ul></div>`;
  h+=`<section><h2>Cronograma <small>${et.filter(x=>feitas[x.k]).length} de ${et.length} concluídas</small></h2><div class="stack">${et.map(e=>{const s=stEtapa(E,e),ok=!!feitas[e.k];return `<div class="card stack"><div class="row" style="align-items:flex-start"><button class="chip ${ok?'on':''}" data-act="etapa" data-k="${e.k}" aria-pressed="${ok}" aria-label="Marcar etapa como concluída">${ok?'Feito':'Marcar'}</button><div class="grow"><div class="t" style="font-weight:600">${esc(e.t)}</div><div class="row wrap" style="margin-top:4px"><span class="pill ${s.c}">${s.t}</span><span class="small muted">${fmtD(e.p)}</span><span class="pill ${e.tipo==='Norma'?'info':''}">${e.tipo==='Norma'?'Prazo da norma':'Sugestão interna'}</span></div></div></div>${e.desc?`<div class="small muted">${esc(e.desc)}</div>`:''}${(e.doc||e.acao)?`<div class="row wrap">${(e.doc||[]).map(k=>`<button class="btn sm" data-act="eledoc" data-k="${k}">${ic('down',16)} ${ELE_DOCS[k]}</button>`).join('')}${e.acao==='designar'?'<button class="btn sm" data-act="designar">Informar representantes</button>':''}${e.acao==='transferir'?'<button class="btn sm" data-act="transferir">Passar para Cipeiros</button>':''}${e.acao==='calAnual'?'<button class="btn sm" data-act="calAnual">Gerar calendário</button>':''}</div>`:''}</div>`}).join('')}</div></section>`;
  h+=`<section><h2>Candidatos <small>${(E.candidatos||[]).length} inscritos</small></h2>
   <div class="note" style="color:var(--on-bg-2)">Os inscritos têm garantia de emprego até a eleição. Para os eleitos, a vedação de dispensa arbitrária vai do registro da candidatura até um ano após o fim do mandato.</div>
   ${(E.candidatos||[]).length?`<div class="stack" style="margin-top:10px">${E.candidatos.map(c=>`<button class="item" data-act="cand" data-id="${c.id}"><div class="row"><span class="t grow">${esc(c.nome)}</span>${c.votos!==undefined&&c.votos!==null&&c.votos!==''?`<span class="pill ok">${c.votos} votos</span>`:''}</div><div class="small muted">${esc(c.setor||'')}${c.funcao?' · '+esc(c.funcao):''} · inscrito em ${fmtD(c.inscritoEm)}</div></button>`).join('')}</div>`:''}
   <div class="row wrap" style="margin-top:10px"><button class="btn primary grow" data-act="novoCand">${ic('plus',18)} Inscrever candidato</button><button class="btn grow" data-act="votacao">Registrar votação</button></div></section>`;
  if(R.ord.length||(E.votacao&&E.votacao.aptos)){
    h+=`<section><h2>Resultado da eleição</h2><div class="card stack"><div class="banner ${q.c==='ok'?'info':q.c==='alta'?'red':''}">${esc(q.t)}</div>
     ${R.empateSemData?'<div class="small" style="color:var(--alta)">Há empate sem data de admissão. Informe a data de admissão dos candidatos para aplicar o desempate por tempo de serviço.</div>':''}
     ${R.ord.length?`<div><b>Eleitos titulares (${R.tit.length} de ${E.vagasT||0})</b>${R.tit.map(c=>`<div class="small">${esc(c.nome)} · ${c.votos} votos</div>`).join('')||'<div class="small muted">—</div>'}</div><div><b>Suplentes (${R.sup.length} de ${E.vagasS||0})</b>${R.sup.map(c=>`<div class="small">${esc(c.nome)} · ${c.votos} votos</div>`).join('')||'<div class="small muted">—</div>'}</div>${R.nao.length?`<div><b>Não eleitos</b>${R.nao.map(c=>`<div class="small muted">${esc(c.nome)} · ${c.votos} votos</div>`).join('')}</div>`:''}`:''}</div></section>`;
  }
  const dsg=E.designados||{t:[],s:[]};
  h+=`<section><h2>Representantes do empregador</h2><div class="card stack">${(dsg.t.length||dsg.s.length)?`<div class="small"><b>Titulares:</b> ${esc(dsg.t.join(', ')||'—')}<br><b>Suplentes:</b> ${esc(dsg.s.join(', ')||'—')}</div>`:'<div class="small muted">Ainda não informados.</div>'}<button class="btn" data-act="designar">Informar representantes</button></div></section>
   <section><h2>Documentos do processo</h2><div class="stack">${Object.keys(ELE_DOCS).map(k=>`<button class="btn block" data-act="eledoc" data-k="${k}">${ic('down',18)} ${ELE_DOCS[k]} (PDF)</button>`).join('')}</div></section>`;
  if(canDel())h+=`<button class="btn danger block" data-act="eleDel">Excluir este processo eleitoral</button>`;
  return h;
}
const ELE_DOCS={edital:'Edital de convocação',sindicato:'Comunicado ao sindicato',inscritos:'Relação de inscritos',prorrog:'Comunicado de prorrogação',ataEleicao:'Ata de eleição e apuração',ataPosse:'Ata de posse'};
function sheetEleicao(){
  const E0=eleAtual(),novo=!E0||(E0.feitas||{}).posse,E=novo?{id:uid(),fim:'',grau:'2',vagasT:'',vagasS:'',datas:{},candidatos:[],feitas:{},votacao:{},designados:{t:[],s:[]}}:E0,d=E.datas||{};
  openSheet(novo?'Planejar a próxima eleição':'Dados do processo eleitoral',`
    ${field('Quando termina o mandato atual',`<input id="f-fim" type="date" value="${esc(E.fim)}">`)}
    ${field('Grau de risco do estabelecimento',seg('f-gr',[['1','1'],['2','2'],['3','3'],['4','4']],E.grau||'2'))}
    <div class="row wrap"><div class="field grow"><label>Vagas dos empregados: titulares</label><input id="f-vt" type="number" min="0" value="${esc(E.vagasT)}"></div><div class="field grow"><label>Suplentes</label><input id="f-vs" type="number" min="0" value="${esc(E.vagasS)}"></div></div>
    <div class="note">O número de membros vem do Quadro I da NR-5, conforme o total de empregados e o grupo da atividade.</div>
    ${field('Empregados aptos a votar (opcional agora)',`<input id="f-ap" type="number" min="0" value="${esc((E.votacao||{}).aptos||'')}">`)}
    ${field('Sindicato da categoria',`<input id="f-sin" value="${esc(E.sindicato||'')}" autocomplete="off">`)}
    ${field('Local das inscrições',`<input id="f-li" value="${esc(E.localInsc||'')}" placeholder="Ex.: sala do SESMT" autocomplete="off">`)}
    ${field('Local e horário da votação',`<input id="f-lv" value="${esc(E.localVot||'')}" placeholder="Ex.: refeitório, das 7h às 17h" autocomplete="off">`)}
    <div class="stack"><b>Datas do processo</b><button type="button" class="btn sm" id="f-calc" style="align-self:flex-start">Calcular datas pelo fim do mandato</button>
    ${field('Convocação e abertura das inscrições',`<input id="f-d1" type="date" value="${esc(d.convocacao||'')}">`)}
    ${field('Encerramento das inscrições',`<input id="f-d2" type="date" value="${esc(d.inscFim||'')}">`)}
    ${field('Divulgação dos inscritos',`<input id="f-d3" type="date" value="${esc(d.relacao||'')}">`)}
    ${field('Votação',`<input id="f-d4" type="date" value="${esc(d.eleicao||'')}">`)}</div>
    <button class="btn primary block" id="f-save">Salvar</button>`,()=>{
    $('#f-calc').addEventListener('click',()=>{const F=val('f-fim');if(!F){toast('Informe o fim do mandato.',true);return}const x=datasPadrao(F);$('#f-d1').value=x.convocacao;$('#f-d2').value=x.inscFim;$('#f-d3').value=x.relacao;$('#f-d4').value=x.eleicao});
    $('#f-save').addEventListener('click',async ev=>{
      const F=val('f-fim');if(!F){toast('Informe quando termina o mandato atual.',true);return}
      ev.target.disabled=true;const x=datasPadrao(F);
      const n=Object.assign({},E,{fim:F,grau:val('f-gr'),vagasT:val('f-vt'),vagasS:val('f-vs'),sindicato:val('f-sin').trim(),localInsc:val('f-li').trim(),localVot:val('f-lv').trim(),datas:{convocacao:val('f-d1')||x.convocacao,inscFim:val('f-d2')||x.inscFim,relacao:val('f-d3')||x.relacao,eleicao:val('f-d4')||x.eleicao},votacao:Object.assign({},E.votacao||{},{aptos:val('f-ap')})});
      await put('eleicoes',n);closeSheet();toast('Processo salvo.');
    });
  });
}
function sheetCand(id){
  const E=eleAtual();if(!E)return;
  const novo=!id,c=novo?{id:uid(),nome:'',setor:'',funcao:'',admissao:'',inscritoEm:today(),votos:''}:(E.candidatos||[]).find(x=>x.id===id);if(!c)return;
  openSheet(novo?'Inscrever candidato':c.nome,`
    ${field('Nome completo',`<input id="f-n" value="${esc(c.nome)}" list="dl-m" autocomplete="off"><datalist id="dl-m">${S.membros.map(m=>`<option value="${esc(m.nome)}">`).join('')}</datalist>`)}
    <div class="row wrap"><div class="field grow"><label>Setor</label><input id="f-s" value="${esc(c.setor||'')}" autocomplete="off"></div><div class="field grow"><label>Função</label><input id="f-f" value="${esc(c.funcao||'')}" autocomplete="off"></div></div>
    <div class="row wrap"><div class="field grow"><label>Data de admissão</label><input id="f-a" type="date" value="${esc(c.admissao||'')}"></div><div class="field grow"><label>Data da inscrição</label><input id="f-i" type="date" value="${esc(c.inscritoEm||'')}"></div></div>
    <div class="note">A data de admissão serve para o desempate: em caso de empate, assume quem tem mais tempo de serviço no estabelecimento.</div>
    <button class="btn primary block" id="f-save">Salvar</button>${novo||!canDel()?'':`<button class="btn danger block" id="f-del">Remover candidato</button>`}`,()=>{
    $('#f-save').addEventListener('click',async ev=>{
      if(!val('f-n').trim()){toast('Informe o nome.',true);return}
      ev.target.disabled=true;const n=Object.assign({},c,{nome:val('f-n').trim(),setor:val('f-s').trim(),funcao:val('f-f').trim(),admissao:val('f-a'),inscritoEm:val('f-i')});
      const l=(E.candidatos||[]).filter(x=>x.id!==c.id).concat([n]);
      await put('eleicoes',Object.assign({},E,{candidatos:l}));closeSheet();toast('Candidato salvo.');
    });
    const d=$('#f-del');if(d)d.addEventListener('click',async()=>{await put('eleicoes',Object.assign({},E,{candidatos:(E.candidatos||[]).filter(x=>x.id!==c.id)}));closeSheet()});
  });
}
function sheetVotacao(){
  const E=eleAtual();if(!E)return;const v=E.votacao||{};
  openSheet('Votação e apuração',`
    ${field('Empregados aptos a votar',`<input id="f-ap" type="number" min="0" value="${esc(v.aptos||'')}">`)}
    ${field('Votantes ao fim do 1º dia',`<input id="f-d1" type="number" min="0" value="${esc(v.d1||'')}">`)}
    ${field('Votantes acumulados ao fim do 2º dia (se houve prorrogação)',`<input id="f-d2" type="number" min="0" value="${esc(v.d2||'')}">`)}
    ${field('Votantes acumulados ao fim do 3º dia (se houve nova prorrogação)',`<input id="f-d3" type="number" min="0" value="${esc(v.d3||'')}">`)}
    <div class="note">Abaixo de 50% de participação não há apuração: a votação vai para o dia seguinte somando os votos já registrados, e vale com pelo menos 1/3 dos empregados. Se ainda ficar abaixo de 1/3, prorroga de novo e vale com qualquer número.</div>
    <div><b>Votos por candidato</b>${(E.candidatos||[]).length?(E.candidatos||[]).map(c=>`<div class="pres" style="grid-template-columns:1fr 90px"><span class="t" style="overflow-wrap:anywhere">${esc(c.nome)}</span><input type="number" min="0" data-voto="${c.id}" value="${esc(c.votos===undefined||c.votos===null?'':c.votos)}" aria-label="Votos de ${esc(c.nome)}"></div>`).join(''):'<div class="small muted">Inscreva os candidatos primeiro.</div>'}</div>
    <button class="btn primary block" id="f-save">Salvar</button>`,root=>{
    $('#f-save').addEventListener('click',async ev=>{
      ev.target.disabled=true;
      const cand=(E.candidatos||[]).map(c=>{const i=$(`[data-voto="${c.id}"]`,root);return Object.assign({},c,{votos:i&&i.value!==''?+i.value:''})});
      await put('eleicoes',Object.assign({},E,{candidatos:cand,votacao:{aptos:val('f-ap'),d1:val('f-d1'),d2:val('f-d2'),d3:val('f-d3')}}));closeSheet();toast('Votação registrada.');
    });
  });
}
function sheetDesignar(){
  const E=eleAtual();if(!E)return;const d=E.designados||{t:[],s:[]};
  openSheet('Representantes do empregador',`
    <div class="note">Titulares e suplentes indicados pela empresa. Escreva um nome por linha.</div>
    ${field('Titulares',`<textarea id="f-t">${esc(d.t.join('\n'))}</textarea>`)}
    ${field('Suplentes',`<textarea id="f-s">${esc(d.s.join('\n'))}</textarea>`)}
    <button class="btn primary block" id="f-save">Salvar</button>`,()=>{
    $('#f-save').addEventListener('click',async()=>{
      const l=id=>val(id).split('\n').map(x=>x.trim()).filter(Boolean);
      await put('eleicoes',Object.assign({},E,{designados:{t:l('f-t'),s:l('f-s')}}));closeSheet();toast('Representantes salvos.');
    });
  });
}
function sheetTransferir(){
  const E=eleAtual();if(!E)return;
  const R=resultadoE(E),dsg=E.designados||{t:[],s:[]};
  const novos=[].concat(R.tit.map(c=>({nome:c.nome,setor:c.setor,funcao:c.funcao,rep:'empregados',cargo:'Titular'})),R.sup.map(c=>({nome:c.nome,setor:c.setor,funcao:c.funcao,rep:'empregados',cargo:'Suplente'})),dsg.t.map(n=>({nome:n,rep:'empregador',cargo:'Titular'})),dsg.s.map(n=>({nome:n,rep:'empregador',cargo:'Suplente'})));
  const chave=n=>String(n).trim().toLowerCase(),set=new Set(novos.map(x=>chave(x.nome)));
  const sai=ativos().filter(m=>!set.has(chave(m.nome)));
  openSheet('Passar para a nova gestão',novos.length?`
    <div class="small muted">Serão cadastrados ou atualizados em Cipeiros:</div>
    <div class="stack">${novos.map(n=>`<div class="item" style="cursor:default"><div class="t">${esc(n.nome)}</div><div class="small muted">${n.cargo} · ${n.rep==='empregador'?'Empregador':'Empregados'}</div></div>`).join('')}</div>
    <label class="row" style="gap:10px"><input type="checkbox" id="f-enc" checked><span>Marcar como “Encerrado” os ${sai.length} membro(s) da gestão atual que não estão na nova lista</span></label>
    <div class="note">Presidente, vice-presidente e secretário da nova gestão você define depois, em Cipeiros.</div>
    <button class="btn primary block" id="f-save">Confirmar</button>`:`<div class="empty"><b>Nada para passar ainda</b>Registre a votação e informe os representantes do empregador.</div>`,()=>{
    const b=$('#f-save');if(!b)return;
    b.addEventListener('click',async ev=>{
      ev.target.disabled=true;
      for(const n of novos){const ex=S.membros.find(m=>chave(m.nome)===chave(n.nome));
        if(ex)await put('membros',Object.assign({},ex,{cargo:n.cargo,representacao:n.rep,situacao:'Ativo'}));
        else await put('membros',{id:uid(),nome:n.nome,setor:n.setor||'',funcao:n.funcao||'',representacao:n.rep,cargo:n.cargo,contato:'',situacao:'Ativo'})}
      if($('#f-enc').checked)for(const m of sai)await put('membros',Object.assign({},m,{situacao:'Encerrado'}));
      await put('eleicoes',Object.assign({},E,{feitas:Object.assign({},E.feitas||{},{ref:new Date().toISOString()})}));
      closeSheet();toast('Nova gestão cadastrada em Cipeiros.');
    });
  });
}
function sigs(p,lista){
  const doc=p.doc;p.need(30);p.gap(14);let y0=p.y;
  lista.forEach((n,i)=>{const col=i%2,x=col?120:20;if(i&&!col){p.need(22);p.gap(16);y0=p.y}
    doc.setDrawColor(60,60,60);doc.setLineWidth(.3);doc.line(x,y0,x+70,y0);doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(18,34,27);doc.text(T(n[0]),x+35,y0+5,{align:'center'});doc.setFontSize(8);doc.text(T(n[1]),x+35,y0+9,{align:'center'})});
  p.y=y0+14;
}
function pdfEle(k){
  const E=eleAtual();if(!E){toast('Planeje a eleição primeiro.',true);return}
  const p=newPDF();if(!p)return;
  const F=E.fim,d=E.datas,posse=proxUtil(F),R=resultadoE(E),Q=quorum(E),v=E.votacao||{},dsg=E.designados||{t:[],s:[]};
  const pr=S.membros.find(m=>m.cargo==='Presidente'),vp=S.membros.find(m=>m.cargo==='Vice-presidente');
  const ce=[[pr?pr.nome:'Presidente da CIPA','Presidente · Comissão Eleitoral'],[vp?vp.nome:'Vice-presidente da CIPA','Vice-presidente · Comissão Eleitoral']];
  const CIPA='Comissão Interna de Prevenção de Acidentes e de Assédio (CIPA)';
  if(k==='edital'){
    p.title('Edital de convocação de eleição da CIPA',EMP);
    p.p('A Comissão Eleitoral da '+EMP+', em cumprimento à Norma Regulamentadora nº 5 (NR-5), CONVOCA todos os empregados do estabelecimento para a eleição dos representantes dos empregados na '+CIPA+', para a gestão que se inicia após o término do mandato atual, em '+fmtD(F)+'.');
    p.h2('1. Vagas');p.p(blank(E.vagasT,3)+' titulares e '+blank(E.vagasS,3)+' suplentes, representantes dos empregados.');
    p.h2('2. Inscrições');p.p('De '+fmtD(d.convocacao)+' a '+fmtD(d.inscFim)+', no seguinte local: '+blank(E.localInsc)+'. A inscrição é livre a todos os empregados do estabelecimento e cada candidato recebe comprovante de inscrição.');
    p.h2('3. Garantia de emprego');p.p('Os empregados inscritos têm garantia de emprego até a eleição. Aos eleitos aplica-se a garantia prevista na NR-5 e na legislação.');
    p.h2('4. Relação dos inscritos');p.p('A relação dos empregados inscritos será publicada em '+fmtD(d.relacao)+', no mesmo local deste edital.');
    p.h2('5. Votação');p.p('Será realizada em '+fmtD(d.eleicao)+', em dia normal de trabalho, respeitados os turnos, no seguinte local e horário: '+blank(E.localVot)+'. O voto é secreto.');
    p.h2('6. Apuração');p.p('A apuração ocorrerá em horário normal de trabalho, com acompanhamento de representantes da empresa e dos empregados. Os candidatos podem acompanhar a apuração. Em caso de empate, assume o candidato com maior tempo de serviço no estabelecimento.');
    p.h2('7. Posse');p.p('A posse dos eleitos e dos representantes designados pelo empregador será no primeiro dia útil após o término do mandato atual, em '+fmtD(posse)+'.');
    p.gap(4);p.p('Belém/PA, '+fmtD(d.convocacao)+'.');sigs(p,ce);
    return p.save('Edital de convocacao CIPA.pdf');
  }
  if(k==='sindicato'){
    p.title('Comunicado de convocação de eleição da CIPA',EMP);
    p.p('Belém/PA, '+fmtD(d.convocacao)+'.');p.p('À\n'+blank(E.sindicato,40));
    p.p('Assunto: convocação de eleição para a '+CIPA+'.');
    p.p('Comunicamos que a '+EMP+' convocou a eleição dos representantes dos empregados na CIPA, conforme a NR-5. O mandato atual termina em '+fmtD(F)+'. Seguem as datas do processo:');
    p.kv([['Inscrições',fmtD(d.convocacao)+' a '+fmtD(d.inscFim)],['Relação de inscritos',fmtD(d.relacao)],['Votação',fmtD(d.eleicao)],['Posse',fmtD(posse)]]);
    p.p('Segue em anexo o edital de convocação. Solicitamos a confirmação de recebimento deste comunicado.');sigs(p,ce.slice(0,1));
    return p.save('Comunicado ao sindicato CIPA.pdf');
  }
  if(k==='inscritos'){
    p.title('Relação de empregados inscritos',EMP+' · eleição da CIPA');
    p.p('Divulgação em '+fmtD(d.relacao)+'. Inscrições de '+fmtD(d.convocacao)+' a '+fmtD(d.inscFim)+'.');
    const l=(E.candidatos||[]).slice().sort((a,b)=>String(a.nome).localeCompare(String(b.nome),'pt-BR'));
    if(l.length)p.table([{h:'Nº',w:10},{h:'Candidato',w:75},{h:'Setor',w:45},{h:'Função',w:30},{h:'Inscrição',w:20}],l.map((c,i)=>[i+1,c.nome,c.setor,c.funcao,fmtD(c.inscritoEm)]));else p.p('Nenhum candidato inscrito até o momento.');
    sigs(p,ce);return p.save('Relacao de inscritos CIPA.pdf');
  }
  if(k==='prorrog'){
    const dia=addDias(d.eleicao,1);
    p.title('Comunicado de prorrogação da votação',EMP+' · eleição da CIPA');
    p.p('Belém/PA, '+fmtD(d.eleicao)+'.');p.p('À\n'+blank(E.sindicato,40));
    p.p('Comunicamos que a participação na votação para a '+CIPA+' ficou abaixo do mínimo exigido pela NR-5 para a apuração. Por isso, a votação fica prorrogada para o dia seguinte ('+fmtD(dia)+'), somando-se os votos já registrados.');
    p.kv([['Empregados aptos',v.aptos||'—'],['Votantes no 1º dia',v.d1||'—'],['Local e horário',blank(E.localVot)]]);
    sigs(p,ce);return p.save('Comunicado de prorrogacao CIPA.pdf');
  }
  if(k==='ataEleicao'){
    p.title('Ata de eleição e apuração',EMP+' · eleição da CIPA');
    p.p('Aos '+fmtD(d.eleicao)+', realizou-se a eleição dos representantes dos empregados na '+CIPA+', por voto secreto, conforme o edital de convocação e a NR-5.');
    p.kv([['Empregados aptos',v.aptos||'—'],['Votantes (1º dia)',v.d1||'—'],['Acumulado (2º dia)',v.d2||'—'],['Acumulado (3º dia)',v.d3||'—'],['Quórum',Q.t]]);
    p.h2('Resultado');
    const ord=R.ord;
    if(ord.length)p.table([{h:'Pos.',w:12},{h:'Candidato',w:90},{h:'Votos',w:25},{h:'Condição',w:53}],ord.map((c,i)=>[i+1,c.nome,c.votos,i<R.tit.length?'Titular':i<R.tit.length+R.sup.length?'Suplente':'Não eleito']));else p.p('Votos ainda não registrados.');
    p.p('Os candidatos não eleitos constam da relação acima em ordem decrescente de votos. Em caso de empate, assume o candidato com maior tempo de serviço no estabelecimento.',9);
    sigs(p,ce);return p.save('Ata de eleicao e apuracao CIPA.pdf');
  }
  if(k==='ataPosse'){
    p.title('Ata de posse da CIPA',EMP);
    p.p('Aos '+fmtD(posse)+', primeiro dia útil após o término do mandato anterior ('+fmtD(F)+'), tomam posse os membros da '+CIPA+' relacionados abaixo, eleitos pelos empregados ou designados pelo empregador.');
    const rows=[].concat(R.tit.map(c=>[c.nome,'Empregados','Titular',' \n ']),R.sup.map(c=>[c.nome,'Empregados','Suplente',' \n ']),dsg.t.map(n=>[n,'Empregador','Titular',' \n ']),dsg.s.map(n=>[n,'Empregador','Suplente',' \n ']));
    if(rows.length)p.table([{h:'Nome',w:62},{h:'Representação',w:28},{h:'Condição',w:25},{h:'Assinatura',w:65}],rows);else p.p('Registre a votação e os representantes do empregador para preencher esta ata.');
    p.p('Cópias desta ata e da ata de eleição devem ser fornecidas aos membros titulares e suplentes.',9);
    sigs(p,ce);return p.save('Ata de posse CIPA.pdf');
  }
}

const csv=rows=>'﻿'+rows.map(r=>r.map(c=>'"'+String(c==null?'':c).replace(/"/g,'""')+'"').join(';')).join('\r\n');
async function baixar(nome,conteudo){
  if(!DL){toast('Download indisponível nesta tela.',true);return}
  try{await DL.save({filename:nome,data:conteudo})}catch(e){if(!e||e.code!=='cancelled')toast('O arquivo não foi salvo.',true)}
}
function exportar(k,f){
  if(f==='pdf')return pdfExport(k);
  const I=indicadores(),mm=id=>{const m=S.membros.find(x=>x.id===id);return m?m.nome:''};
  if(k==='insp')return baixar('Inspecoes CIPA.csv',csv([['Data','Setor','Local','Resultado','Responsável']].concat(I.insp.map(i=>[fmtDT(i.data),i.setor,i.local,i.resultado==='ok'?'Sem alteração':'Condição encontrada',i.membroNome]))));
  if(k==='reg')return baixar('Condicoes CIPA.csv',csv([['Protocolo','Data','Setor','Local','Classificação','Descrição','Prioridade','Status','Sugestão','Registrado por','Foto antes','Foto depois','Concluído em']].concat(I.reg.map(r=>[r.protocolo,fmtDT(r.criado),r.setor,r.local,r.classe,r.descricao,r.prioridade,r.status,r.sugestao,r.autorNome,r.fotoId?'sim':'não',r.fotoDepoisId?'sim':'não',r.concluidoEm?fmtDT(r.concluidoEm):'']))));
  if(k==='ext'){const rows=[['Código','Patrimônio','Setor','Local','Agente','Capacidade','Data da vistoria','Responsável','Lacre/pino','Manômetro','Conservação','Acesso','Sinalização','Conforme','Observações']];S.extintores.forEach(e=>{if(!(e.vistorias||[]).length)rows.push([e.codigo,e.patrimonio,e.setor,e.local,e.agente,e.capacidade,'','','','','','','','','Sem vistoria']);(e.vistorias||[]).forEach(v=>rows.push([e.codigo,e.patrimonio,e.setor,e.local,e.agente,e.capacidade,fmtDT(v.em),v.por,v.lacre,v.mano,v.cons,v.acesso,v.sinal,v.ok?'Sim':'Não',v.obs]))});return baixar('Extintores CIPA.csv',csv(rows))}
  if(k==='acoes')return baixar('Plano de acao CIPA.csv',csv([['Ação','Origem','Responsável','Prazo','Prioridade','Status','Atrasada']].concat(S.acoes.map(a=>[a.titulo,a.origem,a.responsavel,fmtD(a.prazo),a.prioridade,a.status,atrasada(a)?'Sim':'Não']))));
  if(k==='reu')return baixar('Reunioes CIPA.csv',csv([['Data','Horário','Tipo','Local','Realizada','Presentes','Participação (%)']].concat(S.reunioes.slice().sort((a,b)=>a.data<b.data?-1:1).map(r=>[fmtD(r.data),r.hora,r.tipo,r.local,r.realizada?'Sim':'Não',(r.presentes||[]).map(mm).join(', '),r.realizada?Math.round(100*(r.presentes||[]).length/Math.max(ativos().length,1)):'']))));
  const L={mes:'mês atual',tri:'últimos 90 dias',ano:'ano corrente',tudo:'todo o período'}[UI.period];
  return baixar('Relatorio CIPA.txt',['MINALBA BRASIL - UNIDADE BELÉM/PA','RELATÓRIO DE DESEMPENHO DA CIPA','Período: '+L+' · gerado em '+fmtDT(new Date().toISOString()),'','Inspeções realizadas: '+I.insp.length,'Condições identificadas: '+I.reg.length,'Ações com prazo no período: '+I.acP.length+' (concluídas: '+I.acC.length+')','Reuniões realizadas: '+I.reu.length,'Participação média: '+(I.part==null?'—':I.part+'%'),'Extintores inspecionados: '+I.vist.size,'Campanhas realizadas: '+I.camp.length,'Tempo médio de atendimento: '+(I.tmed==null?'—':I.tmed.toFixed(1)+' dias'),'','Setores com mais registros:',...I.setores.slice(0,8).map(s=>'- '+s[0]+': '+s[1])].join('\n'));
}

/* --- Membros --- */
function vMembros(){
  const real=S.reunioes.filter(r=>r.realizada).length;
  let h=`<button class="btn primary block" data-act="novoMembro">${ic('plus',20)} Cadastrar membro</button>`;
  if(!S.membros.length)return h+empty('Nenhum membro cadastrado','Cadastre presidente, vice, titulares e suplentes conforme a composição oficial.');
  CARGOS.forEach(c=>{
    const l=S.membros.filter(m=>(m.cargo||'Titular')===c);if(!l.length)return;
    h+=`<section><h2>${c==='Titular'?'Titulares':c==='Suplente'?'Suplentes':c}<small>${l.length}</small></h2><div class="stack">${l.map(m=>{const pres=S.reunioes.filter(r=>r.realizada&&(r.presentes||[]).includes(m.id)).length;return `<button class="item" data-act="membro" data-id="${m.id}"><div class="row"><span class="av lg">${m.foto?`<img src="${m.foto}" alt="">`:esc(iniciais(m.nome))}</span><div class="grow"><div class="t">${esc(m.nome)}${m.id===EU?' <span class="pill ok">você</span>':''}</div><div class="small muted">${esc(m.funcao||'')}${m.setor?' · '+esc(m.setor):''}</div><div class="row wrap" style="margin-top:4px"><span class="pill">${m.representacao==='empregador'?'Empregador':'Empregados'}</span>${m.userId?'<span class="pill ok">acesso vinculado</span>':''}${m.situacao&&m.situacao!=='Ativo'?`<span class="pill media">${esc(m.situacao)}</span>`:''}<span class="tiny muted">${pres} de ${real} reuniões</span></div></div></div></button>`}).join('')}</div></section>`;
  });
  return h;
}
function sheetMembro(id){
  const novo=!id,m=novo?{id:uid(),nome:'',setor:'',funcao:'',representacao:'empregados',cargo:'Titular',contato:'',situacao:'Ativo'}:S.membros.find(x=>x.id===id);if(!m)return;
  openSheet(novo?'Novo membro':m.nome,`
    ${field('Nome completo',`<input id="f-n" value="${esc(m.nome)}" autocomplete="off">`)}
    ${photoField('av','Foto de identificação')}
    <div class="row wrap"><div class="field grow"><label>Setor</label><input id="f-s" value="${esc(m.setor||'')}" list="dl-set" autocomplete="off"><datalist id="dl-set">${SETORES.map(s=>`<option value="${esc(s)}">`).join('')}</datalist></div><div class="field grow"><label>Função na empresa</label><input id="f-f" value="${esc(m.funcao||'')}" autocomplete="off"></div></div>
    ${field('Representação',seg('f-rep',[['empregados','Empregados'],['empregador','Empregador']],m.representacao))}
    ${field('Cargo na comissão',sel('f-c',CARGOS,m.cargo))}
    ${field('Telefone ou e-mail corporativo',`<input id="f-ct" value="${esc(m.contato||'')}" autocomplete="off">`)}
    ${field('Situação na gestão',sel('f-sit',['Ativo','Afastado','Encerrado'],m.situacao||'Ativo'))}
    ${novo&&UID&&!EU?field('Este cadastro é meu?',seg('f-meu',[['s','Sim, vincular ao meu acesso'],['n','Não, é de outra pessoa']],'s')):''}
    <button class="btn primary block" id="f-save">Salvar</button>
    ${novo?'':`${UID?'':`<button class="btn block" id="f-eu">Sou eu neste aparelho</button>`}${UID&&m.userId&&ISADMIN?`<button class="btn block" id="f-unl">Desvincular acesso deste membro</button>`:''}${canDel()?`<button class="btn danger block" id="f-del">Excluir membro</button>`:''}`}`,()=>{
    $('#f-save').addEventListener('click',async ev=>{
      if(!val('f-n').trim()){toast('Informe o nome.',true);return}
      ev.target.disabled=true;const n=Object.assign({},m,{nome:val('f-n').trim(),setor:val('f-s').trim(),funcao:val('f-f').trim(),representacao:val('f-rep'),cargo:val('f-c'),contato:val('f-ct').trim(),situacao:val('f-sit')});
      if(P.av)n.foto=P.av;
      if(novo&&UID&&!EU&&val('f-meu')==='s')n.userId=UID;
      await put('membros',n);if(novo&&!EU&&!UID)setEU(n.id);closeSheet();toast('Membro salvo.');
    });
    const e=$('#f-eu');if(e)e.addEventListener('click',()=>{setEU(m.id);closeSheet();toast('Pronto, você está identificado.')});
    const ul=$('#f-unl');if(ul)ul.addEventListener('click',async()=>{const o=Object.assign({},m);delete o.userId;await put('membros',o);closeSheet();toast('Acesso desvinculado.')});
    const d=$('#f-del');if(d)d.addEventListener('click',async()=>{await del('membros',m.id);if(EU===m.id)setEU('');closeSheet()});
  });
}
function setEU(id){EU=id;try{localStorage.setItem('cipa.eu',id)}catch(e){}scheduleRender()}
function sheetQuem(){
  if(!UID){
    openSheet('Quem é você?',S.membros.length?`<div class="small muted">Seu nome fica registrado nas inspeções, vistorias e registros que você fizer neste aparelho.</div><div class="stack">${S.membros.map(m=>`<button class="item" data-act="eu" data-id="${m.id}"><div class="row"><span class="av">${m.foto?`<img src="${m.foto}" alt="">`:esc(iniciais(m.nome))}</span><div class="grow"><div class="t">${esc(m.nome)}</div><div class="small muted">${esc(m.cargo)}</div></div>${m.id===EU?'<span class="pill ok">você</span>':''}</div></button>`).join('')}</div><button class="btn block" data-act="novoMembro">Meu nome não está na lista</button>`:`<div class="empty"><b>Nenhum membro cadastrado</b>Cadastre a comissão primeiro.</div><button class="btn primary block" data-act="novoMembro">Cadastrar membro</button>`);
    return;
  }
  const me=eu(),livres=S.membros.filter(m=>!m.userId&&m.id!==EU);
  openSheet(me?'Seu acesso':'Vincular meu acesso',
    (me?`<div class="card"><div class="row"><span class="av lg">${me.foto?`<img src="${me.foto}" alt="">`:esc(iniciais(me.nome))}</span><div class="grow"><div class="t">${esc(me.nome)}</div><div class="small muted">${esc(me.cargo)} · acesso vinculado à sua conta</div></div></div></div>`:`<div class="small muted">Escolha o seu nome. O vínculo fica ligado à sua conta e vale em qualquer aparelho. Cada nome só pode ser vinculado a uma pessoa.</div>`)+
    ((!me||ISADMIN)?(livres.length?`<div class="stack">${me?'<div class="small muted">Como editor, você pode trocar o vínculo:</div>':''}${livres.map(m=>`<button class="item" data-act="eu" data-id="${m.id}"><div class="row"><span class="av">${m.foto?`<img src="${m.foto}" alt="">`:esc(iniciais(m.nome))}</span><div class="grow"><div class="t">${esc(m.nome)}</div><div class="small muted">${esc(m.cargo)}</div></div>${ic('right',18)}</div></button>`).join('')}</div>`:(me?'':'<div class="small muted">Todos os nomes cadastrados já estão vinculados a alguém.</div>')):'')+
    (!me?`<button class="btn block" data-act="novoMembro">Meu nome não está na lista</button>`:''));
}
async function claim(id){
  const m=S.membros.find(x=>x.id===id);if(!m)return;
  if(m.userId&&m.userId!==UID){toast('Este nome já está vinculado a outra pessoa.',true);return}
  const old=EU&&EU!==id?S.membros.find(x=>x.id===EU):null;
  if(old&&!ISADMIN){toast('Seu acesso já está vinculado a '+old.nome+'.',true);return}
  if(old){const o=Object.assign({},old);delete o.userId;await put('membros',o)}
  await put('membros',Object.assign({},m,{userId:UID}));closeSheet();toast('Acesso vinculado a '+m.nome+'.');
}
/* --- Mais --- */
function vMais(){
  const L=[['extintores','fire','Extintores','Fichas, vistorias e QR Code'],['reunioes','cal','Reuniões','Calendário, pauta, presença e ata'],['sugestoes','bulb','Sugestões','Canal dos colaboradores'],['campanhas','mega','Campanhas e normas','SIPAT, DDS, palestras e biblioteca de NRs'],['relatorios','chart','Relatórios','Indicadores e exportação'],['eleicao','check','Próxima gestão','Eleição, editais, atas e prazos da NR-5'],['membros','users','Cipeiros','Composição da comissão']];
  const ex=COLS.some(c=>S[c].some(x=>x.exemplo));
  return `<div class="stack">${L.map(l=>`<a class="item" href="#${l[0]}" style="text-decoration:none;color:inherit"><div class="row"><span class="tile" style="width:44px;padding:0;height:44px;border:0"><span class="i">${ic(l[1])}</span></span><div class="grow"><div class="t">${l[2]}</div><div class="small muted">${l[3]}</div></div>${ic('right',18)}</div></a>`).join('')}</div>
  ${contaCard()}
  ${canDel()?`<section><h2>Dados de exemplo</h2><div class="card stack"><div class="small muted">Para conhecer o app antes de usar de verdade. Os registros de exemplo ficam marcados e podem ser apagados de uma vez, sem mexer nos seus dados.</div><div class="row wrap"><button class="btn" data-act="seed" ${ex?'disabled':''}>Carregar exemplos</button><button class="btn danger" data-act="unseed" ${ex?'':'disabled'}>Apagar exemplos</button></div></div></section>`:''}
  <div class="note">Os lembretes de reunião aparecem aqui dentro do app, no painel. O app não envia notificações para o celular.</div>`;
}
let instalarEv=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instalarEv=e;if(route==='mais')render()});
window.addEventListener('appinstalled',()=>{instalarEv=null;if(route==='mais')render()});
function contaCard(){
  const P=window.CIPA_PLATFORM||{};
  const standalone=window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  let h='';
  if(!standalone)h+=`<section><h2>Instalar no celular</h2><div class="card stack">${instalarEv?`<div class="small muted">Instale o CIPA Ativa para abrir direto da tela inicial, em tela cheia.</div><button class="btn primary" data-act="instalar">Instalar o app</button>`:ios?`<div class="small">No iPhone: toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>.</div>`:`<div class="small">No Android: abra o menu do navegador (três pontinhos) e toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</div>`}</div></section>`;
  if(P.signOut)h+=`<section><h2>Minha conta</h2><div class="card stack"><div class="small muted">Conectado como ${esc(P.email||'')}</div><button class="btn" data-act="sair">Sair da conta</button></div></section>`;
  return h;
}
async function seed(){
  const d=n=>ymd(addDays(n)),t=n=>{const x=addDays(n);x.setHours(9,30,0,0);return x.toISOString()},E={exemplo:true};
  const M=[['Carlos Almeida','Manutenção','Mecânico','empregados','Presidente'],['Renata Souza','Administrativo','Analista de RH','empregador','Vice-presidente'],['João Pereira','Expedição','Conferente','empregados','Secretário'],['Marta Lima','Produção de garrafões','Operadora','empregados','Titular'],['Paulo Nunes','Galpão de carregamento','Líder de carga','empregador','Titular']].map(x=>Object.assign({id:uid(),nome:x[0],setor:x[1],funcao:x[2],representacao:x[3],cargo:x[4],situacao:'Ativo',contato:''},E));
  const R=[
   ['Proteção coletiva','Guarda-corpo da plataforma de carregamento com solda rompida.','Alta','Galpão de carregamento','Plataforma 2','Providência solicitada',-12],
   ['Condição estrutural','Piso com buraco na entrada do galpão, próximo à balança.','Média','Pátio de caminhões e carretas','Entrada','Em andamento',-9],
   ['Organização','Paletes empilhados no corredor de circulação de empilhadeiras.','Média','Área de circulação de empilhadeiras','Corredor B','Concluído',-20],
   ['Proteção individual','Protetores auriculares danificados na linha de envase.','Baixa','Produção de garrafões','Envase','Identificado',-2],
   ['Risco de acidente','Falta de sinalização de pedestres na saída da expedição.','Alta','Expedição','Saída lateral','Em avaliação',-4]
  ].map((x,i)=>{const hist=[{status:'Identificado',em:t(x[6]),por:'Carlos Almeida'}];if(x[5]!=='Identificado')hist.push({status:x[5],em:t(x[6]+2),por:'Renata Souza'});return Object.assign({id:uid(),protocolo:'CIPA-'+new Date().getFullYear()+'-'+String(9000+i+1).padStart(4,'0'),criado:t(x[6]),autorNome:'Carlos Almeida',classe:x[0],descricao:x[1],prioridade:x[2],setor:x[3],local:x[4],sugestao:'',status:x[5],historico:hist,origem:'risco',concluidoEm:x[5]==='Concluído'?t(x[6]+5):undefined},E)});
  const I=[[-1,'Expedição','ok'],[-6,'Manutenção','cond'],[-12,'Armazenamento','ok'],[-20,'Produção de garrafões','cond'],[-35,'Estacionamento','ok'],[-50,'Geradores e transformadores','ok']].map(x=>Object.assign({id:uid(),data:t(x[0]),membroNome:'João Pereira',setor:x[1],local:'',resultado:x[2]},E));
  const X=[['EXT-001','Pó químico (PQS)','6 kg','Galpão de carregamento','Coluna C4',-10,true],['EXT-002','CO₂','6 kg','Área administrativa','Corredor do RH',-5,true],['EXT-003','Água pressurizada','10 L','Produção de garrafões','Entrada do envase',-45,true],['EXT-004','Pó químico (PQS)','12 kg','Geradores e transformadores','Porta da subestação',-3,false]].map(x=>Object.assign({id:uid(),codigo:x[0],agente:x[1],capacidade:x[2],setor:x[3],local:x[4],patrimonio:'',vistorias:[{em:t(x[5]),por:'João Pereira',lacre:x[6]?'Sim':'Não',mano:'Na faixa',cons:'Bom',acesso:'Sim',sinal:'Sim',ok:x[6]}]},E));
  const RE=[{data:d(-25),hora:'09:00',realizada:true,presentes:[M[0].id,M[1].id,M[2].id,M[3].id],discutido:'Revisão das condições do galpão e definição das campanhas do trimestre.',deliberacoes:[{texto:'Solicitar reparo do guarda-corpo da plataforma 2',responsavel:'Carlos Almeida',prazo:d(-10)}]},{data:d(6),hora:'09:00',realizada:false,presentes:[],discutido:'',deliberacoes:[]}].map(x=>Object.assign({id:uid(),local:'Sala de reuniões',tipo:'Ordinária',pauta:['Leitura da ata anterior','Assuntos gerais'],presencas:{}},x,E));
  const A=[['Solicitar reparo do guarda-corpo da plataforma 2','Reunião','Carlos Almeida',-10,'Alta','Em andamento'],['Sinalizar circulação de pedestres na expedição','Registro','Paulo Nunes',10,'Alta','Pendente'],['Campanha de uso de protetor auricular','Sugestão','Renata Souza',20,'Média','Pendente'],['Reorganizar paletes no corredor B','Inspeção','João Pereira',-15,'Média','Concluído']].map(x=>Object.assign({id:uid(),titulo:x[0],origem:x[1],responsavel:x[2],prazo:d(x[3]),prioridade:x[4],status:x[5],criado:t(-25),concluidoEm:x[5]==='Concluído'?t(-18):undefined},E));
  const SG=[['Condição insegura','Iluminação fraca no estacionamento à noite.','Estacionamento',true,'Nova'],['Sugestão de melhoria','Instalar espelho convexo na esquina do galpão.','Galpão de carregamento',false,'Em análise']].map(x=>Object.assign({id:uid(),tipo:x[0],texto:x[1],setor:x[2],anonima:x[3],autorNome:x[3]?undefined:'Marta Lima',status:x[4],criado:t(-3)},E));
  const C=[['DDS','Uso correto de EPI',-14,true,'Marta Lima\nPaulo Nunes\nJoão Pereira'],['SIPAT','SIPAT do ano',25,false,'']].map(x=>Object.assign({id:uid(),tipo:x[0],tema:x[1],data:d(x[2]),local:'Pátio',materiais:'',participantes:x[4],realizada:x[3]},E));
  const all=[['membros',M],['registros',R],['inspecoes',I],['extintores',X],['reunioes',RE],['acoes',A],['sugestoes',SG],['campanhas',C]];
  for(const[c,l]of all)await Promise.all(l.map(o=>put(c,o)));
  if(!EU)setEU(M[0].id);toast('Exemplos carregados.');
}
async function unseed(){
  for(const c of COLS)for(const o of S[c].filter(x=>x.exemplo))await del(c,o.id);
  if(EU&&!S.membros.some(m=>m.id===EU))setEU('');toast('Exemplos apagados.');
}

/* ---------- ações (delegação de eventos) ---------- */
function novoMenu(){
  openSheet('O que você quer fazer?',`<div class="stack">
    <button class="item" data-act="risco"><div class="row"><span class="av" style="background:var(--alta-soft);color:var(--alta)">${ic('alert',16)}</span><div class="grow"><div class="t">Registrar risco</div><div class="small muted">Foto e descrição rápida de uma condição</div></div></div></button>
    <button class="item" data-act="inspecao"><div class="row"><span class="av">${ic('check',16)}</span><div class="grow"><div class="t">Fazer inspeção</div><div class="small muted">Por setor, com ou sem condição encontrada</div></div></div></button>
    <button class="item" data-act="vistExt"><div class="row"><span class="av">${ic('fire',16)}</span><div class="grow"><div class="t">Vistoriar extintor</div><div class="small muted">Escolha o equipamento da lista</div></div></div></button>
    <button class="item" data-act="novaSug"><div class="row"><span class="av">${ic('bulb',16)}</span><div class="grow"><div class="t">Enviar sugestão</div><div class="small muted">Melhoria, condição insegura ou quase acidente</div></div></div></button></div>`);
}
const ACT={
  bg:(el,ev)=>{if(ev.target===el)closeSheet()},
  closeSheet:()=>closeSheet(),
  quem:()=>sheetQuem(),eu:el=>{if(UID)claim(el.dataset.id);else{setEU(el.dataset.id);closeSheet();toast('Pronto, você está identificado.')}},
  novo:()=>novoMenu(),risco:()=>formRegistro('risco'),inspecao:()=>formRegistro('inspecao'),
  regSeg:el=>{UI.regSeg=el.dataset.v;render()},regF:el=>{UI.regF=el.dataset.v;render()},acF:el=>{UI.acF=el.dataset.v;render()},period:el=>{UI.period=el.dataset.v;render()},
  reg:el=>sheetReg(el.dataset.id),avancar:el=>sheetAvancar(el.dataset.id),reg2acao:el=>reg2acao(el.dataset.id),
  delReg:async el=>{await del('registros',el.dataset.id);closeSheet();toast('Registro excluído.')},
  acao:el=>sheetAcao(el.dataset.id),novaAcao:()=>sheetAcao(),
  novoExt:()=>sheetExtForm(),ext:el=>sheetExt(el.dataset.id),editExt:el=>sheetExtForm(el.dataset.id),vistoria:el=>sheetVistoria(el.dataset.id),
  vistExt:()=>{if(!S.extintores.length){closeSheet();location.hash='extintores';toast('Cadastre um extintor primeiro.');return}openSheet('Qual extintor?',`<div class="stack">${S.extintores.map(e=>`<button class="item" data-act="vistoria" data-id="${e.id}"><div class="t">${esc(e.codigo)}</div><div class="small muted">${esc(e.local||e.setor||'')}</div></button>`).join('')}</div>`)},
  copyLink:async el=>{const u=extLink(el.dataset.id);try{await navigator.clipboard.writeText(u);toast('Link copiado.')}catch(e){toast(u)}},
  saveQR:el=>{try{const q=window.qrcode(0,'M');q.addData(extLink(el.dataset.id));q.make();const e=S.extintores.find(x=>x.id===el.dataset.id);baixar('QR '+(e?e.codigo:'extintor')+'.svg',q.createSvgTag(8,4))}catch(e){toast('QR indisponível agora.',true)}},
  novaReu:()=>sheetReu(),reu:el=>sheetReu(el.dataset.id),calAnual:()=>sheetCalAnual(),
  presenca:async el=>{if(!EU)return;const r=S.reunioes.find(x=>x.id===el.dataset.id);if(!r)return;await put('reunioes',Object.assign({},r,{presencas:Object.assign({},r.presencas||{},{[EU]:el.dataset.v})}));toast(el.dataset.v==='Confirmou'?'Presença confirmada.':'Ausência registrada.')},
  novaSug:()=>sheetSugForm(),sug:el=>sheetSug(el.dataset.id),
  novaCamp:()=>sheetCamp(),camp:el=>sheetCamp(el.dataset.id),
  exp:el=>exportar(el.dataset.v,el.dataset.f),
  eleNova:()=>sheetEleicao(),eleEdit:()=>sheetEleicao(),cand:el=>sheetCand(el.dataset.id),novoCand:()=>sheetCand(),votacao:()=>sheetVotacao(),designar:()=>sheetDesignar(),transferir:()=>sheetTransferir(),eledoc:el=>pdfEle(el.dataset.k),
  etapa:async el=>{const E=eleAtual();if(!E)return;const f=Object.assign({},E.feitas||{});if(f[el.dataset.k])delete f[el.dataset.k];else f[el.dataset.k]=new Date().toISOString();await put('eleicoes',Object.assign({},E,{feitas:f}))},
  eleDel:async()=>{const E=eleAtual();if(E){await del('eleicoes',E.id);toast('Processo excluído.')}},
  novoMembro:()=>{if(UID&&!ISADMIN&&EU){toast('Só editores cadastram outros membros.',true);return}sheetMembro()},membro:el=>{if(UID&&!ISADMIN&&el.dataset.id!==EU){toast('Só editores ou o próprio membro editam este cadastro.',true);return}sheetMembro(el.dataset.id)},
  instalar:async()=>{if(!instalarEv)return;instalarEv.prompt();try{await instalarEv.userChoice}catch(e){}instalarEv=null;render()},
  sair:()=>{const P=window.CIPA_PLATFORM;if(P&&P.signOut)P.signOut()},
  seed:async el=>{el.disabled=true;await seed()},unseed:async el=>{el.disabled=true;await unseed()}
};
document.addEventListener('click',ev=>{const el=ev.target.closest('[data-act]');if(!el)return;const f=ACT[el.dataset.act];if(f){if(el.dataset.act!=='bg')ev.preventDefault();f(el,ev)}});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&$('#sheet-root').firstChild)closeSheet()});

/* ---------- rotas ---------- */
const ROUTES=['inicio','registros','acoes','mais','extintores','reunioes','sugestoes','campanhas','relatorios','membros','eleicao'];
function handleRoute(){
  const h=decodeURIComponent(location.hash.slice(1))||'inicio';
  if(h.startsWith('ext-')){pendingExt=h.slice(4);route='extintores'}else route=ROUTES.includes(h)?h:'inicio';
  closeSheet();render();window.scrollTo(0,0);
}
window.addEventListener('hashchange',handleRoute);
handleRoute();
initData();
})();
