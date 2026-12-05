/* "From flower to packet": scroll-driven story of a Siddhant onion seed.
   Drawn live on a canvas inside any <section class="ostory">. The scroll position drives every stage,
   so scrolling back plays it in reverse. */
(function(){
var SECS=document.querySelectorAll('.ostory');if(!SECS.length)return;
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var PACKS=['images/products/onion-vardhan.png','images/products/pink-star.png'].map(function(s){var i=new Image();i.src=s;return i});
var PI=Math.PI;
function clamp(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,t){return a+(b-a)*t}
function ease(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}
function hex(c){var n=parseInt(c.slice(1),16);return [n>>16,n>>8&255,n&255]}
function mix(c1,c2,t){var a=hex(c1),b=hex(c2);return 'rgb('+Math.round(lerp(a[0],b[0],t))+','+Math.round(lerp(a[1],b[1],t))+','+Math.round(lerp(a[2],b[2],t))+')'}
function rnd(seed){var s=seed;return function(){s=(s*16807)%2147483647;return (s-1)/2147483646}}
/* stage boundaries: field, harvest, thresh, clean, treat, pack, varieties */
var B=[0,.14,.30,.46,.61,.75,.88,1];

[].forEach.call(SECS,setup);

function setup(sec){
  var cv=sec.querySelector('.os-cv'),ctx=cv.getContext('2d');
  var caps=[].slice.call(sec.querySelectorAll('.os-caps li')),fin=sec.querySelector('.os-final'),bar=sec.querySelector('.os-bar i'),dots=[].slice.call(sec.querySelectorAll('.os-dots i'));
  var W=0,H=0,u=1,plants=[],pile=[],seeds=[],flow=[],tumble=[],stars=[],running=false,target=0,p=0,lastIdx=-2;

  function build(){
    var r=rnd(11),dpr=Math.min(2,window.devicePixelRatio||1);
    W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;
    cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
    u=Math.max(.45,Math.min(W/1100,H/760));if(H>W*1.2)u=Math.max(u,W/600);
    var hz=H*.5;plants=[];
    for(var row=0;row<6;row++){
      var d=row/5,y=hz+(H-hz)*(.05+.82*Math.pow(d,1.2)),s=(.45+d*1.05)*u*1.2,gap=74*s,off=(row%2)*gap/2;
      for(var x=-gap+off;x<W+gap;x+=gap)plants.push({x:x+(r()-.5)*gap*.35,y:y,s:s,ph:r()*6.3,row:row,h:58+r()*26});
    }
    var cx=W*.5,fy=H*.74;pile=[];
    for(var i=0;i<54;i++){var a=r()*PI,rr=Math.sqrt(r());pile.push({x:cx+Math.cos(a)*rr*220*u,y:fy-8*u-Math.sin(a)*rr*95*u,ph:r()*6.3})}
    seeds=[];
    for(i=0;i<460;i++){var o=pile[i%pile.length],lx=cx+(r()-.5)*W*.5*Math.pow(r(),.7),dist=Math.abs(lx-cx)/(W*.26);
      seeds.push({x:o.x,y:o.y,lx:lx,ly:fy+34*u-Math.max(0,1-dist)*34*u+r()*7*u,d:r(),hh:(70+r()*200)*u,rot:r()*PI})}
    flow=[];for(i=0;i<190;i++)flow.push({o:r(),j:r()-.5,ch:r()<.22,rot:r()*PI});
    tumble=[];for(i=0;i<90;i++)tumble.push({a:r()*PI*2,rr:.25+r()*.65,sp:.6+r()*.8});
    stars=[];for(i=0;i<40;i++)stars.push({x:r(),y:r(),s:.3+r()*.7,k:r()<.5?0:1,sp:.2+r()*.5,ph:r()*6.3});
  }

  /* ---------- drawing helpers ---------- */
  function sky(top,bot,hz){var g=ctx.createLinearGradient(0,0,0,hz);g.addColorStop(0,top);g.addColorStop(1,bot);ctx.fillStyle=g;ctx.fillRect(0,0,W,hz+2)}
  function ground(hz,top,bot){var g=ctx.createLinearGradient(0,hz,0,H);g.addColorStop(0,top);g.addColorStop(1,bot);ctx.fillStyle=g;ctx.fillRect(0,hz,W,H-hz)}
  function hills(hz,col){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,hz);for(var x=0;x<=W;x+=W/12)ctx.lineTo(x,hz-(18+14*Math.sin(x*.004)+10*Math.sin(x*.011))*u);ctx.lineTo(W,hz);ctx.closePath();ctx.fill()}
  function umbel(x,y,rad,m,alpha){
    ctx.globalAlpha=alpha;
    ctx.fillStyle=mix('#f6f3e8','#cdb57d',m);ctx.beginPath();ctx.arc(x,y,rad,0,PI*2);ctx.fill();
    var n=14;for(var i=0;i<n;i++){var a=i/n*PI*2+.3,px=x+Math.cos(a)*rad*.72,py=y+Math.sin(a)*rad*.72;
      ctx.fillStyle=mix('#ffffff','#e3d3a6',m);ctx.beginPath();ctx.arc(px,py,rad*.26,0,PI*2);ctx.fill();
      ctx.fillStyle=m>.35&&i%3===0?'#151515':mix('#c8b6d8','#8e7a58',m);ctx.beginPath();ctx.arc(px,py,rad*.1,0,PI*2);ctx.fill();}
    ctx.globalAlpha=1;
  }
  function plant(pl,top,m,stemFrac,tm){
    var sw=reduce?0:Math.sin(tm*1.3+pl.ph)*3*pl.s,h=pl.h*pl.s*stemFrac;
    ctx.strokeStyle='#4f8f3a';ctx.lineWidth=Math.max(1,2.2*pl.s);ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(pl.x,pl.y);ctx.quadraticCurveTo(pl.x+sw*.3,pl.y-h*.5,pl.x+sw,pl.y-h);ctx.stroke();
    ctx.strokeStyle='#6aa84f';ctx.lineWidth=Math.max(1,1.6*pl.s);
    ctx.beginPath();ctx.moveTo(pl.x,pl.y);ctx.quadraticCurveTo(pl.x-10*pl.s,pl.y-22*pl.s,pl.x-16*pl.s,pl.y-34*pl.s);ctx.moveTo(pl.x,pl.y);ctx.quadraticCurveTo(pl.x+9*pl.s,pl.y-20*pl.s,pl.x+15*pl.s,pl.y-30*pl.s);ctx.stroke();
    if(top)umbel(pl.x+sw,pl.y-h,12*pl.s,m,1);
    return {x:pl.x+sw,y:pl.y-pl.h*pl.s};
  }
  var CLOTH=['#c0392b','#d35400','#1f6fb2','#8e44ad'];
  function worker(x,y,s,ci,tm,carried){
    var step=reduce?0:Math.sin(tm*6+ci)*.35;
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    ctx.strokeStyle='#5a3b2a';ctx.lineWidth=5;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(0,-38);ctx.lineTo(Math.sin(step)*16,0);ctx.moveTo(0,-38);ctx.lineTo(-Math.sin(step)*16,0);ctx.stroke();
    ctx.fillStyle=CLOTH[ci%4];ctx.beginPath();ctx.moveTo(-13,-34);ctx.lineTo(13,-34);ctx.lineTo(9,-78);ctx.lineTo(-9,-78);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#8d5a3b';ctx.lineWidth=4.5;ctx.beginPath();ctx.moveTo(6,-72);ctx.lineTo(24,-58+Math.sin(tm*5+ci)*4);ctx.stroke();
    ctx.fillStyle='#8d5a3b';ctx.beginPath();ctx.arc(0,-88,10,0,PI*2);ctx.fill();
    ctx.fillStyle=CLOTH[(ci+2)%4];ctx.beginPath();ctx.arc(0,-91,11,PI*1.05,PI*1.95);ctx.fill();
    ctx.fillStyle='#a0703a';ctx.beginPath();ctx.ellipse(-16,-50,15,11,0,0,PI);ctx.fill();
    ctx.strokeStyle='#7a5226';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(-16,-50,15,4,0,0,PI*2);ctx.stroke();
    for(var i=0;i<Math.min(carried,7);i++){ctx.fillStyle='#f3eedf';ctx.beginPath();ctx.arc(-26+i*3.4,-53-(i%2)*3,4,0,PI*2);ctx.fill()}
    ctx.restore();
    return {x:x-16*s,y:y-54*s};
  }
  function seed(x,y,r,rot,col){ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,r*1.6,r,rot,0,PI*2);ctx.fill()}
  function pathPoint(P,f){var L=[],tot=0,i;for(i=1;i<P.length;i++){var l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);L.push(l);tot+=l}
    var d=f*tot;for(i=0;i<L.length;i++){if(d<=L[i]){var k=d/L[i];return [lerp(P[i][0],P[i+1][0],k),lerp(P[i][1],P[i+1][1],k),i]}d-=L[i]}return [P[P.length-1][0],P[P.length-1][1],L.length-1]}

  /* ---------- scenes (t: 0..1 progress inside the stage, tm: seconds) ---------- */
  function field(t,tm){
    var hz=H*.5;sky('#a9d8ec','#eef6df',hz);
    ctx.fillStyle='rgba(255,236,160,.9)';ctx.beginPath();ctx.arc(W*.82,H*.16,40*u,0,PI*2);ctx.fill();
    hills(hz,'#8fbf7a');ground(hz,'#7c5c34','#5a4125');
    for(var i=0;i<plants.length;i++)plant(plants[i],true,t*.55,1,tm);
  }
  function harvest(t,tm){
    var hz=H*.5;sky('#a9d8ec','#eef6df',hz);
    ctx.fillStyle='rgba(255,236,160,.9)';ctx.beginPath();ctx.arc(W*.82,H*.16,40*u,0,PI*2);ctx.fill();
    hills(hz,'#8fbf7a');ground(hz,'#7c5c34','#5a4125');
    var X=lerp(-.12*W,1.18*W,t),wrows=[1,3,5],baskets={},counts={1:0,3:0,5:0};
    plants.forEach(function(pl){var wr=pl.row<2?1:pl.row<4?3:5;if(X-(5-wr)*18*u>pl.x)counts[wr]++});
    var rowLast=-1;
    for(var i=0;i<plants.length;i++){
      var pl=plants[i];
      if(pl.row!==rowLast){if(wrows.indexOf(rowLast)>-1)drawW(rowLast);rowLast=pl.row}
      var wr=pl.row<2?1:pl.row<4?3:5,wx=X-(5-wr)*18*u,h=clamp((wx-pl.x)/(110*pl.s),0,1);
      var top=plant(pl,h<=0,.6,h>0?.62:1,tm);
      if(h>0&&h<1){var bx=wx-12*u,by=pl.y-60*pl.s,e=ease(h);umbel(lerp(top.x,bx,e),lerp(top.y,by,e)-Math.sin(e*PI)*40*pl.s,12*pl.s*(1-e*.4),.6,1)}
    }
    drawW(5);
    function drawW(r){var py=null,s=null;for(var k=0;k<plants.length;k++)if(plants[k].row===r){py=plants[k].y;s=plants[k].s;break}
      if(py===null)return;worker(X-(5-r)*18*u+14*u,py+4*s,s*.95,r,tm,Math.floor(counts[r]/3))}
  }
  function thresh(t,tm){
    var hz=H*.48;sky('#f6d9a0','#f8ecd2',hz);ground(hz,'#e2cf9c','#c9b27a');
    var cx=W*.5,fy=H*.74;
    ctx.fillStyle='#2f6f9f';ctx.beginPath();ctx.ellipse(cx,fy+20*u,W*.36,70*u,0,0,PI*2);ctx.fill();
    ctx.fillStyle='rgba(0,0,0,.12)';ctx.beginPath();ctx.ellipse(cx,fy+28*u,W*.34,58*u,0,0,PI*2);ctx.fill();
    var dry=clamp(t*2.6,0,1),burst=clamp((t-.28)/.5,0,1);
    pile.forEach(function(o){var sh=burst>0&&burst<1&&!reduce?Math.sin(tm*40+o.ph)*2*u:0;umbel(o.x+sh,o.y,(15-6*burst)*u,.4+dry*.6,1-burst*.55)});
    var swing=t<.8&&!reduce?Math.sin(tm*7):-.6,wx=cx+W*.27,wy=fy-6*u;
    var w=worker(wx,wy,u*1.25,0,0,0);
    ctx.save();ctx.translate(wx+20*u,wy-72*u);ctx.rotate(-1.2+swing*.7);ctx.strokeStyle='#7a5226';ctx.lineWidth=7*u;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-150*u,0);ctx.stroke();ctx.restore();
    seeds.forEach(function(sd){var tau=clamp((t-.3-sd.d*.35)/.38,0,1);if(!tau)return;
      var x=lerp(sd.x,sd.lx,tau),y=lerp(sd.y,sd.ly,tau)-Math.sin(tau*PI)*sd.hh;seed(x,y,2.3*u,sd.rot+tau*6,'#141414')});
  }
  function clean(t,tm){
    ctx.fillStyle='#e3ebe6';ctx.fillRect(0,0,W,H);ctx.fillStyle='#c7d2cb';ctx.fillRect(0,H*.82,W,H*.18);
    var vib=reduce?0:Math.sin(tm*38)*1.4*u;
    var P=[[W*.22,H*.2],[W*.22,H*.3],[W*.58,H*.4],[W*.6,H*.45],[W*.28,H*.55],[W*.27,H*.6],[W*.6,H*.7],[W*.64,H*.82]];
    ctx.fillStyle='#8b9a93';ctx.beginPath();ctx.moveTo(W*.15,H*.08);ctx.lineTo(W*.29,H*.08);ctx.lineTo(W*.235,H*.2);ctx.lineTo(W*.205,H*.2);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#5d6b64';ctx.lineWidth=7*u;ctx.lineCap='round';
    [[2,3],[4,5],[6,7]].forEach(function(seg){var a=P[seg[0]-1],b=P[seg[0]];ctx.beginPath();ctx.moveTo(a[0],a[1]+6*u+vib);ctx.lineTo(b[0],b[1]+6*u+vib);ctx.stroke()});
    ctx.strokeStyle='#9fb0a8';ctx.lineWidth=3*u;for(var k=0;k<3;k++){var a=P[k*2+1],b=P[k*2+2];for(var q=.1;q<.95;q+=.08){var x=lerp(a[0],b[0],q),y=lerp(a[1],b[1],q)+10*u+vib;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+5*u);ctx.stroke()}}
    ctx.fillStyle='#5d6b64';ctx.fillRect(W*.56,H*.8,W*.16,H*.12);ctx.fillStyle='#2a2f2c';ctx.fillRect(W*.57,H*.81,W*.14,H*.03);
    var fx=W*.1,fy2=H*.36;ctx.fillStyle='#5d6b64';ctx.beginPath();ctx.arc(fx,fy2,34*u,0,PI*2);ctx.fill();
    ctx.save();ctx.translate(fx,fy2);ctx.rotate(reduce?0:tm*12);ctx.fillStyle='#c8d4ce';for(var b=0;b<4;b++){ctx.rotate(PI/2);ctx.beginPath();ctx.ellipse(0,-16*u,7*u,15*u,0,0,PI*2);ctx.fill()}ctx.restore();
    for(var w=0;w<4;w++){ctx.strokeStyle='rgba(120,150,140,.35)';ctx.lineWidth=2*u;var yy=fy2-20*u+w*13*u,o2=((tm*120+w*40)%120)*u;ctx.beginPath();ctx.moveTo(fx+40*u+o2,yy);ctx.lineTo(fx+80*u+o2,yy);ctx.stroke()}
    var vis=clamp(.25+t*3,0,1);
    flow.forEach(function(f,i){if(i/flow.length>vis)return;var ph=((reduce?0:tm*.11)+f.o)%1,pt=pathPoint(P,ph),x=pt[0],y=pt[1]+f.j*6*u+vib;
      if(f.ch){if(ph>.22){var k2=(ph-.22)*4;x+=k2*W*.5;y-=k2*90*u;if(x>W)return}ctx.fillStyle='rgba(201,164,106,.9)';ctx.beginPath();ctx.ellipse(x,y,5*u,2.5*u,f.rot+ph*8,0,PI*2);ctx.fill()}
      else seed(x,y,2.4*u,f.rot,'#151515')});
    var dx=W*.83,dy=H*.6,dr=Math.min(95*u,W*.12);
    ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(dx,dy,dr,0,PI*2);ctx.fill();ctx.strokeStyle='#a9bdb4';ctx.lineWidth=3*u;ctx.stroke();
    ctx.fillStyle='#d9ecd9';ctx.beginPath();ctx.arc(dx,dy,dr*.86,0,PI*2);ctx.fill();
    var grow=clamp((t-.25)/.6,0,1);
    for(var gy=-2;gy<=2;gy++)for(var gx=-2;gx<=2;gx++){if(gx*gx+gy*gy>6)continue;var sx=dx+gx*dr*.3,sy=dy+gy*dr*.3;
      seed(sx,sy,2.4*u,.4,'#151515');if(grow>0){ctx.strokeStyle='#4caf50';ctx.lineWidth=2*u;ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo(sx+8*u*grow,sy-10*u*grow,sx+4*u*grow,sy-22*u*grow);ctx.stroke()}}
    for(var c=0;c<3;c++){var on=t>.35+c*.2,cx2=dx-dr*.7+c*dr*.7,cy2=dy+dr+30*u;
      ctx.fillStyle=on?'#3b9a68':'rgba(59,154,104,.18)';ctx.beginPath();ctx.arc(cx2,cy2,15*u,0,PI*2);ctx.fill();
      if(on){ctx.strokeStyle='#fff';ctx.lineWidth=3*u;ctx.beginPath();ctx.moveTo(cx2-6*u,cy2);ctx.lineTo(cx2-1*u,cy2+5*u);ctx.lineTo(cx2+7*u,cy2-5*u);ctx.stroke()}}
  }
  function treat(t,tm){
    ctx.fillStyle='#dde7e1';ctx.fillRect(0,0,W,H);ctx.fillStyle='#c4d0c9';ctx.fillRect(0,H*.84,W,H*.16);
    var cx=W*.5,cy=H*.52,R=Math.min(170*u,W*.22),coat=clamp(t*1.5,0,1),rot=(reduce?0:tm*1.4)+t*9;
    ctx.fillStyle='#7f8f88';ctx.fillRect(cx-R*.9,cy+R*.85,R*.25,H*.84-(cy+R*.85));ctx.fillRect(cx+R*.65,cy+R*.85,R*.25,H*.84-(cy+R*.85));
    var inA=[W*.08,H*.12],inB=[cx-R*.55,cy-R*.6];ctx.strokeStyle='#8b9a93';ctx.lineWidth=26*u;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(inA[0],inA[1]);ctx.lineTo(inB[0],inB[1]);ctx.stroke();
    for(var i=0;i<26;i++){var f=((reduce?0:tm*.5)+i/26)%1;seed(lerp(inA[0],inB[0],f),lerp(inA[1],inB[1],f)-4*u,2.4*u,i,'#151515')}
    ctx.fillStyle='#5d6b64';ctx.beginPath();ctx.arc(cx,cy,R,0,PI*2);ctx.fill();
    ctx.fillStyle='#3d4743';ctx.beginPath();ctx.arc(cx,cy,R*.86,0,PI*2);ctx.fill();
    ctx.save();ctx.translate(cx,cy);ctx.rotate(rot);ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=10*u;for(var k=0;k<6;k++){ctx.rotate(PI/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,R*.86);ctx.stroke()}ctx.restore();
    var col=mix('#151515','#c2185b',coat);
    tumble.forEach(function(s){var a=s.a+rot*s.sp,rr=R*.8*s.rr;seed(cx+Math.cos(a)*rr,cy+Math.abs(Math.sin(a))*rr*.9,2.8*u,a,col)});
    ctx.strokeStyle='#e8eeeb';ctx.lineWidth=6*u;ctx.beginPath();ctx.arc(cx,cy,R*.93,0,PI*2);ctx.stroke();
    var nx=cx+R*.15,ny=cy-R*1.25;ctx.fillStyle='#8b9a93';ctx.fillRect(nx-6*u,ny-60*u,12*u,60*u);ctx.fillRect(nx-18*u,ny-6*u,36*u,10*u);
    if(t>.05)for(var d=0;d<14;d++){var f2=((reduce?0:tm*1.6)+d/14)%1;ctx.fillStyle='rgba(194,24,91,'+(0.75-f2*.5)+')';ctx.beginPath();ctx.arc(nx+Math.sin(d*2.3)*f2*R*.35,ny+8*u+f2*R*.55,3.5*u,0,PI*2);ctx.fill()}
    var oA=[cx+R*.7,cy+R*.55],oB=[W*.95,H*.8];ctx.strokeStyle='#8b9a93';ctx.lineWidth=26*u;ctx.beginPath();ctx.moveTo(oA[0],oA[1]);ctx.lineTo(oB[0],oB[1]);ctx.stroke();
    if(t>.2)for(i=0;i<22;i++){var f3=((reduce?0:tm*.5)+i/22)%1;seed(lerp(oA[0],oB[0],f3),lerp(oA[1],oB[1],f3)-4*u,2.4*u,i,col)}
  }
  function pack(t,tm){
    ctx.fillStyle='#e6ede8';ctx.fillRect(0,0,W,H);ctx.fillStyle='#cdd8d1';ctx.fillRect(0,H*.86,W,H*.14);
    var cx=W*.5,top=H*.12,bodyW=Math.min(230*u,W*.3),bodyB=H*.6,nozY=H*.66,beltY=H*.8;
    ctx.fillStyle='#9aa8a1';ctx.beginPath();ctx.moveTo(cx-bodyW*.7,top);ctx.lineTo(cx+bodyW*.7,top);ctx.lineTo(cx+bodyW*.2,top+70*u);ctx.lineTo(cx-bodyW*.2,top+70*u);ctx.closePath();ctx.fill();
    ctx.fillStyle='#c2185b';ctx.beginPath();ctx.moveTo(cx-bodyW*.6,top+8*u);ctx.lineTo(cx+bodyW*.6,top+8*u);ctx.lineTo(cx+bodyW*.5,top+20*u);ctx.lineTo(cx-bodyW*.5,top+20*u);ctx.closePath();ctx.fill();
    ctx.fillStyle='#b9c4be';ctx.fillRect(cx-bodyW/2,top+70*u,bodyW,bodyB-top-70*u);
    ctx.fillStyle='#ffffff';ctx.fillRect(cx-bodyW/2+14*u,top+90*u,bodyW*.45,bodyB-top-130*u);
    ctx.fillStyle='#c2185b';var lvl=.3+.5*(1-((t*6)%1));ctx.fillRect(cx-bodyW/2+14*u,top+90*u+(bodyB-top-130*u)*(1-lvl),bodyW*.45,(bodyB-top-130*u)*lvl);
    for(var l=0;l<3;l++){var blink=reduce?1:(Math.sin(tm*4+l*2)>0?1:.25);ctx.fillStyle=['#2ecc71','#f1c40f','#3498db'][l];ctx.globalAlpha=blink;ctx.beginPath();ctx.arc(cx+bodyW*.25,top+105*u+l*26*u,7*u,0,PI*2);ctx.fill();ctx.globalAlpha=1}
    ctx.fillStyle='#7d8a84';ctx.fillRect(cx-14*u,bodyB,28*u,nozY-bodyB);ctx.beginPath();ctx.moveTo(cx-26*u,nozY);ctx.lineTo(cx+26*u,nozY);ctx.lineTo(cx+12*u,nozY+12*u);ctx.lineTo(cx-12*u,nozY+12*u);ctx.closePath();ctx.fill();
    ctx.fillStyle='#2f3633';ctx.fillRect(0,beltY,W,16*u);
    var sp=Math.max(150*u,W*.16),shift=t*7*sp;
    for(var r=0;r<W/(40*u)+2;r++){var rx=((r*40*u-shift)%(W+40*u)+W+40*u)%(W+40*u);ctx.fillStyle='#55605b';ctx.beginPath();ctx.arc(rx,beltY+8*u,6*u,0,PI*2);ctx.fill()}
    var ph=(H*.2),pw=ph*.72;
    for(var k=-3;k<14;k++){
      var x=cx+(t*7-k)*sp;if(x<-pw||x>W+pw)continue;
      var filled=x>cx+4*u,img=PACKS[(k%2+2)%2];
      if(filled&&img.complete&&img.naturalWidth){var ih=ph,iw=ih*img.naturalWidth/img.naturalHeight;ctx.drawImage(img,x-iw/2,beltY-ih,iw,ih);
        var since=(x-cx)/sp;if(since<.25){ctx.fillStyle='rgba(255,255,255,'+(0.8-since*3)+')';ctx.fillRect(x-iw/2,beltY-ih-6*u,iw,10*u)}}
      else{ctx.fillStyle='#d9dfdc';ctx.strokeStyle='#aab5af';ctx.lineWidth=2*u;ctx.beginPath();ctx.rect(x-pw/2,beltY-ph*.55,pw,ph*.55);ctx.fill();ctx.stroke()}
      if(Math.abs(x-cx)<sp*.25)for(var s=0;s<16;s++){var f=((reduce?0:tm*2.2)+s/16)%1;seed(cx+Math.sin(s*1.7)*6*u,nozY+12*u+f*(beltY-ph*.5-nozY-12*u),2.4*u,s,'#c2185b')}
    }
  }
  function finale(t,tm){
    var g=ctx.createRadialGradient(W*.5,H*.45,10,W*.5,H*.5,Math.max(W,H)*.75);g.addColorStop(0,'#1d4a32');g.addColorStop(1,'#0b2116');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    stars.forEach(function(s){var img=PACKS[s.k];if(!img.complete||!img.naturalWidth)return;var y=((s.y-(reduce?0:tm*.012*s.sp)-t*.2)%1+1)%1,ih=70*u*s.s,iw=ih*img.naturalWidth/img.naturalHeight;
      ctx.globalAlpha=.10+.08*s.s;ctx.save();ctx.translate(s.x*W,y*H);ctx.rotate(Math.sin(tm*.3+s.ph)*.3);ctx.drawImage(img,-iw/2,-ih/2,iw,ih);ctx.restore()});
    ctx.globalAlpha=1;
  }
  var SCENES=[field,harvest,thresh,clean,treat,pack,finale];

  function frame(tm){
    if(!W)build();if(!W)return;
    p+=(target-p)*(reduce?1:.14);if(Math.abs(target-p)<.0004)p=target;
    var seg=0;while(seg<6&&p>=B[seg+1])seg++;
    var lt=clamp((p-B[seg])/(B[seg+1]-B[seg]),0,1);
    ctx.clearRect(0,0,W,H);
    if(seg>0&&lt<.12){SCENES[seg-1](1,tm);ctx.globalAlpha=lt/.12;ctx.save();SCENES[seg](lt,tm);ctx.restore();ctx.globalAlpha=1}
    else SCENES[seg](lt,tm);
    var idx=seg<6?seg:6;
    if(idx!==lastIdx){lastIdx=idx;caps.forEach(function(c,i){c.classList.toggle('on',i===idx)});dots.forEach(function(d,i){d.classList.toggle('on',i<=idx)});fin.classList.toggle('on',idx===6);sec.classList.toggle('os-final-on',idx===6);sec.classList.toggle('os-past',idx>=2)}
    bar.style.width=(p*100)+'%';
  }
  function measure(){var r=sec.getBoundingClientRect(),span=sec.offsetHeight-innerHeight;target=span>0?clamp(-r.top/span,0,1):0}
  function loop(now){frame(now/1000);if(running)requestAnimationFrame(loop)}
  addEventListener('scroll',measure,{passive:true});
  addEventListener('resize',function(){W=0;build();measure()});
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!running){running=true;measure();requestAnimationFrame(loop)}else if(!v)running=false},{rootMargin:'100px'}).observe(sec);
  }else{running=true;requestAnimationFrame(loop)}
  PACKS.forEach(function(i){i.onload=function(){if(!running)frame(performance.now()/1000)}});
  measure();build();frame(0);
}
})();
