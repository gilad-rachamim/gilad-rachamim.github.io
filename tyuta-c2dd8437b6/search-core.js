// free-question search: field weights x idf over word forms (same idea as the rabbi's Telegram bot)
// SC.init(rows, df, N, syn, weak, filler, nodes) ; SC.search(query, scope) -> [{row, score, found, total}]
var SC=(function(){
var PRE='והבכלמש',FW=[4,3,2,1],FN=['title','tags','question','answer'];
function fin(s){return s.replace(/[֑-ׇ]/g,'').replace(/["'״׳`]/g,'').replace(/ך/g,'כ').replace(/ם/g,'מ').replace(/ן/g,'נ').replace(/ף/g,'פ').replace(/ץ/g,'צ')}
function toks(s){return fin(s||'').match(/[א-ת]+/g)||[]}
function base(w){for(var i=0;i<3;i++){if(w.length>3&&PRE.indexOf(w[0])>=0)w=w.slice(1);else break}
 if(w.length>=5&&(w.slice(-2)==='ימ'||w.slice(-2)==='ות'))w=w.slice(0,-2);else if(w.length>=4&&'הת'.indexOf(w[w.length-1])>=0)w=w.slice(0,-1);return w}
function forms(w){var o={};o[w]=1;if(w.length>=4&&PRE.indexOf(w[0])>=0)o[w.slice(1)]=1;
 Object.keys(o).forEach(function(f){if(f.length>=5&&(f.slice(-2)==='ימ'||f.slice(-2)==='ות'))o[f.slice(0,-2)]=1;if(f.length>=4&&'הת'.indexOf(f[f.length-1])>=0)o[f.slice(0,-1)]=1});return Object.keys(o)}
var D={};
function bs(a,x){var lo=0,hi=a.length-1;while(lo<hi){var m=(lo+hi+1)>>1;if(a[m]<=x)lo=m;else hi=m-1}return lo}
function init(rows,df,N,syn,weak,filler,nodes){
 D.rows=rows;D.df=df;D.N=N;D.nodes=nodes||{};
 D.fill={};(filler||'').split(' ').forEach(function(w){if(w)D.fill[fin(w)]=1});
 D.weak={};(weak||[]).forEach(function(w){D.weak[fin(w)]=1});
 D.syn=(syn||[]).map(function(g){return g.map(function(m){return toks(m)})});
 var f=[[],[],[],[]];D.starts=[[],[],[],[]];var n=rows.length;
 for(var f0=0;f0<4;f0++){D.starts[f0]=new Int32Array(n)}
 var parts=[[],[],[],[]],off=[0,0,0,0];
 for(var i=0;i<n;i++){var r=rows[i];var fs=[toks(r[1]).join(' '),toks(String(r[2]).replace(/\|/g,' ')).join(' '),r[4]||'',r[5]||''];
  for(var k=0;k<4;k++){D.starts[k][i]=off[k];parts[k].push(fs[k]);off[k]+=fs[k].length+1}}
 D.big=parts.map(function(p){return '\n'+p.join('\n')+'\n'});for(var k=0;k<4;k++){for(var i2=0;i2<n;i2++)D.starts[k][i2]+=1}
}
function concepts(q){
 var t=toks(q).filter(function(x){return x.length>=2}),out=[],i=0;
 while(i<t.length){var best=null;
  for(var g=0;g<D.syn.length;g++)for(var m=0;m<D.syn[g].length;m++){var mm=D.syn[g][m];if(!mm.length||mm.length>t.length-i)continue;
   var ok=true;for(var k=0;k<mm.length;k++){if(!(t[i+k]===mm[k]||forms(t[i+k]).indexOf(mm[k])>=0)){ok=false;break}}
   if(ok&&(!best||mm.length>best.len))best={g:g,len:mm.length}}
  if(best){out.push({alts:D.syn[best.g],weak:false});i+=best.len;continue}
  if(!D.fill[t[i]]&&t[i].length>=2)out.push({alts:[[t[i]]],weak:!!D.weak[t[i]]});i++}
 return out}
function isD(c){return c===32||c===10}
// rows where a word of the field equals one of the forms of `words` (optional 1-3 prefix letters, optional suffix): literal indexOf scan + local check
function scan(fi,words,out,wmul){
 var big=D.big[fi],st=D.starts[fi],fs={};words.forEach(function(w){forms(w).forEach(function(f){if(f.length>=2)fs[f]=1})});
 var SUF=['','ימ','ות','ה','ת'];
 Object.keys(fs).forEach(function(f){var p=big.indexOf(f);
  while(p>=0){var j=p;while(j>0&&!isD(big.charCodeAt(j-1)))j--;var pl=p-j,ok=pl<=3;
   if(ok){for(var q=j;q<p;q++){if(PRE.indexOf(big[q])<0){ok=false;break}}}
   if(ok){var k=p+f.length,good=false;for(var u=0;u<5&&!good;u++){var sf=SUF[u];if(sf&&big.substr(k,sf.length)!==sf)continue;if(isD(big.charCodeAt(k+sf.length)))good=true}
    if(good){var row=bs(st,j);out[row]=1}}
   p=big.indexOf(f,p+1)}})}
function idfOf(alts){var mx=0;alts.forEach(function(m){m.forEach(function(w){forms(w).forEach(function(f){var d=D.df[base(f)]||0;if(d>mx)mx=d})})});return Math.log((D.N+1)/(mx+1))+0.1}
function search(q,scope,k){
 var cs=concepts(q);if(!cs.length)return {hits:[],total:0};
 var n=D.rows.length,score=new Float32Array(n),found=new Uint8Array(n),strongT=new Uint8Array(n),multi=new Float32Array(n);
 cs.forEach(function(c){
  var cw=new Float32Array(n),cf=new Uint8Array(n),single=c.alts.filter(function(m){return m.length===1}).map(function(m){return m[0]}),phrases=c.alts.filter(function(m){return m.length>1});
  for(var fi=0;fi<4;fi++){var w=FW[fi];
   if(single.length){var set={};scan(fi,single,set);for(var rk in set){if(cw[rk]<w)cw[rk]=w;cf[rk]|=(1<<fi)}}
   phrases.forEach(function(ph){var cand=null;ph.forEach(function(word){var st2={};scan(fi,[word],st2);if(cand===null)cand=st2;else{var nx={};for(var kk in cand)if(st2[kk])nx[kk]=1;cand=nx}});
    for(var kk in cand){var w2=w*1.2;if(cw[kk]<w2)cw[kk]=w2;cf[kk]|=(1<<fi)}})}
  var wgt=idfOf(c.alts)*(c.weak?0.3:1);
  for(var i=0;i<n;i++){if(cw[i]){var extra=0,b=cf[i];for(var k2=0;k2<4;k2++){if(b&(1<<k2))extra++}
    score[i]+=wgt*(cw[i]+0.25*(extra-1));found[i]++;if(cf[i]&1&&!c.weak)strongT[i]++}}
 });
 var total=cs.length,list=[];
 for(var i=0;i<n;i++){if(!found[i])continue;if(scope&&(D.rows[i][3]+'.').indexOf(scope+'.')!==0)continue;
  var cov=found[i]/total;var s=score[i]*cov*cov;if(strongT[i]>=2||strongT[i]===total)s*=1.5;
  list.push([s,i,found[i]])}
 list.sort(function(a,b){return b[0]-a[0]||(D.rows[a[1]][1].length-D.rows[b[1]][1].length)});
 return {hits:list.slice(0,k||8).map(function(x){return {row:D.rows[x[1]],score:x[0],found:x[2]}}),total:total}}
return {init:init,search:search,concepts:concepts,fin:fin,base:base,toks:toks}})();
if(typeof module!=='undefined')module.exports=SC;
