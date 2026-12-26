(function(){
  function used(how){ if(window.toolUsed) window.toolUsed('tochen_blender',{how:how}); }
  var v=document.querySelector('video[data-promo]'); if(v) v.addEventListener('play',function(){ used('promo_play'); },{once:true});
  document.addEventListener('click',function(e){
    var c=e.target.closest('[data-copy]');
    if(c){ var t=document.getElementById(c.getAttribute('data-copy')).textContent, old=c.textContent;
      navigator.clipboard.writeText(t).then(function(){ c.textContent='✓ Скопировано'; setTimeout(function(){c.textContent=old},1800); used('copy'); }); }
    if(e.target.closest('[data-dl]')) used('download');
    if(e.target.closest('[data-offer]')) used('ptiach_whatsapp');
  });
})();
