/* طبقة البيانات: Firebase الحقيقي، أو نسخة عرض ببيانات وهمية على الجهاز فقط */
(function(){
'use strict';
const CFG={apiKey:"AIzaSyDmScpt6UjcVZqwHLNRG3OKrHgIqaD1Sn8",authDomain:"saif-services.firebaseapp.com",projectId:"saif-services",appId:"1:753166390029:web:f46b18c0d72a4aee8bd644",messagingSenderId:"753166390029"};
const DOMAIN='@saif-app.local',BASE='https://www.gstatic.com/firebasejs/10.12.2/',STAFF={'ali':'sup','ali.sup':'sup','ahmad':'sup','saad':'sup','pay':'pay','admin':'adm'};
const E=code=>Object.assign(new Error(code),{code});
const lim=(p,ms,c)=>{let t;return Promise.race([p,new Promise((_,j)=>{t=setTimeout(()=>j(E(c)),ms)})]).finally(()=>clearTimeout(t))};
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const monthOf=ts=>new Date(ts+108e5).toISOString().slice(0,7); /* توقيت السعودية ثابت +3 */

/* ===== البصمة (WebAuthn): البصمة نفسها لا تغادر الجوال، ويُحفظ توقيع رقمي فقط ===== */
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const sha=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',typeof s==='string'?new TextEncoder().encode(s):s));
/* النص الموقّع: أي تغيير في الموظف أو الوقت أو المكان بعد البصمة يُبطل التوقيع */
const canon=r=>['att1',r.uid,r.k,r.ts,r.sid,Number(r.lat).toFixed(5),Number(r.lng).toFixed(5)].join('|');
const Bio={
  can:async()=>{try{return !!window.PublicKeyCredential&&isSecureContext&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()}catch(e){return false}},
  async enroll(me){
    const c=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'الحضور والانصراف'},user:{id:await sha('att|'+me.uid),name:me.u,displayName:me.n},
      pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000,attestation:'none'}});
    const pk=c.response.getPublicKey&&c.response.getPublicKey();if(!pk)throw E('bio-old');
    return {id:b64(c.rawId),pk:c.response.getPublicKeyAlgorithm()+':'+b64(pk)}},
  async sign(r){
    const a=await navigator.credentials.get({publicKey:{challenge:await sha(canon(r)),allowCredentials:[{type:'public-key',id:un(r.kid),transports:['internal']}],userVerification:'required',timeout:60000}});
    return {ad:b64(a.response.authenticatorData),cd:b64(a.response.clientDataJSON),sg:b64(a.response.signature)}},
  /* يتحقق المشرف من كل حركة على جهازه: ok صحيحة، bad معبوث بها */
  async verify(r,key){
    try{
      if(r.man)return 'man';if(!key)return 'none';const pk=key.id===r.kid?key.pk:(key.old||{})[r.kid];if(!pk||!r.sg)return 'none';
      const cd=un(r.cd),ad=un(r.ad),j=JSON.parse(new TextDecoder().decode(cd));
      if(j.type!=='webauthn.get'||j.origin!==location.origin||j.challenge!==b64(await sha(canon(r)))||!(ad[32]&4)||b64(ad.slice(0,32))!==b64(await sha(location.hostname)))return 'bad';
      const [alg,k]=pk.split(':'),ec=alg==='-7',A=ec?{name:'ECDSA',namedCurve:'P-256',hash:'SHA-256'}:{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'};
      const pub=await crypto.subtle.importKey('spki',un(k),A,false,['verify']);let sg=un(r.sg);
      if(ec){let o=2;const rd=()=>{const n=sg[o+1];let v=sg.slice(o+2,o+2+n);o+=2+n;while(v.length>32)v=v.slice(1);const x=new Uint8Array(32);x.set(v,32-v.length);return x};const a=rd(),b=rd();sg=new Uint8Array([...a,...b])}
      const h=await sha(cd),d=new Uint8Array(ad.length+32);d.set(ad);d.set(h,ad.length);
      return await crypto.subtle.verify(A,pub,sg,d)?'ok':'bad'}catch(e){return 'bad'}}
};

/* ===== Firebase ===== */
function Cloud(){
  let A,F,auth,db,me=null,subs=[];
  const ready=(async()=>{
    const [app,au,fs]=await lim(Promise.all(['app','auth','firestore'].map(x=>import(BASE+'firebase-'+x+'.js'))),25000,'net');
    A=au;F=fs;const ap=app.initializeApp(CFG);auth=au.initializeAuth(ap,{persistence:[au.browserLocalPersistence,au.inMemoryPersistence]});db=fs.getFirestore(ap);
    if(window.ATT_EMU){au.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});fs.connectFirestoreEmulator(db,'127.0.0.1',8080)}
    await lim(new Promise(r=>{const u=au.onAuthStateChanged(auth,x=>{u();r(x)})}),20000,'net');
  })();ready.catch(()=>{});
  const prof=async u=>{
    const d=await lim(F.getDoc(F.doc(db,'users',u.uid)),20000,'net');if(!d.exists())throw E('noprof');
    const p=d.data(),l=String(u.email||'').replace(DOMAIN,''),st=STAFF[l];
    if(st?p.role!==st:p.role!=='emp')throw E('noprof');if(!st&&p.approved!==true)throw E('pending');if(p.mustPw===true)throw E('mustpw');
    return {uid:u.uid,u:p.u||l,n:p.n,role:p.role,title:p.title||'',site:p.site||''}};
  const rows=s=>s.docs.map(d=>Object.assign({},d.data({serverTimestamps:"none"}),{_id:d.id})).map(r=>{r.at=r.at&&r.at.toMillis?r.at.toMillis():null;return r});
  const sub=(q,f,bad)=>{let dead=false,un0=F.onSnapshot(q,s=>{if(!dead)f(rows(s))},e=>{console.error(e);bad&&bad(e)});const u=()=>{dead=true;un0()};subs.push(u);return u};
  const col=c=>F.collection(db,c),siteFix=l=>l.map(s=>Object.assign(s,{id:s._id,lat:s.loc.latitude,lng:s.loc.longitude}));
  const S={demo:false,bio:Bio,
    async restore(){await ready;const u=auth.currentUser;if(!u)return null;const c=LS.get('att_me',null),ok=c&&c.uid===u.uid;
      /* بدون إنترنت: يبقى الموظف داخلاً بآخر بيانات معتمدة */
      if(ok&&!navigator.onLine)return me=c;
      try{me=await prof(u)}catch(e){if(ok&&(e.code==='net'||e.code==='unavailable'))return me=c;LS.del('att_me');throw e}LS.set('att_me',me);return me},
    async login(u,pw){await ready;const c=await lim(A.signInWithEmailAndPassword(auth,String(u).trim().toLowerCase().replace(/\s+/g,'')+DOMAIN,pw),20000,'net');try{me=await prof(c.user);LS.set('att_me',me);return me}catch(e){await A.signOut(auth);throw e}},
    async logout(){subs.forEach(f=>f());subs=[];me=null;LS.del('att_me');await A.signOut(auth)},
    sites:(f,bad)=>sub(col('attSites'),l=>f(siteFix(l)),bad),
    saveSite:s=>{const {id,_id,lat,lng,at,loc,...o}=s;return lim(F.setDoc(F.doc(db,'attSites',id||F.doc(col('attSites')).id),{...o,loc:new F.GeoPoint(lat,lng),at:F.serverTimestamp()}),30000,'net')},
    delSite:id=>lim(F.deleteDoc(F.doc(db,'attSites',id)),30000,'net'),
    async key(){const d=await lim(F.getDoc(F.doc(db,'attKeys',me.uid)),20000,'net');return d.exists()?d.data():null},
    async setKey(k,dev,had){await lim(F.setDoc(F.doc(db,'attKeys',me.uid),{id:k.id,pk:k.pk,old:had&&had.old||{},dev,u:me.u,n:me.n,at:F.serverTimestamp()}),30000,'net')},
    /* إجازات أسبوعية: مستند لكل موظف في كل شهر */
    offs:(m,f,bad)=>sub(F.query(col('attOff'),F.where('m','>=',m)),f,bad),
    myOffs:(f,bad)=>sub(F.query(col('attOff'),F.where('uid','==',me.uid)),f,bad),
    saveOff:o=>lim(F.setDoc(F.doc(db,'attOff',o.uid+'_'+o.m),{...o,by:me.n,at:F.serverTimestamp()}),30000,'net'),
    keys:(f,bad)=>sub(col('attKeys'),l=>f(l.map(k=>Object.assign(k,{uid:k._id}))),bad),
    async resetKey(k){const old=Object.assign({},k.old);if(k.id)old[k.id]=k.pk;await lim(F.updateDoc(F.doc(db,'attKeys',k.uid),{id:'',pk:'',old,by:me.n}),30000,'net')},
    /* مساواة فقط على uid والشهر، فلا يحتاج فهرساً */
    mine:(f,bad)=>{const n=Date.now();return sub(F.query(col('att'),F.where('uid','==',me.uid),F.where('m','in',[monthOf(n),monthOf(Date.parse(monthOf(n)+'-01T00:00:00+03:00')-1)])),f,bad)},
    /* شهر أقدم: مع الشهرين حوله حتى تكتمل ورديات آخر الليل */
    async month(a){const s=await lim(F.getDocs(F.query(col('att'),F.where('uid','==',me.uid),F.where('m','in',a))),20000,'net');return rows(s)},
    async add(r){const id=r.uid+'_'+r.ts,ref=F.doc(db,'att',id),{lat,lng,...o}=r;
      const d=Object.assign({},o,{m:monthOf(r.ts),at:F.serverTimestamp()});if(!r.man){d.lat=lat;d.lng=lng;d.loc=new F.GeoPoint(lat,lng)}
      if(!navigator.onLine)throw E('net');
      try{await lim(F.setDoc(ref,d),15000,'net')}catch(e){
        /* أُرسلت من قبل ولم يصل الرد: لا تُسجل مرتين */
        if(e.code==='permission-denied'){try{const x=await F.getDoc(ref);if(x.exists())return}catch(z){}}throw e}},
    range:(a,b,f,bad)=>sub(F.query(col('att'),F.where('ts','>=',a),F.where('ts','<',b)),f,bad),
    async emps(){const s=await lim(F.getDocs(F.query(col('users'),F.where('approved','==',true))),20000,'net');return s.docs.map(d=>Object.assign({uid:d.id},d.data())).filter(p=>p.role==='emp').map(p=>({uid:p.uid,u:p.u,n:p.n,site:p.site||''}))}
  };return S}

/* ===== نسخة العرض ===== */
function Demo(){
  const H=36e5,now=Date.now(),day0=Math.floor((now+108e5)/864e5)*864e5-108e5,L={};let me=null;
  const sites=[{id:'s1',n:'موقع العزيزية',lat:21.4015,lng:39.8720,r:150,sh:['07:00','19:00'],g:10},{id:'s2',n:'موقع الشوقية',lat:21.3790,lng:39.7930,r:200,sh:['07:00','19:00'],g:10}];
  const emps=['ماجد العتيبي','فهد الزهراني','سلطان القرشي','عبدالله الحارثي','نورة السلمي','ياسر الغامدي','ريم الشهري'].map((n,i)=>({uid:'e'+i,u:'050000000'+i,n,site:sites[i%2].n}));
  let att=[],keys=emps.slice(0,6).map((e,i)=>({uid:e.uid,id:'k'+i,pk:'x',old:{},dev:'d'+(i===5?4:i),n:e.n,u:e.u}));
  const P=(e,k,ts,x)=>{const s=sites[emps.indexOf(e)%2];att.push(Object.assign({id:e.uid+'_'+ts,uid:e.uid,n:e.n,u:e.u,k,ts,at:ts+900,sid:s.id,sn:s.n,lat:s.lat+.0003,lng:s.lng-.0002,acc:12,dst:38,kid:'k0',sg:'x'},x))};
  /* إجازة كل موظف يوم مختلف، وتتغير كل شهر. آخر موظفة لم تُحدد إجازتها بعد */
  const offW=(i,m)=>(i+ +m.slice(5))%7,mo=ts=>monthOf(ts),off=[];
  for(let q=0,m=mo(now);q<4;q++){emps.slice(0,6).forEach((e,i)=>{const d=[];for(let x=1;x<=new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).getUTCDate();x++)if(new Date(m+'-'+String(x).padStart(2,'0')+'T00:00:00Z').getUTCDay()===offW(i,m))d.push(x);off.push({uid:e.uid,m,d})});m=mo(Date.parse(m+'-01T00:00:00+03:00')-1)}
  for(let d=1;d<50;d++)emps.forEach((e,i)=>{const D0=day0-d*24*H;if(new Date(D0+3*H).getUTCDay()===offW(i,mo(D0))||(d+i*4)%17===0||i===6||(d===1&&i&&i<5))return;const a=day0-d*24*H+7*H+((i*7+d*5)%23-9)*6e4;P(e,'in',a);if(!(d===3&&i===2))P(e,'out',a+12*H+((i*3+d)%20-6)*6e4)});
  /* دوام الآن: يبدأ مع آخر وردية بدأت فعلاً في الموقع */
  emps.slice(1,5).forEach((e,i)=>{const w=sites[emps.indexOf(e)%2],b=w.sh.flatMap(x=>{const p=x.split(':');return [0,1].map(d=>day0-d*24*H+p[0]*H+p[1]*6e4)}).filter(x=>x<now-H).sort((x,y)=>y-x)[0],a=b+[-6,24,3,-2][i]*6e4;P(e,'in',a,i===2?{off:1,at:a+25*6e4}:{});if(i===3)P(e,'out',now-20*6e4)});
  const em=c=>(L[c]||[]).forEach(f=>f()),on=(c,f)=>{(L[c]=L[c]||[]).push(f);setTimeout(f);return()=>{L[c]=L[c].filter(x=>x!==f)}},w=ms=>new Promise(r=>setTimeout(r,ms));
  return {demo:true,sitesRaw:sites,
    bio:{can:async()=>true,enroll:async()=>{await w(1300);return {id:'demo',pk:'x'}},sign:async()=>{await w(1300);return {ad:'x',cd:'x',sg:'x'}},verify:async r=>r.man?'man':'ok'},
    restore:async()=>null,
    async login(u){await w(500);const st=STAFF[String(u).trim().toLowerCase()];return me=st?{uid:'sup',u:'demo',n:'مشرف العرض',role:st,title:'مشرف',site:''}:{uid:'e0',u:emps[0].u,n:emps[0].n,role:'emp',title:'ضابط أمن',site:emps[0].site}},
    async logout(){Object.keys(L).forEach(k=>delete L[k]);me=null},
    sites:f=>on('s',()=>f(sites.slice())),
    async saveSite(s){await w(300);const i=sites.findIndex(x=>x.id===s.id);i<0?sites.push(Object.assign({},s,{id:'s'+Date.now()})):sites[i]=s;em('s')},
    async delSite(id){sites.splice(sites.findIndex(x=>x.id===id),1);em('s')},
    async key(){return keys.find(k=>k.uid===me.uid&&k.id==='demo')||null},
    async setKey(k,dev){keys=keys.filter(x=>x.uid!==me.uid).concat({uid:me.uid,id:k.id,pk:k.pk,old:{},dev,n:me.n,u:me.u});em('k')},
    offs:(m,f)=>on('o',()=>f(off.filter(o=>o.m>=m))),myOffs:f=>on('o',()=>f(off.filter(o=>o.uid===me.uid))),
    async saveOff(o){await w(300);const i=off.findIndex(x=>x.uid===o.uid&&x.m===o.m);i<0?off.push(o):off[i]=o;em('o')},
    keys:f=>on('k',()=>f(keys.slice())),
    async resetKey(k){k.id='';em('k')},
    mine:f=>on('a',()=>f(att.filter(r=>r.uid===me.uid))),
    month:async()=>{await w(500);return att.filter(r=>r.uid===me.uid)},
    async add(r){await w(400);att.push(Object.assign({id:r.uid+'_'+r.ts,at:Date.now()},r));em('a')},
    range:(a,b,f)=>on('a',()=>f(att.filter(r=>r.ts>=a&&r.ts<b))),
    emps:async()=>emps.slice()}}

const demo=!!window.ATT_DEMO||/[?&]demo\b/.test(location.search);
window.ATT={store:demo?Demo():Cloud(),demo,LS,E,lim,b64,canon,Bio};
})();
