// Simpan app untuk dibaca luar talian.
const V='quran-v1';
const CORE=['./','index.html','c.json','my.json','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
function put(req,res){if(res&&(res.ok||res.type==='opaque')){const c=res.clone();caches.open(V).then(x=>x.put(req,c))}return res}
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.hostname==='api.github.com')return; // senarai gambar: sentiasa dari rangkaian
  const same=u.origin===location.origin;
  // Halaman dan senarai utama: cuba rangkaian dulu supaya kemas kini cepat sampai
  if(same&&(r.mode==='navigate'||/\/(index\.html|c\.json|my\.json)?$/.test(u.pathname))){
    e.respondWith(fetch(r).then(x=>put(r,x)).catch(()=>caches.match(r,{ignoreSearch:r.mode==='navigate'}).then(x=>x||caches.match('index.html'))));return}
  // Surah, gambar, ikon dan fon: guna simpanan, kemas kini di belakang
  if(same||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(x=>put(r,x)).catch(()=>hit);return hit||net}))}
});
