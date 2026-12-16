/* Plataforma do CIPA Ativa: login, banco de dados, download de arquivos e identificação do usuário.
   O app (app.js) conversa com estas peças por window.claude.use('db' | 'downloads' | 'user').
   - Com SUPABASE_URL e SUPABASE_ANON_KEY preenchidos em config.js: login por e-mail e senha + banco compartilhado (Supabase).
   - Sem configuração: modo local, com os dados guardados só neste aparelho (IndexedDB). */
(function(){
'use strict';
var cfg=window.CIPA_CONFIG||{};
var usaSupabase=!!(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY&&window.supabase&&window.supabase.createClient);
window.CIPA_MODE=usaSupabase?'supabase':'local';
var P=window.CIPA_PLATFORM={mode:window.CIPA_MODE,email:'',signOut:null};

/* ---------- download de arquivos ---------- */
var downloads={save:function(req){
  return new Promise(function(res,rej){
    try{
      var d=req.data,blob=d instanceof Blob?d:new Blob([d],{type:/\.pdf$/i.test(req.filename)?'application/pdf':/\.csv$/i.test(req.filename)?'text/csv;charset=utf-8':/\.svg$/i.test(req.filename)?'image/svg+xml':'text/plain;charset=utf-8'});
      var url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download=req.filename;a.rel='noopener';document.body.appendChild(a);a.click();
      setTimeout(function(){URL.revokeObjectURL(url);a.remove()},4000);res({ok:true});
    }catch(e){rej(e)}
  });
}};

/* ---------- snapshots no formato usado pelo app ---------- */
function snap(rows){return {docs:rows.map(function(r){return {id:r.id,data:function(){return r.data}}})}}
function parsePath(p){var i=p.indexOf('/');return {col:p.slice(0,i),id:p.slice(i+1)}}

/* ---------- banco local (IndexedDB) ---------- */
function makeLocalDb(){
  var dbp=new Promise(function(res,rej){
    var rq=indexedDB.open('cipa-ativa',1);
    rq.onupgradeneeded=function(){rq.result.createObjectStore('docs',{keyPath:'k'})};
    rq.onsuccess=function(){res(rq.result)};rq.onerror=function(){rej(rq.error)};
  });
  function tx(mode,fn){return dbp.then(function(db){return new Promise(function(res,rej){
    var t=db.transaction('docs',mode),s=t.objectStore('docs'),out=fn(s);
    t.oncomplete=function(){res(out&&out.result!==undefined?out.result:undefined)};t.onerror=function(){rej(t.error)};
  })})}
  var subs={};
  function lista(col){return tx('readonly',function(s){return s.getAll()}).then(function(all){return all.filter(function(r){return r.col===col}).map(function(r){return {id:r.id,data:r.data}})})}
  function avisa(col){(subs[col]||[]).forEach(function(cb){lista(col).then(function(rows){cb(snap(rows))})})}
  return {
    collection:function(col){return {onSnapshot:function(cb,err){
      (subs[col]=subs[col]||[]).push(cb);
      lista(col).then(function(rows){cb(snap(rows))},function(e){if(err)err(e)});
      return function(){subs[col]=subs[col].filter(function(x){return x!==cb})};
    }}},
    doc:function(path){var p=parsePath(path);return {
      set:function(data){return tx('readwrite',function(s){return s.put({k:path,col:p.col,id:p.id,data:data})}).then(function(){avisa(p.col)})},
      get:function(){return tx('readonly',function(s){return s.get(path)}).then(function(r){return {exists:!!r,data:function(){return r?r.data:undefined}}})},
      delete:function(){return tx('readwrite',function(s){return s.delete(path)}).then(function(){avisa(p.col)})}
    }}
  };
}

/* ---------- banco compartilhado (Supabase) ---------- */
function makeSupabaseDb(sb){
  var T='docs';
  function falha(r){if(r&&r.error)throw r.error;return r}
  return {
    collection:function(col){return {onSnapshot:function(cb,err){
      var rows=new Map();
      function emit(){cb(snap(Array.from(rows.values())))}
      function carregar(){
        sb.from(T).select('id,data').eq('col',col).range(0,4999).then(function(r){
          if(r.error){if(err)err(r.error);return}
          rows=new Map();(r.data||[]).forEach(function(x){rows.set(x.id,x)});emit();
        });
      }
      carregar();
      var ch=sb.channel('cipa-'+col+'-'+Math.random().toString(36).slice(2))
        .on('postgres_changes',{event:'*',schema:'public',table:T,filter:'col=eq.'+col},function(pl){
          if(pl.eventType==='DELETE'){if(pl.old&&pl.old.col&&pl.old.col!==col)return;rows.delete(pl.old.id)}
          else if(pl.new)rows.set(pl.new.id,{id:pl.new.id,data:pl.new.data});
          emit();
        })
        .subscribe(function(status){if(status==='SUBSCRIBED')carregar()});
      return function(){sb.removeChannel(ch)};
    }}},
    doc:function(path){var p=parsePath(path);return {
      set:function(data){return sb.from(T).upsert({col:p.col,id:p.id,data:data,updated_at:new Date().toISOString()},{onConflict:'col,id'}).then(falha)},
      get:function(){return sb.from(T).select('data').eq('col',p.col).eq('id',p.id).maybeSingle().then(function(r){falha(r);return {exists:!!r.data,data:function(){return r.data?r.data.data:undefined}}})},
      delete:function(){return sb.from(T).delete().eq('col',p.col).eq('id',p.id).then(falha)}
    }}
  };
}

/* ---------- tela de login ---------- */
function telaLogin(sb,modo){
  return new Promise(function(resolve){
    var root=document.getElementById('login-root');
    function desenha(m,msg){
      var rec=m==='nova';
      root.innerHTML='<div class="login-bg"><form class="login-card" id="lg" novalidate>'+
        '<div class="login-logo"><svg width="30" height="30" viewBox="0 0 24 24" fill="#12804F" aria-hidden="true"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg></div>'+
        '<h1>CIPA Ativa</h1><p class="login-sub">Minalba Brasil · Unidade Belém/PA</p>'+
        (rec?'<div class="field"><label for="lg-p">Nova senha</label><input id="lg-p" type="password" autocomplete="new-password" minlength="6" required></div>'
            :'<div class="field"><label for="lg-e">E-mail</label><input id="lg-e" type="email" autocomplete="username" inputmode="email" required></div><div class="field"><label for="lg-p">Senha</label><input id="lg-p" type="password" autocomplete="current-password" required></div>')+
        '<div class="login-msg" id="lg-m" role="status">'+(msg||'')+'</div>'+
        '<button class="btn primary block" id="lg-b" type="submit">'+(rec?'Salvar nova senha':'Entrar')+'</button>'+
        (rec?'':'<button class="btn ghost block" id="lg-r" type="button">Esqueci minha senha</button>')+
        '<p class="login-note">O acesso é liberado pela coordenação da CIPA.</p></form></div>';
      var f=document.getElementById('lg'),m2=document.getElementById('lg-m'),b=document.getElementById('lg-b');
      function erro(t){m2.textContent=t;m2.classList.add('err');b.disabled=false}
      f.addEventListener('submit',function(ev){
        ev.preventDefault();b.disabled=true;m2.classList.remove('err');m2.textContent='Aguarde…';
        var pass=document.getElementById('lg-p').value;
        if(rec){
          if(pass.length<6){erro('Use uma senha com pelo menos 6 caracteres.');return}
          sb.auth.updateUser({password:pass}).then(function(r){if(r.error){erro('Não foi possível salvar a senha. Peça um novo link.');return}history.replaceState(null,'',location.pathname);root.innerHTML='';sb.auth.getSession().then(function(s){resolve(s.data.session)})});
          return;
        }
        var email=document.getElementById('lg-e').value.trim();
        if(!email||!pass){erro('Informe e-mail e senha.');return}
        sb.auth.signInWithPassword({email:email,password:pass}).then(function(r){
          if(r.error){erro(/invalid|credentials/i.test(r.error.message)?'E-mail ou senha incorretos.':'Não foi possível entrar. Verifique a internet e tente de novo.');return}
          root.innerHTML='';resolve(r.data.session);
        },function(){erro('Sem conexão. Tente de novo.')});
      });
      var rb=document.getElementById('lg-r');
      if(rb)rb.addEventListener('click',function(){
        var email=document.getElementById('lg-e').value.trim();
        if(!email){erro('Digite seu e-mail e toque de novo em “Esqueci minha senha”.');return}
        sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname}).then(function(r){
          if(r.error){erro('Não foi possível enviar o e-mail agora.');return}
          m2.classList.remove('err');m2.textContent='Se este e-mail tem acesso, você vai receber um link para criar a senha.';
        });
      });
    }
    desenha(modo==='nova'?'nova':'entrar','');
  });
}

/* ---------- inicialização ---------- */
var estado={sb:null,session:null,admin:false};
var pronto=(async function(){
  if(!usaSupabase){return {db:makeLocalDb(),user:null}}
  var sb=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  estado.sb=sb;
  var recuperando=/type=recovery/.test(location.hash);
  var s=(await sb.auth.getSession()).data.session;
  if(recuperando||!s){s=await telaLogin(sb,recuperando?'nova':'entrar')}
  estado.session=s;P.email=(s&&s.user&&s.user.email)||'';
  try{var pr=await sb.from('perfis').select('admin').eq('user_id',s.user.id).maybeSingle();estado.admin=!!(pr.data&&pr.data.admin)}catch(e){estado.admin=false}
  sb.auth.onAuthStateChange(function(ev,ns){if(ev==='SIGNED_OUT')location.reload()});
  P.signOut=function(){return sb.auth.signOut().then(function(){location.reload()})};
  return {db:makeSupabaseDb(sb),user:{
    id:function(){return Promise.resolve(estado.session.user.id)},
    canEdit:function(){return Promise.resolve(estado.admin)},
    isOwner:function(){return Promise.resolve(false)}
  }};
})();

window.claude={use:function(nome){
  return pronto.then(function(p){
    if(nome==='db')return p.db;
    if(nome==='downloads')return downloads;
    if(nome==='user')return p.user;
    return null;
  });
}};
})();
