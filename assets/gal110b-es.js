(function(){
var root=document.querySelector('[data-g110b] [data-calc]');if(!root)return;
function $(id){return document.getElementById(id);}
function copy(btn,text){
  var old=btn.textContent;
  function done(m){btn.textContent=m;setTimeout(function(){btn.textContent=old;},1500);}
  if(!navigator.clipboard){done('No se admite copiar');return;}
  navigator.clipboard.writeText(text).then(function(){done('Copiado');},function(){done('No se pudo copiar');});
}
function nikud(){
  var inp=$('g110b-in'),out=$('g110b-out'),stat=root.querySelector('.g110b-stat'),demo=inp.value;
  function run(){
    var s=inp.value.normalize('NFD'),before=s.length;
    if($('g110b-nik').checked)s=s.replace(/[\u05B0-\u05BC\u05BF\u05C1\u05C2\u05C7]/g,'');
    if($('g110b-taam').checked)s=s.replace(/[\u0591-\u05AF\u05BD\u05C4\u05C5]/g,'');
    var removed=before-s.length;
    s=s.replace(/\u034F/g,'');
    if($('g110b-maqaf').checked)s=s.replace(/\u05BE/g,' ');
    if($('g110b-pasuq').checked)s=s.replace(/[\u05C0\u05C3]/g,'').replace(/ {2,}/g,' ');
    out.value=s.normalize('NFC');
    stat.textContent=inp.value?'Caracteres eliminados: '+removed:'Pegue el texto en el cuadro superior.';
  }
  root.addEventListener('input',run);
  root.addEventListener('change',run);
  $('g110b-copy').addEventListener('click',function(){copy(this,out.value);});
  $('g110b-clear').addEventListener('click',function(){inp.value='';run();inp.focus();});
  $('g110b-demo').addEventListener('click',function(){inp.value=demo;run();});
  run();
}
function ascii(){
  var t=$('g110b-text'),conv=$('g110b-conv'),bin=$('g110b-bin'),dec=$('g110b-dec'),last='';
  function b8(n){return ('0000000'+n.toString(2)).slice(-8);}
  function encode(){
    var enc=new TextEncoder(),all=[];conv.textContent='';
    Array.from(t.value).slice(0,200).forEach(function(ch){
      var bytes=Array.from(enc.encode(ch)),tr=document.createElement('tr');
      [ch===' '?'Espacio':ch,ch.codePointAt(0),bytes.map(function(x){return ('0'+x.toString(16)).slice(-2).toUpperCase();}).join(' '),bytes.map(b8).join(' ')].forEach(function(v,i){
        var td=document.createElement('td');if(i>1)td.dir='ltr';td.textContent=v;tr.appendChild(td);
      });
      conv.appendChild(tr);all=all.concat(bytes.map(b8));
    });
    last=all.join(' ');
  }
  function decode(){
    var v=bin.value.trim();
    if(!v){dec.textContent='El resultado aparecerá aquí.';return;}
    var parts=v.split(/\s+/);
    if(parts.length===1&&parts[0].length%8===0)parts=parts[0].match(/.{8}/g)||parts;
    if(!parts.every(function(x){return /^[01]{1,8}$/.test(x);})){dec.textContent='Ingrese solo los dígitos 0 y 1, en grupos de hasta ocho.';return;}
    try{dec.textContent=new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(parts.map(function(x){return parseInt(x,2);})));}
    catch(e){dec.textContent='La secuencia no es texto UTF-8 válido.';}
  }
  var rows=Array.from($('g110b-tbl').rows),q=$('g110b-q'),f=$('g110b-f');
  function filter(){
    var s=q.value.trim(),k=f.value,n=0;
    rows.forEach(function(r){
      var c=r.cells,ok=!k||r.dataset.k===k;
      if(ok&&s){
        if(s.length===1&&!/[0-9]/.test(s))ok=String.fromCharCode(+r.dataset.c)===s;
        else{var u=s.toUpperCase();ok=c[1].textContent===s||c[2].textContent===u||c[3].textContent===s||c[0].textContent.toUpperCase()===u;}
      }
      r.hidden=!ok;if(ok)n++;
    });
    $('g110b-count').textContent=n?n+' caracteres':'No se encontró ningún carácter coincidente.';
  }
  t.addEventListener('input',encode);bin.addEventListener('input',decode);
  q.addEventListener('input',filter);f.addEventListener('change',filter);
  $('g110b-copyb').addEventListener('click',function(){copy(this,last);});
  encode();
}
if(root.dataset.calc==='nikud')nikud();else ascii();
})();
