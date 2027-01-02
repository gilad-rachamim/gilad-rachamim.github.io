/* מונה האזנות ולחיצות בדף דוגמאות ההקראה (GA4) */
(function(){
  var seen={}, all=document.querySelectorAll('audio[data-clip]');
  function send(n,p){ if(window.gtag) window.gtag('event',n,p||{}); }
  all.forEach(function(a){
    var c=a.getAttribute('data-clip');
    a.addEventListener('play',function(){
      all.forEach(function(b){ if(b!==a) b.pause(); });
      if(!seen[c]){ seen[c]=1; send('hakraa_play',{clip:c}); }
    });
    a.addEventListener('ended',function(){ send('hakraa_ended',{clip:c}); });
  });
  var chain=false, now=document.getElementById('hd-now'), btn=document.getElementById('hd-all');
  function say(a){ if(now) now.textContent='En cours de lecture : '+document.getElementById('hd-'+a.getAttribute('data-clip')).textContent; }
  function start(a){ say(a); a.currentTime=0; var r=a.play(); if(r&&r.catch) r.catch(function(){ if(now) now.textContent='Impossible de la lire. Appuyez sur le lecteur à côté du passage.'; }); }
  if(btn) btn.addEventListener('click',function(){ chain=true; send('hakraa_all'); start(all[0]); });
  all.forEach(function(a,i){
    a.addEventListener('playing',function(){ say(a); });
    a.addEventListener('ended',function(){ if(chain&&all[i+1]) start(all[i+1]); else { chain=false; if(now) now.textContent=''; } });
  });
  document.querySelectorAll('a[data-ev]').forEach(function(l){
    l.addEventListener('click',function(){ send(l.getAttribute('data-ev')); });
  });
})();
