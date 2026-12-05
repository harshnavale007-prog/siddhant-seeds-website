/* Red / Gawran onion switch: on the homepage range card and on the Onion page. */
(function(){
function buzz(){if(window.SidBuzz)SidBuzz(10)}

/* ---- homepage range card ---- */
var rc=document.querySelector('.rg-onion');
if(rc){
  var COL={red:['#7a1f4a','#c9487f'],gawran:['#5b2d1a','#b86a4a']};
  var set=function(m){
    if(rc.dataset.mode===m)return;rc.dataset.mode=m;
    [].forEach.call(rc.querySelectorAll('[data-m]'),function(e){
      if(e.tagName==='BUTTON')e.setAttribute('aria-pressed',e.dataset.m===m);else e.hidden=e.dataset.m!==m;
    });
    rc.style.setProperty('--c1',COL[m][0]);rc.style.setProperty('--c2',COL[m][1]);
    rc.classList.remove('flip');void rc.offsetWidth;rc.classList.add('flip');buzz();
  };
  rc.addEventListener('click',function(e){
    var b=e.target.closest('.rg-switch button');
    if(b){e.preventDefault();e.stopPropagation();set(b.dataset.m);return}
    if(e.target.closest('a'))return;
    var a=rc.querySelector('.rg-go:not([hidden])');if(a)a.click();
  });
  /* swipe up/down on the card on phones flips the type too */
  var sx=0,sy=0;
  rc.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
  rc.addEventListener('touchend',function(e){var dy=e.changedTouches[0].clientY-sy,dx=e.changedTouches[0].clientX-sx;
    if(Math.abs(dy)>50&&Math.abs(dy)>Math.abs(dx)*1.6&&e.target.closest('.rg-pic,.rg-name'))set(rc.dataset.mode==='red'?'gawran':'red')},{passive:true});
}

/* ---- Onion page ---- */
var sw=document.querySelector('.on-switch');
if(sw){
  var groups=[].slice.call(document.querySelectorAll('.on-group'));
  var show=function(m,fromClick){
    sw.dataset.m=m;
    [].forEach.call(sw.querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',b.dataset.m===m)});
    groups.forEach(function(g){
      g.hidden=g.dataset.m!==m;
      if(!g.hidden){
        g.classList.remove('on-in');void g.offsetWidth;g.classList.add('on-in');
        var r=g.querySelector('.grid.rail');if(r){r.scrollLeft=0;r.dispatchEvent(new Event('scroll'))}
        [].forEach.call(g.querySelectorAll('.rv'),function(x){x.classList.add('in')});
        [].forEach.call(g.querySelectorAll('.hrv'),function(x){x.classList.add('in')});
      }
    });
    if(fromClick){try{history.replaceState(null,'','#'+m)}catch(e){}buzz()}
  };
  sw.addEventListener('click',function(e){var b=e.target.closest('button');if(b)show(b.dataset.m,true)});
  show(location.hash==='#gawran'?'gawran':'red',false);
  addEventListener('hashchange',function(){var h=location.hash.slice(1);if(h==='red'||h==='gawran')show(h,false)});
}
})();
