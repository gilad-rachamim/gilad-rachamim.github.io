/* קריוקי ללימוד: מילה מודגשת, קפיצה בלחיצה, מהירות, חזרה על משפט, בחן את עצמך */
(function(){
  var css='.kq-w{cursor:pointer;border-radius:4px;padding:0 1px}.kq-w.on{background:#f5c542;color:#111}.kq-s.now{background:rgba(245,197,66,.16)}'+
    '.kq-bar{display:flex;flex-wrap:wrap;gap:.4rem;justify-content:center;margin:.5rem 0}.kq-bar button{min-height:44px;min-width:44px;padding:.3rem .8rem;border:1px solid currentColor;border-radius:999px;background:transparent;color:inherit;font:inherit;font-size:.95rem;cursor:pointer}'+
    '.kq-bar button[aria-pressed="true"]{background:#f5c542;color:#111;border-color:#f5c542}.kq-test .kq-w:not(.seen){filter:blur(.32em)}';
  var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
  function ev(n,p){ if(window.gtag) window.gtag('event',n,p||{}); }
  [].forEach.call(document.querySelectorAll('section.hd-clip'),function(sec){
    var a=sec.querySelector('audio[data-clip]'); if(!a) return;
    var clip=a.getAttribute('data-clip');
    var ps=sec.querySelectorAll('p.hd-mt, details.hd-text p'); if(!ps.length) return;
    fetch('/assets/hakraa-tizmun/'+clip+'.json?v=0101c').then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(build).catch(function(){});
    function build(times){
      var words=[], sents=[], total=0;
      [].forEach.call(ps,function(p){ total+=p.textContent.trim().split(/\s+/).length; });
      if(total!==times.length) return;   // הטקסט השתנה ולא תוזמן מחדש: משאירים טקסט רגיל
      [].forEach.call(ps,function(p){
        var parts=p.textContent.trim().split(/\s+/), s=null; p.textContent='';
        parts.forEach(function(t,i){
          if(!s){ s={el:document.createElement('span'),first:words.length}; s.el.className='kq-s'; p.appendChild(s.el); sents.push(s); }
          var w=document.createElement('span'); w.className='kq-w'; w.textContent=t; w.setAttribute('data-i',words.length);
          s.el.appendChild(w); words.push({el:w,s:sents.length-1});
          if(i<parts.length-1) s.el.appendChild(document.createTextNode(' '));
          if(/[.?!:;]["'״]?$/.test(t)||i===parts.length-1){ s.last=words.length-1; s=null; }
        });
      });
      var cur=-1, loop=-1, raf=0, det=sec.querySelector('details.hd-text');
      var bar=document.createElement('div'); bar.className='kq-bar';
      function btn(label,title,fn){ var b=document.createElement('button'); b.type='button'; b.textContent=label; b.setAttribute('aria-label',title); b.onclick=function(){ fn(b); }; bar.appendChild(b); return b; }
      function sentNow(){ return cur<0?0:words[cur].s; }
      function seek(i){ if(det) det.open=true; a.currentTime=times[i][0]+.001; var r=a.play(); if(r&&r.catch) r.catch(function(){}); paint(); }
      function jump(d){ var k=Math.max(0,Math.min(sents.length-1,sentNow()+d)); if(loop>=0) loop=k; seek(sents[k].first); }
      btn('⏮ Oración','Oración anterior',function(){ jump(-1); });
      btn('Oración ⏭','Oración siguiente',function(){ jump(1); });
      var lb=btn('🔁 Memorizar','Repita la oración actual una y otra vez',function(){ loop=loop<0?sentNow():-1; lb.setAttribute('aria-pressed',loop>=0); if(loop>=0){ ev('hakraa_loop',{clip:clip}); seek(sents[loop].first); } });
      lb.setAttribute('aria-pressed','false');
      var rates=[1,.8,.65,1.25,1.5], ri=0;
      btn('Velocidad 1×','Cambiar la velocidad de lectura',function(b){ ri=(ri+1)%rates.length; a.playbackRate=a.defaultPlaybackRate=rates[ri]; b.textContent='Velocidad '+rates[ri]+'×'; });
      var tb=btn('🙈 Póngase a prueba','Oculte las palabras hasta que se lean',function(){ var on=sec.classList.toggle('kq-test'); tb.setAttribute('aria-pressed',on); words.forEach(function(w){ w.el.classList.remove('seen'); }); if(on){ ev('hakraa_test',{clip:clip}); if(det) det.open=true; } });
      tb.setAttribute('aria-pressed','false');
      a.parentNode.insertBefore(bar,a.nextSibling);
      sec.addEventListener('click',function(e){ var w=e.target.closest&&e.target.closest('.kq-w'); if(!w) return;
        var i=+w.getAttribute('data-i'); if(sec.classList.contains('kq-test')&&!w.classList.contains('seen')){ w.classList.add('seen'); return; }
        if(loop>=0) loop=words[i].s; ev('hakraa_seek',{clip:clip}); seek(i); });
      function paint(){
        var t=a.currentTime, i=-1, lo=0, hi=times.length-1;
        while(lo<=hi){ var m=(lo+hi)>>1; if(times[m][0]<=t){ i=m; lo=m+1; } else hi=m-1; }
        if(loop>=0&&!a.paused){ var L=sents[loop], end=L.last+1<times.length?times[L.last+1][0]:a.duration-.1; if(t>=end-.04){ a.currentTime=times[L.first][0]+.001; return; } }
        if(i===cur) return;
        if(cur>=0){ words[cur].el.classList.remove('on'); sents[words[cur].s].el.classList.remove('now'); }
        cur=i; if(i<0) return;
        var w=words[i]; w.el.classList.add('on'); sents[w.s].el.classList.add('now');
        if(sec.classList.contains('kq-test')) for(var k=0;k<=i;k++) words[k].el.classList.add('seen');
        var r=w.el.getBoundingClientRect(); if(!a.paused&&(r.bottom>innerHeight||r.top<0)) w.el.scrollIntoView({block:'center',behavior:'smooth'});
      }
      function tick(){ paint(); raf=a.paused?0:requestAnimationFrame(tick); }
      a.addEventListener('play',function(){ if(det) det.open=true; if(!raf) tick(); });
      a.addEventListener('seeked',paint);
      a.addEventListener('ended',function(){ if(loop>=0){ a.currentTime=times[sents[loop].first][0]; a.play(); } });
    }
  });
})();
