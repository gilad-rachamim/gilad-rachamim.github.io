(function(){document.documentElement.classList.add('js');var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!rm){document.querySelectorAll('.world').forEach(function(w){w.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;var r=w.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;w.style.transform='rotateY('+(x*16)+'deg) rotateX('+(-y*12)+'deg)';});w.addEventListener('pointerleave',function(){w.style.transform='';});});}
var els=document.querySelectorAll('.rv');if('IntersectionObserver' in window&&!rm){var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}});},{rootMargin:'0px 0px -8% 0px'});els.forEach(function(e){io.observe(e);});}else{els.forEach(function(e){e.classList.add('in');});}
var wr=document.querySelector('.worlds');if(wr&&wr.children.length){var mid=wr.children[Math.min(1,wr.children.length-1)];if(wr.scrollWidth>wr.clientWidth+4){wr.scrollLeft=0;}}
})();
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-ch]');if(!a||!window.gtag)return;
var t=a.getAttribute('data-ch');gtag('event',t,{product:a.getAttribute('data-p')||'',place:a.getAttribute('data-pl')||''});});
