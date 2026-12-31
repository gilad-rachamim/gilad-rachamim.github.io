(function(){
var root=document.querySelector('[data-g109b]');if(!root)return;
function $(i){return document.getElementById('g109b-'+i);}
function fill(ul,items,empty){ul.textContent='';(items.length?items:[empty]).forEach(function(t){var li=document.createElement('li');li.textContent=t;ul.appendChild(li);});}
if($('data')){
  var data=JSON.parse($('data').textContent),m=$('month'),d=$('day');
  var names={};[].forEach.call(m.options,function(o){names[o.value]=o.text;});
  var map={Tishri:'tishrei',Heshvan:'cheshvan',Kislev:'kislev',Tevet:'tevet',Shevat:'shvat',Adar:'adar','Adar I':'adar','Adar II':'adar',Nisan:'nisan',Iyar:'iyar',Sivan:'sivan',Tamuz:'tamuz',Av:'av',Elul:'elul'};
  var show=function(){
    var rows=(data[m.value]||[]).filter(function(r){return r[0]===+d.value;}).map(function(r){return r[1];});
    fill($('out'),rows,'Nosso calendário não tem registro para este dia. Tente o dia seguinte.');
  };
  var today=function(){
    try{
      var parts=new Intl.DateTimeFormat('en-u-ca-hebrew',{day:'numeric',month:'long'}).formatToParts(new Date());
      parts.forEach(function(x){if(x.type==='day')d.value=+x.value;if(x.type==='month'&&map[x.value])m.value=map[x.value];});
    }catch(e){}
    show();
  };
  m.addEventListener('change',show);d.addEventListener('change',show);
  $('today').addEventListener('click',today);
  $('next').addEventListener('click',function(){
    if(+d.value<30){d.value=+d.value+1;}else{d.value=1;m.selectedIndex=(m.selectedIndex+1)%m.options.length;}
    show();
  });
  var norm=function(s){return s.replace(/["'׳״]/g,'').trim();};
  $('q').addEventListener('input',function(){
    var q=norm(this.value),out=[];
    if(q.length<2){$('found').textContent='';return;}
    Object.keys(data).forEach(function(k){data[k].forEach(function(r){if(norm(r[1]).indexOf(q)>-1)out.push(r[1]+': '+r[0]+' de '+names[k]);});});
    fill($('found'),out,'Esse nome não foi encontrado no calendário.');
  });
  today();
}
if($('m')){
  var f=function(x){return x.toLocaleString('pt-BR',{maximumFractionDigits:2});};
  var calc=function(){
    var mm=parseFloat($('m').value),v=parseFloat($('v').value)/parseFloat($('u').value),pm=parseFloat($('pm').value),h=parseFloat($('h').value);
    $('ek').textContent=(mm>=0&&v>=0)?'Energia cinética: '+f(0.5*mm*v*v)+' joules (½ × '+f(mm)+' × '+f(v)+'²)':'Informe uma massa e uma velocidade que não sejam negativas.';
    $('ep').textContent=(pm>=0&&h>=0)?'Energia potencial: '+f(pm*9.81*h)+' joules ('+f(pm)+' × 9.81 × '+f(h)+')':'Informe uma massa e uma altura que não sejam negativas.';
  };
  ['m','v','u','pm','h'].forEach(function(i){$(i).addEventListener('input',calc);$(i).addEventListener('change',calc);});
  calc();
}
var score=root.querySelector('.g109b-score'),right=0,total=root.querySelectorAll('.g109b-q').length;
root.addEventListener('click',function(ev){
  var b=ev.target.closest('.g109b-q button');if(!b)return;
  var q=b.closest('.g109b-q'),ok=b.dataset.i===q.dataset.a;
  q.querySelectorAll('button').forEach(function(x){x.classList.remove('ok','no');});
  b.classList.add(ok?'ok':'no');
  if(!('seen' in q.dataset)){q.dataset.seen=1;if(ok)right++;}
  var seen=root.querySelectorAll('.g109b-q[data-seen]').length;
  score.textContent=(ok?'Correto! ':'Não exatamente, tente de novo. ')+'Na primeira tentativa: '+right+' de '+seen+(seen===total?'. Você terminou todas as perguntas.':'');
});
})();
