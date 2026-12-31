/* ===== شريط الخدمات =====
   يحوّل مربعات «طلب جديد» في صفحة الموظف إلى مستطيلات على جهة البداية.
   الضغط على خدمة يمدّها شريطاً فيه شرح قصير، والضغط على الشريط يفتح نموذجها.
   لتعديل الشرح غيّر TXT (أربعة أسطر قصيرة لكل خدمة) وأضف ترجمتها في lang.js.
   إذا لم يُحمّل هذا الملف تبقى المربعات القديمة كما هي. */
(function(){
var TXT={
 1:['حدّد يوم البداية','ويوم النهاية','ثم أرسل الطلب','وتابع حالته'],
 5:['اكتب ما حدث','بكلماتك وبالترتيب','وراجع النص','قبل الإرسال'],
 7:['قارن المستحق','بما وصلك','وقدّم طلبك','عند فتح الخدمة'],
 4:['أمّن نفسك أولًا','ثم سجّل الوقت','والمكان','وما شاهدته'],
 0:['سجّل بيانات المركبة','ووقت الخروج','ثم وقّع وأرسل','ليعتمده المشرف'],
 2:['افحص المركبة','والعهدة مع زميلك','ثم وثّق','الاستلام'],
 6:['أوقف المركبة بأمان','ثم صف العطل','ليصل إلى','الصيانة']};
var BW=174,HB=52,ST=61,OPEN=null,box=null;
var SP='linear(0,.024,.087,.176,.282,.393,.504,.609,.704,.788,.859,.917,.962,.997,1.021,1.038,1.047,1.051,1.052,1.049,1.045,1.039,1.033,1.027,1.021,1.015,1.011,1.007,1.003,1.001,.999,1)';
var css=document.createElement('style');
css.textContent='#acct .rbd{--rk:#14181d;--ro:#f7f3ea;--rg:#c9ae7f;--rs2:cubic-bezier(.3,1.25,.4,1);position:relative;max-width:480px;transition:height .4s}'
+'html:not([data-theme=light]) #acct .rbd{--rk:#34332d}'
+'@supports(transition-timing-function:linear(0,1)){#acct .rbd{--rs2:'+SP+'}}'
+'#acct .rbf{position:absolute;inset-inline-start:0;z-index:2;width:'+BW+'px;height:'+HB+'px;margin:0;padding:0 8px;display:flex;align-items:center;gap:10px;text-align:start;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--tx);font-size:15px;line-height:1.25;cursor:pointer;box-shadow:0 3px 9px rgba(28,27,24,.06);transition:background .3s,color .3s,border-color .3s}'
+'#acct .rbf i{flex:none;width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--acc);color:#d9c295;transition:background .3s,color .3s}html:not([data-theme=light]) #acct .rbf i{color:var(--accInk)}'
+'#acct .rbf svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}'
+'#acct .rbf b{font-weight:600!important}#acct .rbf .payb,#acct .rbf .payb.on{display:block;margin:0;padding:0;border:0;background:none;color:var(--mu);font-size:13px;font-weight:500;transition:color .3s}#acct .rbf .payb.on{color:var(--ok)}'
+'#acct .rbf:active{background:var(--bg2)}#acct .rbf.on{z-index:4;background:var(--rk);border-color:var(--rk);color:var(--ro);box-shadow:none;border-start-end-radius:0;border-end-end-radius:0}#acct .rbf.on i{background:var(--rg);color:#14181d}#acct .rbf.on .payb{color:#cfc8b8}'
+'#acct .rbn{position:absolute;inset-inline-end:0;z-index:3;height:174px;margin:0;padding:0;border:0;background:none;color:var(--ro);cursor:pointer;visibility:hidden;pointer-events:none;transition:visibility 0s .45s}'
+'#acct .rbn.on{visibility:visible;pointer-events:auto;transition:visibility 0s,scale .16s}#acct .rbn.on:active{scale:.965}'
+'#acct .rbn svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;display:block}[dir=ltr] #acct .rbn svg{transform:scaleX(-1)}'
+'#acct .rbn .r{fill:none;stroke:var(--rk);stroke-width:52;stroke-dasharray:1 1.2;stroke-dashoffset:1.02;transition:stroke-dashoffset .42s cubic-bezier(.5,0,.4,1)}#acct .rbn.on .r{stroke-dashoffset:0;transition:stroke-dashoffset .72s cubic-bezier(.45,.05,.3,1)}'
+'#acct .rbn .e{fill:var(--rg);stroke:var(--rg);stroke-width:8;stroke-linejoin:round}'
+'#acct .rbn .z{position:absolute;inset:0;opacity:0;transform:translateX(30px);transition:.16s}[dir=ltr] #acct .rbn .z{transform:translateX(-30px)}#acct .rbn.on .z{opacity:1;transform:none!important;transition:transform .7s var(--rs2) .58s,opacity .12s .58s}'
+'#acct .rbn .n{position:absolute;inset:0}#acct .rbn.on .n{animation:rbNud 1.5s ease-in-out 1.5s 6}[dir=ltr] #acct .rbn.on .n{animation-name:rbNudL}@keyframes rbNud{50%{transform:translateX(-5px)}}@keyframes rbNudL{50%{transform:translateX(5px)}}'
+'#acct .rbn .l{position:absolute;height:52px;display:grid;place-content:center;text-align:center;font-weight:600;line-height:1.38;white-space:nowrap}'
+'#acct .rbn u{text-decoration:none;display:block;opacity:0;transition:opacity .12s}#acct .rbn.on u{opacity:1;transition:opacity .3s var(--d)}'
+'#acct .rbn .g{color:#14181d;font-size:17px;font-weight:700}'
+'#rbgold{position:fixed;inset:0;z-index:9990;background:#c9ae7f;pointer-events:none}';
document.head.appendChild(css);
var each=function(q,f){if(box)box.querySelectorAll(q).forEach(f)};
function lay(){if(!box||!box.isConnected||!box.clientWidth)return;
 var W=box.clientWidth,E=W-BW,a=2+26+ST/2,b=E-9-26-ST/2,R=ST/2,y=function(k){return 26+k*ST},en=document.documentElement.dir==='ltr',fs=en?13:E<165?13.5:15;
 each('.rbn',function(B){var P=function(e,t,s,w){e.style.top=t+'px';e.style.insetInlineEnd=s+'px';e.style.width=w+'px'};
  B.style.width=E+4+'px';B.style.fontSize=fs+'px';B.style.insetInlineEnd='0';
  B.querySelector('.r').setAttribute('d','M'+(E+4)+' '+y(0)+'H'+a+'A'+R+' '+R+' 0 0 0 '+a+' '+y(1)+'H'+b+'A'+R+' '+R+' 0 0 1 '+b+' '+y(2)+'H'+(b-3));
  B.querySelector('.e').setAttribute('d','M'+(b+1)+' '+(y(2)-22)+'H33L8 '+y(2)+'L33 '+(y(2)+22)+'H'+(b+1)+'Z');
  P(B.querySelector('.l0'),0,26,E-30);P(B.querySelector('.l1'),ST,12,E-33);P(B.querySelector('.g'),2*ST,20,b-14)});
 size()}
function size(){var n=box.querySelectorAll('.rbf').length,k=-1;each('.rbf',function(f,i){if(f.dataset.r===OPEN)k=i});box.style.height=Math.max((n-1)*ST+HB,k<0?0:k*ST+174)+6+'px'}
function set(k){OPEN=k;each('.rbf',function(f){var o=f.dataset.r===k;f.classList.toggle('on',o);f.setAttribute('aria-expanded',o)});each('.rbn',function(r){var o=r.dataset.r===k;r.classList.toggle('on',o);r.tabIndex=o?0:-1});size()}
/* فتح النموذج: موجة ذهبية من السهم ثم الانتقال بنفس تنقل التطبيق */
function open(r){var k=r.dataset.r,go=function(){window.SNAV.h=k};
 if(!r.animate||(window.saifCalm&&saifCalm()))return go();
 if(document.getElementById('rbgold'))return;
 var c=r.querySelector('.g').getBoundingClientRect(),at=' at '+(c.left+c.width/2)+'px '+(c.top+26)+'px)',g=document.createElement('div'),end=0;g.id='rbgold';document.body.appendChild(g);
 var next=function(){if(end)return;end=1;try{go()}finally{var f=g.animate([{opacity:1},{opacity:0}],{duration:320,delay:60,fill:'both'});f.onfinish=function(){g.remove()};setTimeout(function(){g.remove()},900)}};
 g.animate([{clipPath:'circle(0px'+at},{clipPath:'circle('+Math.hypot(innerWidth,innerHeight)+'px'+at}],{duration:430,easing:'cubic-bezier(.5,0,.3,1)',fill:'both'}).onfinish=next;setTimeout(next,700)}
function reveal(){var a=document.getElementById('acct'),t=a&&a.querySelector('.tb'),r=box&&box.querySelector('.rbn.on');if(!r)return;
 var lim=t&&t.getBoundingClientRect().height?t.getBoundingClientRect().top:innerHeight,d=r.getBoundingClientRect().bottom+14-lim;if(d>0)a.scrollBy({top:d,behavior:window.saifCalm&&saifCalm()?'auto':'smooth'})}
window.saifRibbon=function(root){var g=root&&root.querySelector('.nsg');if(!g)return;
 var d=document.createElement('div'),y=0;d.className='rbd';
 g.querySelectorAll('.nsv').forEach(function(o){var k=o.dataset.go,q=TXT[k];if(!q)return;
  var f=document.createElement('button'),r=document.createElement('button'),s=o.querySelector('span'),i=o.querySelector('i'),b=document.createElement('b'),p=s.querySelector('.payb');
  f.type=r.type='button';f.className='rbf';r.className='rbn';f.dataset.r=r.dataset.r=k;f.style.top=r.style.top=y+'px';y+=ST;r.id='rbn'+k;f.setAttribute('aria-controls',r.id);
  if(p){p.removeAttribute('style')}while(s.firstChild)b.appendChild(s.firstChild);f.append(i,b);
  r.innerHTML='<svg aria-hidden="true"><path class="r" pathLength="1"/></svg><span class="l l0"><u style="--d:.16s">'+q[0]+'</u><u style="--d:.22s">'+q[1]+'</u></span><span class="l l1"><u style="--d:.4s">'+q[2]+'</u><u style="--d:.46s">'+q[3]+'</u></span><span class="z"><span class="n"><svg aria-hidden="true"><path class="e"/></svg><span class="l g">ادخل</span></span></span>';
  d.append(f,r)});
 g.replaceWith(d);box=d;ro.disconnect();ro.observe(d);
 d.addEventListener('click',function(e){var f=e.target.closest('.rbf'),r=e.target.closest('.rbn');if(!f&&!r)return;try{navigator.vibrate&&navigator.vibrate(8)}catch(x){}
  if(r)open(r);else{set(OPEN===f.dataset.r?null:f.dataset.r);if(OPEN)setTimeout(reveal,60)}});
 set(OPEN);lay()};
var ro=new ResizeObserver(function(){lay()});
addEventListener('saif:lang',function(){lay()});
window.saifRibbon(document.getElementById('mysvc'));
})();
