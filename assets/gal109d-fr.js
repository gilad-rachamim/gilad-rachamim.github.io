(function(){
var root=document.querySelector('[data-g109d]');if(!root)return;
var card=root.querySelector('.g73-card'),info=root.querySelector('.g109-info');
function $$(s){return Array.prototype.slice.call(root.querySelectorAll(s));}
function doPrint(key){
  $$('.g109-print').forEach(function(e){e.classList.toggle('on',e.dataset.p===key);});
  document.body.classList.add('g109-printing');window.print();
}
window.addEventListener('afterprint',function(){document.body.classList.remove('g109-printing');});

var map=root.querySelector('.g109-map');
if(map){
  var data=JSON.parse(root.querySelector('.g109-data').textContent),marks=$$('.m-city'),guess=map.querySelector('.m-guess'),game=null;
  var pos=marks.map(function(g){var m=g.getAttribute('transform').match(/[\d.]+/g);return [+m[0],+m[1]];});
  var KM=111/200;
  function view(d){
    var box=[0,0,320,810];
    if(d>=0){
      var p=pos.filter(function(_,i){return data[i].d===d;}),xs=p.map(function(a){return a[0];}),ys=p.map(function(a){return a[1];});
      var x0=Math.min.apply(0,xs),x1=Math.max.apply(0,xs),y0=Math.min.apply(0,ys),y1=Math.max.apply(0,ys);
      var w=Math.max(x1-x0+50,90),h=Math.max(y1-y0+50,90);
      box=[(x0+x1)/2-w/2,(y0+y1)/2-h/2,w,h];
    }
    map.setAttribute('viewBox',box.join(' '));
    var scale=d<0?1:Math.max(box[2]/320,box[3]/520);
    marks.forEach(function(g,i){
      g.classList.toggle('zoom',d>=0&&data[i].d===d);
      g.querySelector('circle').setAttribute('r',4*Math.max(scale,.45));
      var t=g.querySelector('text');t.style.fontSize=(14*Math.max(scale,.3))+'px';t.style.strokeWidth=(3*Math.max(scale,.3))+'px';t.setAttribute('y',-7*Math.max(scale,.4));
    });
    $$('.g109-d').forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.d===d);});
  }
  function mark(i){marks.forEach(function(g,j){g.classList.toggle('hi',i===j);});if(i>=0)marks[i].parentNode.insertBefore(marks[i],guess);}
  function show(i){mark(i);info.textContent=data[i].n+': '+data[i].f;}
  function ask(){
    mark(-1);guess.setAttribute('cx',-99);guess.setAttribute('cy',-99);
    game.wait=true;game.cur=game.list[game.n];
    info.textContent='Arrondi '+(game.n+1)+' sur '+game.list.length+' : touchez la carte à l\'endroit de '+data[game.cur].n+'.';
  }
  function start(){
    var all=data.map(function(c,i){return c.g?i:-1;}).filter(function(i){return i>=0;});
    all.sort(function(){return Math.random()-.5;});
    game={list:all.slice(0,10),n:0,hits:0};
    view(-1);map.classList.add('g109-playing');ask();map.scrollIntoView({block:'nearest'});
  }
  function stop(){game=null;map.classList.remove('g109-playing');guess.setAttribute('cx',-99);}
  var next=document.createElement('button');next.type='button';next.className='g73-b g109-next';next.textContent='Ville suivante';next.hidden=true;
  root.querySelector('.g109-start').parentNode.appendChild(next);
  map.addEventListener('click',function(ev){
    if(!game){var g=ev.target.closest('.m-city');if(g)show(+g.dataset.i);return;}
    if(!game.wait)return;
    var pt=map.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;var q=pt.matrixTransform(map.getScreenCTM().inverse());
    var t=pos[game.cur],km=Math.round(Math.hypot(q.x-t[0],q.y-t[1])*KM),ok=km<=15;
    guess.setAttribute('cx',q.x);guess.setAttribute('cy',q.y);mark(game.cur);game.wait=false;if(ok)game.hits++;game.n++;
    var done=game.n===game.list.length;
    info.textContent=(ok?'Excellent ! ':'Pas tout à fait. ')+data[game.cur].n+' se trouve à l\'endroit marqué en bleu, à environ '+km+' km de l\'endroit où vous avez touché.'+(done?' Vous avez terminé : '+game.hits+' sur '+game.list.length+' à 15 km près.':'');
    next.hidden=done;
  });
  next.addEventListener('click',function(){next.hidden=true;if(game)ask();});
  root.addEventListener('click',function(ev){
    var b=ev.target.closest('button');if(!b)return;
    if(b.classList.contains('g109-start')){next.hidden=true;start();}
    else if(b.classList.contains('g109-d')){stop();next.hidden=true;view(+b.dataset.d);}
    else if(b.dataset.c!==undefined){stop();next.hidden=true;show(+b.dataset.c);map.scrollIntoView({block:'nearest'});}
    else if(b.classList.contains('g109-pr'))doPrint(b.dataset.p);
  });
}

var kinds=$$('.g109-kind');
if(kinds.length){
  var kind='z';
  function pick(k){
    var box=root.querySelector('.g109-kind[data-kind="'+kind+'"]');
    Array.prototype.forEach.call(box.querySelectorAll('[data-part]'),function(b){var on=b.dataset.part===k;b.setAttribute('aria-pressed',on);if(on)info.textContent=b.textContent+': '+b.dataset.t;});
    Array.prototype.forEach.call(box.querySelectorAll('[data-svg]'),function(e){e.classList.toggle('hi',e.getAttribute('data-svg')===k);});
  }
  root.addEventListener('click',function(ev){
    var s=ev.target.closest('[data-svg]'),b=ev.target.closest('button');
    if(s&&!ev.target.closest('.g109-print'))return pick(s.getAttribute('data-svg'));
    if(!b)return;
    if(b.dataset.k){kind=b.dataset.k;kinds.forEach(function(d){d.hidden=d.dataset.kind!==kind;});$$('.g109-k').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.k===kind);});info.textContent='Vous n\'avez pas encore sélectionné d\'organite.';return;}
    if(b.dataset.part)return pick(b.dataset.part);
    if(b.classList.contains('g109-pc'))return doPrint(kind);
    var q=b.closest('.g109-q');if(!q)return;
    var ok=b.dataset.i===q.dataset.a;
    Array.prototype.forEach.call(q.querySelectorAll('button'),function(x){x.classList.remove('ok','no');});
    b.classList.add(ok?'ok':'no');
    var out=q.nextElementSibling;while(out&&!out.classList.contains('g109-score'))out=out.nextElementSibling;
    if(!('seen' in q.dataset)){q.dataset.seen=1;if(ok)q.dataset.won=1;}
    var group=[],m=out.previousElementSibling;while(m&&m.classList.contains('g109-q')){group.push(m);m=m.previousElementSibling;}
    var seen=group.filter(function(x){return 'seen' in x.dataset;}).length,won=group.filter(function(x){return 'won' in x.dataset;}).length;
    out.textContent=(ok?'Correct ! ':'Pas tout à fait, réessayez. ')+'Du premier coup : '+won+' sur '+seen+(seen===group.length?'. Vous avez répondu à toutes les questions.':'');
  });
}
})();
