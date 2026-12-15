var C='az-v1',F=['index.html','halacha-yomit.html','hy.js','data.js'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F)}));self.skipWaiting()});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;
e.respondWith(fetch(e.request).then(function(r){var k=r.clone();caches.open(C).then(function(c){if(F.some(function(f){return e.request.url.indexOf(f)>0}))c.put(e.request,k)});return r}).catch(function(){return caches.match(e.request)}))});
