// Service worker: cache offline + header cross-origin isolation (agar Whisper/pengenal suara bisa multi-core di GitHub Pages)
// fetch memakai cache:'no-cache' → selalu cek versi terbaru ke server (bukan cache 10 menit GitHub Pages)
const C='transkrip-v41';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
function isolate(r){
  if(!r || r.status===0) return r;
  const h=new Headers(r.headers);
  h.set('Cross-Origin-Embedder-Policy','credentialless');
  h.set('Cross-Origin-Opener-Policy','same-origin');
  return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h});
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin!==location.origin) return;
  e.respondWith(
    fetch(e.request.method==='GET' ? new Request(e.request.url,{cache:'no-cache',credentials:'same-origin'}) : e.request).then(r=>{ const cp=r.clone(); caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{}); return isolate(r); })
      .catch(()=>caches.match(e.request).then(isolate))
  );
});
