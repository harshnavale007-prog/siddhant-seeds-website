/* Farmer testimonial videos from the Siddhant Seeds YouTube channel.
   Renders into any <section class="tvids" data-crop="all|onion|wheat|maize">. Videos load only when tapped. */
(function(){
var V=[
  {id:'Pr0IFWCxNKw',c:'onion',v:'Vardhan onion',n:'श्री. किशोर गव्हाणे',p:'सुलतानपूर, ता. नेवासा, जि. अहिल्यानगर'},
  {id:'p1bKAcZLnR4',c:'onion',v:'Vardhan onion',n:'श्री सोनवणे कांतीलाल',p:'दसाने, ता. सटाणा, जि. नाशिक'},
  {id:'hefR5ZSzBX0',c:'onion',v:'Vardhan onion',n:'दिनेश चौधरी',p:'इंदौर, मध्य प्रदेश'},
  {id:'Y_m9oEjF4Jc',c:'onion',v:'Vardhan onion',n:'कोलते साहेब',p:'श्रीरामपूर'},
  {id:'q0-OEhqyZNY',c:'onion',v:'Pinkstar onion',n:'रामेश्वर डांगी',p:'मध्य प्रदेश'},
  {id:'tZ10jLJo_80',c:'onion',v:'Vardhan onion',n:'श्री. मेघराज जाधव',p:'',s:1},
  {id:'1lEIkRtovMU',c:'wheat',v:'Pruthvi 234 wheat',n:'जीवन नागा',p:'जि. इंदौर, मध्य प्रदेश'},
  {id:'Jf0yUBLoXp4',c:'wheat',v:'Pruthvi 234 wheat',n:'श्री. आण्णासाहेब भाऊसाहेब मगर',p:'ता. संगमनेर, जि. अहिल्यानगर'},
  {id:'J6NpGnYIl00',c:'maize',v:'Hy Maize 110',n:'श्री अनिल मगर',p:'ता. संगमनेर, जि. अहिल्यानगर'}
];
var CROPS={onion:'Onion',wheat:'Wheat',maize:'Maize'};
function T(x){return window.SidT?SidT(x):x}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var play='<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="currentColor"/><path d="M26 20l20 12-20 12z" fill="#0f2a1d"/></svg>';

function card(x){
  return '<button type="button" class="tv-card" data-id="'+x.id+'"'+(x.s?' data-short="1"':'')+' data-cursor="Play" aria-label="'+esc(T('Watch')+': '+x.n+' – '+T(x.v))+'">'+
    '<span class="tv-thumb"><img src="https://i.ytimg.com/vi/'+x.id+'/hqdefault.jpg" alt="" loading="lazy" width="480" height="360"><span class="tv-play">'+play+'</span>'+(x.s?'<span class="tv-short">Short</span>':'')+'<span class="tv-prog"><i></i></span></span>'+
    '<span class="tv-meta"><span class="tv-tag">'+esc(x.v)+'</span><span class="tv-name" lang="mr">'+esc(x.n)+'</span>'+(x.p?'<span class="tv-place" lang="mr">'+esc(x.p)+'</span>':'')+'</span></button>';
}

[].forEach.call(document.querySelectorAll('section.tvids'),function(sec){
  var crop=sec.getAttribute('data-crop')||'all',list=sec.querySelector('.tv-list'),chips=sec.querySelector('.tv-chips');
  function render(c){
    var items=V.filter(function(x){return c==='all'||x.c===c});
    list.innerHTML=items.map(card).join('');
    if(window.SidReapply)SidReapply();
  }
  if(chips){
    var keys=['all'].concat(Object.keys(CROPS));
    chips.innerHTML=keys.map(function(k){var n=k==='all'?V.length:V.filter(function(x){return x.c===k}).length;
      return '<button type="button" class="chip" data-c="'+k+'" aria-pressed="'+(k===crop)+'">'+(k==='all'?'All':CROPS[k])+' <b>'+n+'</b></button>'}).join('');
    chips.addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;
      [].forEach.call(chips.children,function(x){x.setAttribute('aria-pressed',x===b)});render(b.dataset.c)});
  }
  render(crop);
  var pv=sec.querySelector('.tv-prev'),nx=sec.querySelector('.tv-next');
  function step(d){var c=list.querySelector('.tv-card');var w=c?c.getBoundingClientRect().width+18:320;list.scrollBy({left:d*w*2,behavior:'smooth'})}
  if(pv)pv.addEventListener('click',function(){step(-1)});if(nx)nx.addEventListener('click',function(){step(1)});
  function upd(){if(!pv)return;var m=list.scrollWidth-list.clientWidth;pv.disabled=list.scrollLeft<4;nx.disabled=list.scrollLeft>m-4;sec.querySelector('.tv-nav').style.visibility=m>4?'':'hidden'}
  list.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);setTimeout(upd,300);
  if(chips)chips.addEventListener('click',function(){list.scrollLeft=0;setTimeout(upd,50)});
  if(!V.some(function(x){return crop==='all'||x.c===crop}))sec.hidden=true;
});

/* ---- live previews: cycle real frames from the video ---- */
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=window.matchMedia&&matchMedia('(pointer: fine)').matches;
function startPrev(c){
  if(reduce||c._t)return;var img=c.querySelector('.tv-thumb img'),id=c.dataset.id,k=0,frames=['hq1','hq2','hq3'];
  frames.forEach(function(f){var i=new Image();i.src='https://i.ytimg.com/vi/'+id+'/'+f+'.jpg'});
  c.classList.add('prev');
  function tick(){img.src='https://i.ytimg.com/vi/'+id+'/'+frames[k%3]+'.jpg';k++}
  tick();c._t=setInterval(tick,900);
}
function stopPrev(c){if(!c._t)return;clearInterval(c._t);c._t=null;c.classList.remove('prev');c.querySelector('.tv-thumb img').src='https://i.ytimg.com/vi/'+c.dataset.id+'/hqdefault.jpg'}
if(fine){
  document.addEventListener('mouseover',function(e){var c=e.target.closest('.tv-card');if(c)startPrev(c)});
  document.addEventListener('mouseout',function(e){var c=e.target.closest('.tv-card');if(c&&!c.contains(e.relatedTarget))stopPrev(c)});
}else if('IntersectionObserver' in window){
  var pio=new IntersectionObserver(function(es){es.forEach(function(x){x.isIntersecting?startPrev(x.target):stopPrev(x.target)})},{threshold:.92});
  function watchCards(){[].forEach.call(document.querySelectorAll('.tv-card'),function(c){if(!c._w){c._w=1;pio.observe(c)}})}
  watchCards();new MutationObserver(watchCards).observe(document.body,{childList:true,subtree:true});
}

/* ---- player: queue, up next, swipe, auto-play next, share ---- */
var dlg=null,lastFocus=null,queue=[],pos=0,yt=null,ytReady=null;
function byId(id){for(var i=0;i<V.length;i++)if(V[i].id===id)return V[i]}
function loadYT(){
  if(ytReady)return ytReady;
  ytReady=new Promise(function(res,rej){
    if(window.YT&&YT.Player)return res();
    var prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=function(){if(prev)prev();res()};
    var s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=rej;document.head.appendChild(s);
    setTimeout(rej,5000);
  });
  return ytReady;
}
function build(){
  dlg=document.createElement('div');dlg.className='tv-modal';dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');dlg.setAttribute('aria-label','Farmer testimonial video');
  dlg.innerHTML='<div class="tv-box">'+
    '<button type="button" class="tv-close" aria-label="Close video">&times;</button>'+
    '<div class="tv-stage"><button type="button" class="tv-pv" aria-label="Previous video">&#8249;</button><div class="tv-frame"><div class="tv-slot"></div></div><button type="button" class="tv-nx" aria-label="Next video">&#8250;</button></div>'+
    '<div class="tv-info"><div class="tv-who"><span class="tv-tag"></span><b class="tv-name" lang="mr"></b><span class="tv-place" lang="mr"></span></div>'+
    '<div class="tv-acts"><span class="tv-count"></span><button type="button" class="tv-share"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg><span>Share</span></button><a class="tv-yt" target="_blank" rel="noopener">YouTube &rarr;</a></div></div>'+
    '<div class="tv-upnext" aria-label="More farmer videos"></div></div>';
  document.body.appendChild(dlg);
  dlg.addEventListener('click',function(e){
    if(e.target===dlg||e.target.closest('.tv-close'))return close();
    if(e.target.closest('.tv-pv'))return go(pos-1);
    if(e.target.closest('.tv-nx'))return go(pos+1);
    var u=e.target.closest('.tv-up');if(u)return go(+u.dataset.i);
    if(e.target.closest('.tv-share'))share();
  });
  addEventListener('keydown',function(e){if(!dlg.classList.contains('on'))return;
    if(e.key==='Escape')close();else if(e.key==='ArrowRight')go(pos+1);else if(e.key==='ArrowLeft')go(pos-1)});
  var sx=0,sy=0;
  dlg.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
  dlg.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)go(pos+(dx<0?1:-1));else if(dy>110&&Math.abs(dy)>Math.abs(dx)*1.5)close()},{passive:true});
}
function render(){
  var x=queue[pos];
  dlg.querySelector('.tv-tag').textContent=T(x.v);
  dlg.querySelector('.tv-name').textContent=x.n;
  var pl=dlg.querySelector('.tv-place');pl.textContent=x.p;pl.hidden=!x.p;
  dlg.querySelector('.tv-count').textContent=(pos+1)+' / '+queue.length;
  dlg.querySelector('.tv-yt').href='https://www.youtube.com/watch?v='+x.id;
  dlg.querySelector('.tv-pv').disabled=pos===0;dlg.querySelector('.tv-nx').disabled=pos===queue.length-1;
  dlg.querySelector('.tv-frame').classList.toggle('vert',!!x.s);
  dlg.querySelector('.tv-upnext').innerHTML=queue.map(function(q,i){return '<button type="button" class="tv-up'+(i===pos?' on':'')+'" data-i="'+i+'" aria-label="'+esc(q.n)+'"'+(i===pos?' aria-current="true"':'')+'><img src="https://i.ytimg.com/vi/'+q.id+'/mqdefault.jpg" alt="" loading="lazy"><span lang="mr">'+esc(q.n)+'</span></button>'}).join('');
  var on=dlg.querySelector('.tv-up.on');if(on)on.scrollIntoView({block:'nearest',inline:'center',behavior:reduce?'auto':'smooth'});
}
function playCurrent(){
  var x=queue[pos],frame=dlg.querySelector('.tv-frame');
  function plain(){yt=null;frame.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+x.id+'?autoplay=1&rel=0&playsinline=1&modestbranding=1" title="Farmer testimonial video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'}
  if(yt&&yt.loadVideoById){try{yt.loadVideoById(x.id);return}catch(e){}}
  frame.innerHTML='<div class="tv-slot"></div>';
  loadYT().then(function(){
    if(queue[pos]!==x||!dlg.classList.contains('on'))return;
    yt=new YT.Player(frame.querySelector('.tv-slot'),{host:'https://www.youtube-nocookie.com',videoId:x.id,width:'100%',height:'100%',
      playerVars:{autoplay:1,rel:0,playsinline:1,modestbranding:1},
      events:{onStateChange:function(ev){if(ev.data===0&&pos<queue.length-1)go(pos+1)}}});
  },plain);
}
function go(i){if(i<0||i>=queue.length||i===pos&&dlg.classList.contains('on')&&yt)return;pos=i;render();playCurrent();if(window.SidBuzz)SidBuzz(8)}
function open(card){
  lastFocus=document.activeElement;if(!dlg)build();
  var list=card.closest('.tv-list');
  queue=[].map.call(list?list.querySelectorAll('.tv-card'):[card],function(c){return byId(c.dataset.id)});
  pos=Math.max(0,queue.indexOf(byId(card.dataset.id)));
  dlg.classList.add('on');document.documentElement.classList.add('tv-open');
  if(window.SidFX&&SidFX.lenis)SidFX.lenis.stop();
  yt=null;render();playCurrent();
  if(window.SidReapply)SidReapply();
  dlg.querySelector('.tv-close').focus();
}
function close(){
  dlg.classList.remove('on');document.documentElement.classList.remove('tv-open');
  try{if(yt&&yt.destroy)yt.destroy()}catch(e){}yt=null;
  dlg.querySelector('.tv-frame').innerHTML='';
  if(window.SidFX&&SidFX.lenis)SidFX.lenis.start();
  if(lastFocus)lastFocus.focus();
}
function share(){
  var x=queue[pos],url='https://www.youtube.com/watch?v='+x.id,text=x.n+' – '+x.v+' | Siddhant Seeds';
  if(navigator.share){navigator.share({title:'Siddhant Seeds farmer video',text:text,url:url}).catch(function(){});return}
  window.open('https://wa.me/?text='+encodeURIComponent(text+' '+url),'_blank','noopener');
}
document.addEventListener('click',function(e){var c=e.target.closest('.tv-card');if(c){e.preventDefault();stopPrev(c);open(c)}});
})();
