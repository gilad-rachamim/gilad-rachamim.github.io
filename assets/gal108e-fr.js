(function(){
var root=document.querySelector('[data-g108e]');if(!root)return;
function $(i){return document.getElementById('g108e-'+i);}
function rnd(n){return Math.floor(Math.random()*n);}
var NS='http://www.w3.org/2000/svg';
function printSheet(h){var b=root.querySelector('.g108e-print');b.innerHTML=h+'<p>hakelim.com</p>';document.body.classList.add('g108e-printing');window.print();}
window.addEventListener('afterprint',function(){document.body.classList.remove('g108e-printing');});
function options(list,ok,msg){
  var box=$('opts');box.innerHTML='';$('res').textContent='';
  list.forEach(function(t){var b=document.createElement('button');b.type='button';b.className='g73-b';b.textContent=t;
    b.onclick=function(){box.querySelectorAll('button').forEach(function(x){x.classList.remove('ok','no');});
      b.classList.add(t===ok?'ok':'no');$('res').textContent=t===ok?'Correct ! '+msg:'Pas tout à fait, réessayez.';};
    box.appendChild(b);});
}
function shells(e){var out=[];[2,8,8,2].forEach(function(c){if(e>0){out.push(Math.min(e,c));e-=c;}});return out;}

if(root.dataset.g108e==='gal108e-atom'){
  var EL=JSON.parse($('data').textContent),st={},max={p:20,n:24,e:20},min={p:1,n:0,e:0};
  var load=function(z){st={p:z,n:EL[z-1][2]-z,e:z};draw();};
  var svg=function(sh,p,n){
    var s='<svg xmlns="'+NS+'" class="g108e-svg" viewBox="0 0 320 320" role="img" aria-label="Modèle atomique avec couches : '+sh.join(', ')+'">';
    s+='<circle cx="160" cy="160" r="34" fill="#ffab91" stroke="#555"/><text x="160" y="156" text-anchor="middle" font-size="14" fill="#111">'+p+' p+</text><text x="160" y="174" text-anchor="middle" font-size="14" fill="#111">'+n+' n</text>';
    sh.forEach(function(k,i){var r=58+i*30;s+='<circle cx="160" cy="160" r="'+r+'" fill="none" stroke="#888"/>';
      for(var j=0;j<k;j++){var a=2*Math.PI*j/k-Math.PI/2;s+='<circle cx="'+(160+r*Math.cos(a)).toFixed(1)+'" cy="'+(160+r*Math.sin(a)).toFixed(1)+'" r="7" fill="#1565c0"/>';}});
    return s+'</svg>';
  };
  var draw=function(){
    ['p','n','e'].forEach(function(k){$('n-'+k).textContent=st[k];});
    $('el').value=st.p;var el=EL[st.p-1],q=st.p-st.e,sh=shells(st.e);
    $('draw').innerHTML=svg(sh,st.p,st.n);
    $('out').textContent=el[1]+' ('+el[0]+'). Numéro atomique '+st.p+', nombre de masse '+(st.p+st.n)+'. '+
      (q===0?'Atome neutre. ':(q>0?'Ion positif, charge +'+q+'. ':'Ion négatif, charge '+q+'. '))+'Couches : '+(sh.join(', ')||'Aucun électron')+'.';
  };
  $('el').onchange=function(){load(+this.value);};
  root.querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){var k=b.dataset.k;st[k]=Math.max(min[k],Math.min(max[k],st[k]+ +b.dataset.d));draw();};});
  var quiz=function(){
    var z=1+rnd(20),names=[EL[z-1][1]];
    while(names.length<4){var n=EL[rnd(20)][1];if(names.indexOf(n)<0)names.push(n);}
    names.sort(function(){return Math.random()-.5;});
    $('q').textContent='Un atome neutre a les couches : '+shells(z).join(', ')+'. De quel élément s\'agit-il ?';
    options(names,EL[z-1][1],'Le numéro atomique est '+z+'.');
  };
  $('next').onclick=quiz;
  $('print').onclick=function(){
    var h='<h3>Construisez un atome : complétez le tableau et dessinez les électrons</h3><p>Nom : __________</p><table><tr><th>Élément</th><th>Numéro atomique</th><th>Protons</th><th>Neutrons</th><th>Électrons</th></tr>';
    var zs=[];while(zs.length<4){var z=1+rnd(20);if(zs.indexOf(z)<0)zs.push(z);}
    zs.forEach(function(z){h+='<tr><td>'+EL[z-1][1]+'</td><td>'+z+'</td><td></td><td></td><td></td></tr>';});
    h+='</table>';
    zs.forEach(function(z){h+='<div class="g108e-blank"><p>'+EL[z-1][1]+'</p>'+svg([],'__','__')+'</div>';});
    printSheet(h);
  };
  load(6);quiz();
}else{
  var on=true,out=[false,false,false],R=10;
  var calc=function(mode,n,v,sw,gone){
    var res=[],i,present=0;for(i=0;i<n;i++)if(!gone[i])present++;
    var lit=sw&&(mode==='s'?present===n:present>0);
    for(i=0;i<n;i++){var has=lit&&!gone[i];res.push(has?(mode==='s'?v/n:v):0);}
    var I=!lit?0:(mode==='s'?v/(n*R):present*v/R);
    return {volts:res,I:I,lit:res.filter(function(x){return x>0;}).length};
  };
  var num=function(x){return String(Math.round(x*100)/100);};
  var bulb=function(x,y,i,vl,v,gone){
    var f=vl?(0.25+0.75*Math.pow(vl/v,2)).toFixed(2):0;
    if(gone)return '<circle cx="'+x+'" cy="'+y+'" r="17" fill="#fff" stroke="#888" stroke-dasharray="4 4"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="13" fill="#555">Vide</text>';
    return '<circle cx="'+x+'" cy="'+y+'" r="17" fill="#fff" stroke="#333"/><circle cx="'+x+'" cy="'+y+'" r="17" fill="#ffd600" opacity="'+f+'"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="14" font-weight="700" fill="#111">'+(i+1)+'</text>';
  };
  var svg=function(mode,n,v,sw,gone,r){
    var s='<svg xmlns="'+NS+'" class="g108e-svg" viewBox="0 0 320 240" role="img" aria-label="Schéma de circuit" style="background:#fff">',i,w='fill="none" stroke="#333" stroke-width="3"';
    if(mode==='s'){
      s+='<path d="M40 40 H280 V200 H40 Z" '+w+'/>';
      for(i=0;i<n;i++)s+=bulb(160+(i-(n-1)/2)*70,40,i,r.volts[i],v,gone[i]);
    }else{
      s+='<path d="M40 40 H'+(100+(n-1)*70)+' M40 200 H'+(100+(n-1)*70)+' M40 40 V200" '+w+'/>';
      for(i=0;i<n;i++){var x=100+i*70;s+='<path d="M'+x+' 40 V200" '+w+'/>'+bulb(x,120,i,r.volts[i],v,gone[i]);}
    }
    s+='<rect x="24" y="92" width="32" height="56" fill="#fff" stroke="#333"/><text x="40" y="112" text-anchor="middle" font-size="16" fill="#111">+</text><text x="40" y="138" text-anchor="middle" font-size="16" fill="#111">−</text>';
    s+='<rect x="48" y="188" width="56" height="24" fill="#fff"/><circle cx="52" cy="200" r="4"/><circle cx="100" cy="200" r="4"/><path d="M52 200 L'+(sw?'100 200':'92 178')+'" stroke="#c62828" stroke-width="4"/>';
    return s+'</svg>';
  };
  var draw=function(){
    var m=$('mode').value,n=+$('count').value,v=+$('volt').value,r=calc(m,n,v,on,out);
    $('draw').innerHTML=svg(m,n,v,on,out,r);
    var box=$('bulbs');box.innerHTML='';
    for(var i=0;i<n;i++)(function(i){var b=document.createElement('button');b.type='button';b.className='g73-b';
      b.textContent=(out[i]?'Remettre l\'ampoule ':'Retirer l\'ampoule ')+(i+1);b.onclick=function(){out[i]=!out[i];draw();};box.appendChild(b);})(i);
    var first=r.volts.filter(function(x){return x>0;})[0]||0;
    $('out').textContent='Allumées : '+r.lit+' sur '+n+'. Tension sur chaque ampoule allumée : '+num(first)+' volts. Courant de la pile : '+num(r.I)+' ampères (en supposant '+R+' ohms par ampoule).';
    $('sw').textContent=on?'L\'interrupteur est fermé (cliquez pour ouvrir)':'L\'interrupteur est ouvert (cliquez pour fermer)';$('sw').setAttribute('aria-pressed',on);
  };
  $('sw').onclick=function(){on=!on;draw();};
  ['mode','count','volt'].forEach(function(i){$(i).onchange=function(){out=[false,false,false];draw();};});
  var quiz=function(){
    var m=rnd(2)?'s':'p',n=2+rnd(2),sw=rnd(4)>0,k=rnd(2),gone=[false,false,false];if(k)gone[rnd(n)]=true;
    var lit=calc(m,n,9,sw,gone).lit;
    $('q').textContent=n+' ampoules branchées en '+(m==='s'?'Série':'Parallèle')+', l\'interrupteur est '+(sw?'fermé':'Ouvrir')+(k?', et une ampoule a été retirée':'')+'. Combien d\'ampoules vont s\'allumer ?';
    options(['0','1','2','3'],String(lit),'Vont s\'allumer : '+lit+'.');
  };
  $('next').onclick=quiz;
  $('print').onclick=function(){
    var e=[false,false,false],h='<h3>Circuit électrique : à côté de chaque schéma, écrivez montage en série ou en parallèle, et ce qui se passera si l\'on retire l\'ampoule 1</h3><p>Nom : __________</p>';
    ['s','p'].forEach(function(m){h+=svg(m,3,9,false,e,{volts:[0,0,0]})+'<p>Type de montage : ______ &nbsp; Sans l\'ampoule 1 : ______________</p>';});
    printSheet(h);
  };
  draw();quiz();
}
})();
