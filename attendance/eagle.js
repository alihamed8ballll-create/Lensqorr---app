/* حركة النسر نفسها من تطبيق الخدمات: شاشة الفتح وشاشات الانتظار */(function(){
var el=document.getElementById('intro');if(!el)return;
var cv=el.querySelector('canvas'),cx=cv.getContext('2d'),stg=el.querySelector('.stg'),P=parts(el);
function parts(e){var q=function(c){return e.querySelector(c)};return {grp:q('.grp'),co:q('.co'),wlo:q('.wlo'),wro:q('.wro'),sh:q('.sh'),hd:q('.hd'),gr:q('.gl rect')}}
/* نسخة من النسر لشاشة التحقق من الدخول، لأن شاشة الفتح تُحذف بعد انتهائها */
var COPY=(el.querySelector('svg').outerHTML+el.querySelector('.stg').outerHTML).replace(/(id="|url\(#)i/g,'$1vi');
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,MIN=(function(){try{var d=new Date().toDateString(),s=localStorage.getItem('saif_att_intro')===d;localStorage.setItem('saif_att_intro',d);return s?1500:3300}catch(e){return 3300}})(),EXD=MIN<2000?600:950,T0=150;
function k(t,a,b){return t<=a?0:t>=b?1:(t-a)/(b-a)}
function o3(x){return 1-Math.pow(1-x,3)}function o4(x){return 1-Math.pow(1-x,4)}
function back(x,c){c=c||1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)}function io(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
var W=0,H=0,DPR=Math.min(2,window.devicePixelRatio||1);function size(){W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR}size();addEventListener('resize',size);
function star(x,y,R,a,rot){if(a<=0)return;cx.save();cx.translate(x,y);cx.globalCompositeOperation='lighter';
 var g=cx.createRadialGradient(0,0,0,0,0,R*.9);g.addColorStop(0,'rgba(255,250,235,'+a+')');g.addColorStop(.15,'rgba(255,226,170,'+a*.55+')');g.addColorStop(1,'rgba(255,200,140,0)');
 cx.fillStyle=g;cx.beginPath();cx.arc(0,0,R*.9,0,6.283);cx.fill();cx.rotate(rot);
 [[R*2.1,R*.07,1],[R*1.4,R*.06,0]].forEach(function(s,i){for(var j=0;j<2;j++){cx.save();cx.rotate(j*Math.PI/2+(i?Math.PI/4:0));
  var lg=cx.createLinearGradient(-s[0],0,s[0],0);lg.addColorStop(0,'rgba(255,240,210,0)');lg.addColorStop(.5,'rgba(255,252,240,'+a*(i?.55:1)+')');lg.addColorStop(1,'rgba(255,240,210,0)');
  cx.fillStyle=lg;cx.beginPath();cx.moveTo(-s[0],0);cx.quadraticCurveTo(0,-s[1],s[0],0);cx.quadraticCurveTo(0,s[1],-s[0],0);cx.fill();cx.restore()}});
 cx.restore()}
function pose(p,u,sw){
 // 1) centre core pops and spins in
 var pc=k(u,0,420);p.co.style.opacity=k(u,0,40);p.co.style.transform='scale('+(.3+.7*back(pc,2.4))+') rotateY('+(-200*(1-o3(k(u,0,520))))+'deg)';
 // 2) head rises out of the core and closes the gap
 var ph=k(u,300,560);p.hd.style.opacity=k(u,300,340);p.hd.style.transform='translateY('+(14*(1-back(ph,2.2))+6*(1-k(u,420,600)))+'%) scale('+(.6+.4*back(ph,2))+')';
 // 3) wings extend outward and rise into the V
 var pw=k(u,450,1150),ew=o4(pw),ang=12*(1-io(k(u,450,1400)));
 p.wlo.style.opacity=k(u,450,500);p.wlo.style.transform='rotate('+(-ang)+'deg) scaleX('+(.08+.92*ew)+')';
 p.wro.style.opacity=k(u,450,500);p.wro.style.transform='rotate('+ang+'deg) scaleX('+(.08+.92*ew)+')';
 // 4) shield slides down from behind
 var ps=k(u,800,1300);p.sh.style.opacity=k(u,800,900);p.sh.style.transform='translateY('+(-26*(1-o3(ps)))+'%) scale('+(.9+.1*o3(ps))+')';
 // light sweep
 p.gr.setAttribute('transform','translate('+(-200+1300*sw)+' 0) skewX(-18)');
}
function draw(t,ex){
 var u=t-T0,SW=stg.offsetWidth,r=stg.getBoundingClientRect(),C={x:r.left+r.width/2,y:r.top+r.height/2};
 cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);
 // whole mark: starts small, slow push-in, settles
 var gs=.42+.5*o4(k(u,0,1300))+.08*io(k(u,900,2300)),gry=-10*(1-io(k(u,600,2000)))*Math.sin(Math.min(1,k(u,600,2000))*Math.PI);
 if(ex!=null){var xe=k(t,ex,ex+EXD);gs*=1+1.6*io(xe)-.05*Math.sin(Math.min(1,xe*3.2)*Math.PI)}
 P.grp.style.transform='scale('+gs+') rotateY('+gry+'deg)';P.grp.style.opacity=ex==null?1:1-k(t,ex+330,ex+EXD);
 pose(P,u,io(k(u,1500,2300)));
 // 5) star flare on the right wing tip
 var sa=k(u,650,1000)*(1-k(u,1650,2200));
 if(sa>0){var sc=SW/900*gs,tx=C.x+444*sc,ty=C.y-158*sc,tw=.8+.2*Math.sin(u*.025);star(tx,ty,SW*.09*(.5+.5*o3(k(u,650,1100)))*tw,sa*(ex==null?1:1-k(t,ex,ex+200)),u*.0006)}
 if(ex!=null){var hk=io(k(t,ex+220,ex+EXD)),hr=hk*Math.hypot(W,H),mm='radial-gradient(circle at '+C.x+'px '+C.y+'px,transparent '+hr+'px,#000 '+(hr+70)+'px)';el.style.webkitMaskImage=mm;el.style.maskImage=mm}
}
// ---------- sound ----------
var AC=window.AudioContext||window.webkitAudioContext,ac=null,bufs={},played={},t0=performance.now(),ex=null;
function b64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
function play(n,off){if(!ac||ac.state!=='running'||!bufs[n]||played[n])return;played[n]=1;var s=ac.createBufferSource();s.buffer=bufs[n];s.connect(ac.destination);try{s.start(0,Math.max(0,off||0))}catch(e){}}
// ---------- loop ----------
var ready=false,raf=0,seek=false;
function done(){window.SAIF_INTRO_DONE=true;dispatchEvent(new Event('saif:intro'))}
function startExit(t){if(ex!=null)return;ex=t;el.classList.remove('mute');el.style.pointerEvents='none';play('exit',0);done();if(!seek)setTimeout(function(){cancelAnimationFrame(raf);el.remove()},EXD+80)}
function loop(){var t=performance.now()-t0;if(calm&&ex==null)t=Math.max(t,3200);if(ex==null&&ready&&t>=MIN)startExit(t);draw(t,ex);raf=requestAnimationFrame(loop)}
function rdy(){ready=true}
if(document.readyState==='complete')rdy();else addEventListener('load',rdy);setTimeout(rdy,4000);
el.addEventListener('click',function(){if(performance.now()-t0>800){ready=true;MIN=0}});
raf=requestAnimationFrame(loop);
/* ---------- نفس حركة النسر أثناء التحقق من الدخول ---------- */
window.saifEagle=function(box){
 var c2=document.createElement('canvas'),d=document.createElement('div');d.innerHTML=COPY;box.textContent='';while(d.firstChild)box.appendChild(d.firstChild);box.appendChild(c2);
 var p=parts(box),st=box.querySelector('.stg'),x2=c2.getContext('2d'),id=0,s0=performance.now(),end=null,cb=null;
 c2.width=box.clientWidth*DPR;c2.height=box.clientHeight*DPR;
 function fr(){id=0;if(!box.isConnected)return;var u=calm?3200:(performance.now()-s0)*1.25,e=end==null?0:k(performance.now()-end,0,calm?1:300),lp=u>2300&&!calm?((u-2300)%1700)/1700:null;
  var gs=(.42+.5*o4(k(u,0,1300))+.08*io(k(u,900,2300)))*(1+(lp==null?0:.025*Math.sin(lp*Math.PI*2)))*(1+.9*io(e)),ry=-10*(1-io(k(u,600,2000)))*Math.sin(k(u,600,2000)*Math.PI);
  p.grp.style.transform='scale('+gs+') rotateY('+ry+'deg)';p.grp.style.opacity=1-e;pose(p,u,lp==null?io(k(u,1500,2300)):io(k(lp,.35,1)));
  x2.setTransform(DPR,0,0,DPR,0,0);x2.clearRect(0,0,c2.width,c2.height);
  var sa=k(u,650,1000)*(1-k(u,1650,2200))*(1-e);if(sa>0){var w=st.offsetWidth,q=w/900*gs,old=cx;cx=x2;star(st.offsetLeft+444*q,st.offsetTop-158*q,w*.09*(.5+.5*o3(k(u,650,1100)))*(.8+.2*Math.sin(u*.025)),sa,u*.0006);cx=old}
  if(e>=1){fin();return}if(!calm||end!=null)id=requestAnimationFrame(fr)}
 function fin(){var f=cb;cb=null;f&&f()}
 fr();
 return {out:function(f){end=performance.now();cb=f;setTimeout(fin,450);if(!id)fr()},stop:function(){cancelAnimationFrame(id);cb=null;box.textContent=''}}};
/* شاشة انتظار كاملة بالنسر: saifWait(نص، وعد) أو saifBusy ثم saifFree. وعد saifBusy ينتهي بعد تركيب النسر، حتى لا يجمّده تجهيز المستند */
var BZ=null;
window.saifBusy=function(t){if(BZ)BZ.kill();var w=document.createElement('div'),b=document.createElement('div'),x=document.createElement('span');w.id='egw';b.className='vf';b.setAttribute('aria-hidden','true');x.className='vft';x.setAttribute('role','status');w.appendChild(b);w.appendChild(x);document.body.appendChild(w);x.textContent=t||'';
 try{document.activeElement&&document.activeElement.blur()}catch(e){}
 var z=BZ={t0:performance.now(),eg:saifEagle(b),kill:function(){clearTimeout(z.to);z.eg.stop();w.remove();if(BZ===z)BZ=null}};z.to=setTimeout(z.kill,60000);
 return new Promise(function(r){setTimeout(r,calm?60:1050)})};
window.saifFree=function(){var z=BZ;if(!z)return Promise.resolve();return new Promise(function(r){setTimeout(function(){if(BZ!==z)return r();z.eg.out(function(){z.kill();r()})},Math.max(0,1500-(performance.now()-z.t0)))})};
window.saifWait=function(t,p){saifBusy(t);return Promise.resolve(p).then(function(v){return saifFree().then(function(){return v})},function(e){return saifFree().then(function(){throw e})})};
/* نسر صغير داخل القوائم أثناء تحميلها */
window.saifEagleBox=function(t){setTimeout(function(){[].forEach.call(document.querySelectorAll('.egi .vf:empty'),function(b){saifEagle(b)})});return '<div class="egi"><div class="vf" aria-hidden="true"></div><span class="vft" role="status">'+t+'</span></div>'};
window.__introSeek=function(t,exAt){seek=true;cancelAnimationFrame(raf);if(exAt!=null&&t>=exAt&&ex==null){ex=exAt;done()}draw(t,t>=exAt?exAt:null)};
})();
