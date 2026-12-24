(function(){
  function used(how){ if(window.toolUsed) window.toolUsed('tochen_blender',{how:how}); }
  document.addEventListener('click',function(e){
    var c=e.target.closest('[data-copy]');
    if(c){ var t=document.getElementById(c.getAttribute('data-copy')).textContent, old=c.textContent;
      navigator.clipboard.writeText(t).then(function(){ c.textContent='✓ הועתק'; setTimeout(function(){c.textContent=old},1800); used('copy'); }); }
    if(e.target.closest('[data-dl]')) used('download');
  });
})();
