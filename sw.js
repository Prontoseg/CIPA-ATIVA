/* Service worker do CIPA Ativa: guarda os arquivos do app para abrir sem internet.
   Troque o número da versão sempre que atualizar os arquivos. */
const VERSAO = 'cipa-ativa-v1';
const ARQUIVOS = ['./','index.html','style.css','app.js','platform.js','config.js','manifest.webmanifest',
  'vendor/supabase.js','vendor/jspdf.umd.min.js','vendor/qrcode.js',
  'icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','icons/favicon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSAO).then(c=>c.addAll(ARQUIVOS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSAO).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(VERSAO).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:true});
    const rede=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}).catch(()=>null);
    if(hit){e.waitUntil(rede);return hit}
    const res=await rede;
    return res||(r.mode==='navigate'?c.match('index.html'):Response.error());
  }));
});
