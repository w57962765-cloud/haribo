(()=>{
'use strict';

/* ===================== الإعدادات ===================== */
const CFG={
  TITLE_ID:'A5D1F',
  DEV_HASH:'2cae0abf29c8bdde882aae8bccfedc03dc5597f293ce6ea62efbad5b1164cceb', // sha256("A5D1F|adam|loummini")
  MAX_URL_CHARS:150000,
  MAX_LAY_CHARS:600000,                       // أقصى حجم لصورة تخطيط العجلة                       // أقصى حجم لصورة واحدة (data URL)
  MAXSIDE:{avatar:256,frame:384,banner:512},  // أكبر بعد للصورة عند الرفع
  MAIL_IMG_SIDE:640,
  POLL_MS:60000
};
const TYPES={avatar:'أفاتار',frame:'إطار',banner:'بنر',badge:'شارة',skin:'زي'};
const TYPE_PLURAL={avatar:'الأفاتارات',frame:'الإطارات',banner:'البنرات',badge:'الشارات',skin:'الأزياء'};
const TKEY={avatar:'Avatar',frame:'Frame',banner:'Banner',badge:'Badge',skin:'Skin'};
const ITEM_TYPES=['avatar','frame','banner','badge'];
const ALL_TYPES=[...ITEM_TYPES,'skin'];
const SKIN_CATS=[['Head','الرأس'],['Hair','الشعر'],['Eyebrows','الحواجب'],['Glasses','النظارات'],['Hats','القبعات'],['Headphones','السماعات'],['Masks','الأقنعة'],['Torso','الجذع'],['Pants','البنطال'],['Shoes','الأحذية'],['HandLeft','اليد اليسرى'],['HandRight','اليد اليمنى'],['Fullbody','بدلة كاملة']];
const skinCatName=c=>(SKIN_CATS.find(x=>x[0]===c)||[0,c||'أخرى'])[1];
const DEF_SIZE={avatar:[256,256],frame:[256,256],banner:[512,160],badge:[128,128]};
const FX={none:'بدون',pulse:'نبض',rotate:'دوران',hue:'ألوان متغيرة',float:'طفو',glow:'توهج'};
const PLAYER_KEYS=['Editions','AucBids','HelpMsgs','AdminLog','Gems','Wallet','Owned','MailState','CodeMail','FreeRewards','Redeemed','WheelState','PassState',
  'EquippedAvatarUrl','EquippedFrameUrl','EquippedFrameScale','EquippedFrameFx','EquippedBannerUrl','EquippedBadgeUrl',
  'EquippedAvatarId','EquippedFrameId','EquippedBannerId','EquippedBadgeId','EquippedSkin',
  'DefaultAvatarUrl','DefaultFrameUrl','DefaultBannerUrl','DefaultBadgeUrl','DefaultSizes'];
const PUB_KEYS=['EquippedAvatarUrl','EquippedFrameUrl','EquippedFrameScale','EquippedFrameFx','EquippedBannerUrl','EquippedBadgeUrl','PubName'];

/* ===================== أدوات عامة ===================== */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeImg=u=>(typeof u==='string'&&(/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(u)||/^https:\/\/[^\s"'<>]+$/.test(u)))?u:'';
const pj=(v,d)=>{try{if(v==null||v==='')return d;const x=JSON.parse(v);return x==null?d:x}catch(e){return d}};
const fmt=n=>Number(n||0).toLocaleString('en');
const now=()=>Date.now();
const uid=(p)=>p+now().toString(36)+Math.random().toString(36).slice(2,6);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const fdate=ms=>{try{return new Date(ms).toLocaleString('ar-MA-u-nu-latn',{dateStyle:'medium',timeStyle:'short'})}catch(e){return new Date(ms).toISOString()}};

/* SHA-256 (نسخة صرفة لتعمل على أي استضافة بدون HTTPS) */
const SHA_K=new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
function sha256(str){
  const m=new TextEncoder().encode(str),l=m.length,n=((l+9+63)>>6)<<6;
  const buf=new Uint8Array(n);buf.set(m);buf[l]=0x80;
  const dv=new DataView(buf.buffer);
  dv.setUint32(n-8,Math.floor(l*8/4294967296));dv.setUint32(n-4,(l*8)>>>0);
  let h0=0x6a09e667,h1=0xbb67ae85,h2=0x3c6ef372,h3=0xa54ff53a,h4=0x510e527f,h5=0x9b05688c,h6=0x1f83d9ab,h7=0x5be0cd19;
  const w=new Uint32Array(64);
  for(let o=0;o<n;o+=64){
    for(let i=0;i<16;i++)w[i]=dv.getUint32(o+i*4);
    for(let i=16;i<64;i++){
      const a=w[i-15],c=w[i-2];
      const s0=((a>>>7)|(a<<25))^((a>>>18)|(a<<14))^(a>>>3);
      const s1=((c>>>17)|(c<<15))^((c>>>19)|(c<<13))^(c>>>10);
      w[i]=(w[i-16]+s0+w[i-7]+s1)>>>0;
    }
    let a=h0,b=h1,c=h2,d=h3,e=h4,f=h5,g=h6,h=h7;
    for(let i=0;i<64;i++){
      const S1=((e>>>6)|(e<<26))^((e>>>11)|(e<<21))^((e>>>25)|(e<<7));
      const ch=(e&f)^(~e&g);
      const t1=(h+S1+ch+SHA_K[i]+w[i])>>>0;
      const S0=((a>>>2)|(a<<30))^((a>>>13)|(a<<19))^((a>>>22)|(a<<10));
      const mj=(a&b)^(a&c)^(b&c);
      const t2=(S0+mj)>>>0;
      h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;
    }
    h0=(h0+a)>>>0;h1=(h1+b)>>>0;h2=(h2+c)>>>0;h3=(h3+d)>>>0;h4=(h4+e)>>>0;h5=(h5+f)>>>0;h6=(h6+g)>>>0;h7=(h7+h)>>>0;
  }
  return [h0,h1,h2,h3,h4,h5,h6,h7].map(x=>x.toString(16).padStart(8,'0')).join('');
}
const normCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const codeHash=c=>sha256(CFG.TITLE_ID+':'+normCode(c)).slice(0,32);

/* ===================== PlayFab ===================== */
const ERR_AR={
  InvalidUsernameOrPassword:'اسم المستخدم أو كلمة السر غير صحيحة',
  AccountNotFound:'الحساب غير موجود',
  UsernameNotAvailable:'اسم المستخدم مستعمل، اختر اسماً آخر',
  InvalidUsername:'اسم المستخدم غير صالح (3 إلى 20 حرفاً: إنجليزية وأرقام و _ - .)',
  InvalidPassword:'كلمة السر غير صالحة (6 أحرف على الأقل)',
  InvalidEmailOrPassword:'البيانات غير صحيحة',
  AccountBanned:'هذا الحساب محظور',
  NotAuthenticated:'انتهت الجلسة، سجّل الدخول من جديد',
  InvalidSessionTicket:'انتهت الجلسة، سجّل الدخول من جديد',
  ExpiredAuthToken:'انتهت الجلسة، سجّل الدخول من جديد',
  InvalidSecretKey:'المفتاح السري غير صحيح',
  NotAuthorized:'غير مسموح بهذه العملية (تحقق من المفتاح السري)',
  APIRateLimitExceeded:'طلبات كثيرة، انتظر قليلاً ثم أعد المحاولة',
  DataUpdateRateExceeded:'تحديثات كثيرة، انتظر قليلاً ثم أعد المحاولة',
  Network:'تعذّر الوصول إلى PlayFab (تحقق من الإنترنت، أو أن المتصفح منع الطلب CORS)'
};
class PFError extends Error{constructor(name,msg,code,details){super(msg);this.pf=name;this.code=code;this.details=details}}
const AUTH_ERRS=['NotAuthenticated','InvalidSessionTicket','ExpiredAuthToken'];
async function pf(path,body,opt){
  opt=opt||{};
  const headers={'Content-Type':'application/json'};
  if(opt.ticket)headers['X-Authentication']=opt.ticket;
  if(opt.secret)headers['X-SecretKey']=opt.secret;
  let res,j;
  try{
    res=await fetch('https://'+CFG.TITLE_ID+'.playfabapi.com'+path,{method:'POST',headers,body:JSON.stringify(body||{})});
  }catch(e){throw new PFError('Network',ERR_AR.Network)}
  try{j=await res.json()}catch(e){throw new PFError('BadResponse','ردّ غير مفهوم من PlayFab ('+res.status+')')}
  if(!res.ok||j.code!==200){
    const name=j.error||'Error';
    let msg=ERR_AR[name]||j.errorMessage||name;
    if(!ERR_AR[name]&&j.errorDetails){try{msg+=' — '+Object.values(j.errorDetails).flat().join(' | ')}catch(e){}}
    throw new PFError(name,msg,j.errorCode,j.errorDetails);
  }
  return j.data||{};
}
const S={
  me:null,            // {id,username,ticket}
  d:null,             // بيانات اللاعب المحلولة
  ro:{mailbox:[]},    // بيانات القراءة فقط
  items:[],           // عناصر المتجر
  tab:'store',filter:'all',
  mailImg:{},
  dev:{ok:false,tab:'store',players:null,items:[],loaded:false,cat:null},
  admins:[],site:{},lb:null,ver:null,statErr:'',
  cur:[],verify:{cfg:{x:0.32,y:0.32,s:0.3},ids:[]},verifyIcon:'',pass:null,wheels:[],roster:[],news:[],rcache:{},wheelSel:'',wrot:0,timer:null,spinning:false,
  view:'auth'         // auth | app | dev
};
const api={
  c:(p,b)=>pf('/Client/'+p,b,{ticket:S.me&&S.me.ticket}),
  s:(p,b)=>pf('/Server/'+p,b,{secret:devSecret()}),
  a:(p,b)=>pf('/Admin/'+p,b,{secret:devSecret()})
};
function devSecret(){
  let k='';
  try{k=sessionStorage.getItem('cm_secret')||localStorage.getItem('cm_secret')||''}catch(e){}
  if(!k)throw new PFError('NoSecret','أدخل المفتاح السري (Secret Key) في أعلى لوحة المطور أولاً');
  return k;
}

/* ===================== واجهة مساعدة ===================== */
function toast(msg,kind){
  const t=document.createElement('div');t.className='toast '+(kind||'');t.textContent=msg;
  $('#toasts').appendChild(t);setTimeout(()=>t.remove(),kind==='err'?6000:3200);
}
let busyN=0;
async function busy(fn){
  busyN++;$('#busy').classList.add('on');
  try{return await fn()}
  finally{busyN--;if(!busyN)$('#busy').classList.remove('on')}
}
function handleErr(e,silent){
  console.error(e);
  if(e&&AUTH_ERRS.includes(e.pf)&&S.me){logout(true);return}
  if(!silent)toast((e&&e.message)||'حدث خطأ غير متوقع','err');
}
function modal(html,mount){
  const root=$('#modal-root');
  const ov=document.createElement('div');ov.className='overlay';
  ov.innerHTML='<div class="modal">'+html+'</div>';
  root.appendChild(ov);
  const close=()=>ov.remove();
  ov.addEventListener('mousedown',e=>{if(e.target===ov)close()});
  $$('[data-close]',ov).forEach(b=>b.onclick=close);
  if(mount)mount(ov,close);
  return close;
}
function confirmBox(msg){
  return new Promise(res=>{
    let done=false;
    const close=modal('<h3>تأكيد</h3><p>'+esc(msg)+'</p><div class="row" style="margin-top:14px"><button class="btn" id="cy">تأكيد</button><button class="btn sec" id="cn">إلغاء</button></div>',(ov,c)=>{
      $('#cy',ov).onclick=()=>{done=true;c();res(true)};
      $('#cn',ov).onclick=()=>{c();res(false)};
      ov.addEventListener('mousedown',e=>{if(e.target===ov&&!done){res(false)}});
    });
  });
}
function copyText(t){
  try{navigator.clipboard.writeText(t).then(()=>toast('تم النسخ','ok'),()=>toast('تعذر النسخ','err'))}
  catch(e){toast('تعذر النسخ','err')}
}
function deviceInfo(){
  const ua=(typeof navigator!=='undefined'&&navigator.userAgent)||'';
  let os='Unknown';
  if(/android/i.test(ua))os='Android';else if(/iphone|ipad|ipod/i.test(ua))os='iOS';
  else if(/windows/i.test(ua))os='Windows';else if(/mac os/i.test(ua))os='macOS';else if(/linux/i.test(ua))os='Linux';
  let br='Browser';
  if(/edg\//i.test(ua))br='Edge';else if(/opr\//i.test(ua))br='Opera';else if(/firefox/i.test(ua))br='Firefox';
  else if(/chrome|crios/i.test(ua))br='Chrome';else if(/safari/i.test(ua))br='Safari';
  const mob=/mobile|android|iphone|ipad/i.test(ua)?'Mobile':'Desktop';
  return os+' '+mob+' · '+br;
}

/* ===================== جلسة اللاعب ===================== */
function saveSession(){try{localStorage.setItem('cm_session',JSON.stringify(S.me))}catch(e){}}
function logout(expired){
  if(S.dev.admin){S.dev.ok=false;S.dev.admin=null}
  S.me=null;S.d=null;S.ro={mailbox:[]};S.mailImg={};
  try{localStorage.removeItem('cm_session')}catch(e){}
  S.view='auth';S.tab='store';render();
  if(expired)toast('انتهت الجلسة، سجّل الدخول من جديد','err');
}
function parsePlayer(data){
  const g=k=>data[k]?data[k].Value:undefined;
  const owned=pj(g('Owned'),{});
  const pass=Object.assign({xp:0,prem:false,cf:[],cp:[]},pj(g('PassState'),{}));
  return {
    gems:Math.max(0,parseInt(g('Gems'),10)||0),
    wallet:pj(g('Wallet'),{}),
    owned:{avatar:owned.avatar||[],frame:owned.frame||[],banner:owned.banner||[],badge:owned.badge||[],skin:owned.skin||[]},
    mailState:pj(g('MailState'),{}),
    codeMail:pj(g('CodeMail'),[]),
    free:pj(g('FreeRewards'),[]),
    redeemed:pj(g('Redeemed'),[]),
    wheel:pj(g('WheelState'),{}),
    editions:pj(g('Editions'),{}),
    auc:pj(g('AucBids'),{}),
    help:pj(g('HelpMsgs'),[]),
    adminLog:pj(g('AdminLog'),{}),
    pass,
    eq:{
      avatarUrl:g('EquippedAvatarUrl')||'',frameUrl:g('EquippedFrameUrl')||'',bannerUrl:g('EquippedBannerUrl')||'',badgeUrl:g('EquippedBadgeUrl')||'',
      frameScale:parseFloat(g('EquippedFrameScale'))||1,
      fx:Object.assign({t:'none',s:1},pj(g('EquippedFrameFx'),{})),
      skins:(()=>{const m=pj(g('EquippedSkin'),{});return (m&&typeof m==='object'&&!Array.isArray(m))?m:{}})(),
      avatarId:g('EquippedAvatarId')||'',frameId:g('EquippedFrameId')||'',bannerId:g('EquippedBannerId')||'',badgeId:g('EquippedBadgeId')||''
    },
    defs:{avatar:g('DefaultAvatarUrl')||'',frame:g('DefaultFrameUrl')||'',banner:g('DefaultBannerUrl')||'',badge:g('DefaultBadgeUrl')||''},
    sizes:pj(g('DefaultSizes'),{})
  };
}
async function saveData(obj,remove,perm){
  const keys=Object.keys(obj);
  if(obj.Gems!==undefined)postStat('Gems',parseInt(obj.Gems,10)||0);
  for(let i=0;i<keys.length;i+=10){
    const chunk={};
    keys.slice(i,i+10).forEach(k=>chunk[k]=typeof obj[k]==='string'?obj[k]:JSON.stringify(obj[k]));
    await api.c('UpdateUserData',{Data:chunk,Permission:perm||'Private'});
  }
  if(remove&&remove.length)await api.c('UpdateUserData',{KeysToRemove:remove});
}
async function freshCore(){
  const r=await api.c('GetUserData',{Keys:PLAYER_KEYS});
  S.d=parsePlayer(r.Data||{});
  return S.d;
}
const getClient=async k=>(await api.c('GetTitleData',{Keys:k})).Data||{};
const getServer=async k=>(await api.s('GetTitleData',{Keys:k})).Data||{};
async function fetchCatalog(get){
  const m=await get(['StoreIndex','Currencies','Verify','VerifyIcon','Pass','Wheels','Roster','Admins','SiteCfg','SkinCatalog','Auctions','PassBg']);
  const list=pj(m.StoreIndex,[]),items=[];
  for(let i=0;i<list.length;i+=25){
    const part=list.slice(i,i+25);
    const r=await get(part.map(x=>'SI_'+x.id));
    part.forEach(x=>items.push(Object.assign({cur:'gems',fx:'none',fxs:1},x,{img:r['SI_'+x.id]||''})));
  }
  const cl=pj(m.Currencies,[]),cur=[];
  if(cl.length){const r=await get(cl.map(x=>'CI_'+x.id));cl.forEach(x=>cur.push(Object.assign({},x,{img:r['CI_'+x.id]||''})))}
  return {items,cur,
    verify:Object.assign({cfg:{x:0.32,y:0.32,s:0.3},ids:[]},pj(m.Verify,{})),
    verifyIcon:m.VerifyIcon||'',pass:pj(m.Pass,null),wheels:pj(m.Wheels,[]),roster:pj(m.Roster,[]),admins:pj(m.Admins,[]),site:pj(m.SiteCfg,{}),skinBases:((pj(m.SkinCatalog,null)||{}).bases)||[],auctions:pj(m.Auctions,[]),passBg:m.PassBg||''};
}
function applyCatalog(c){S.items=c.items;S.cur=c.cur;S.verify=c.verify;S.verifyIcon=c.verifyIcon;S.pass=c.pass;S.wheels=c.wheels;S.roster=c.roster;S.admins=c.admins||[];S.skinBases=c.skinBases||[];S.auctions=c.auctions||[];S.passBg=c.passBg||'';S.site=c.site||{};applySite();try{localStorage.setItem('cm_site',JSON.stringify(S.site))}catch(e){}}
async function loadStore(){applyCatalog(await fetchCatalog(getClient))}
async function loadPlayer(){
  const [u,ro]=await Promise.all([
    api.c('GetUserData',{Keys:PLAYER_KEYS}),
    api.c('GetUserReadOnlyData',{Keys:['Mailbox']})
  ]);
  S.d=parsePlayer(u.Data||{});
  S.ro.mailbox=pj(((ro.Data||{}).Mailbox||{}).Value,[]);
  await loadStore();
}
async function afterLogin(){
  await loadPlayer();
  saveSession();
  try{await saveData({DeviceWeb:deviceInfo()+' | '+new Date().toISOString().slice(0,16).replace('T',' ')})}catch(e){}
  try{await saveData({PubName:S.me.username},null,'Public');postStat('Gems',S.d.gems)}catch(e){}
  S.view='app';S.tab='store';render();
}
function validUser(u){return /^[A-Za-z0-9_.\-]{3,20}$/.test(u)}
async function doLogin(user,pass){
  const r=await pf('/Client/LoginWithPlayFab',{TitleId:CFG.TITLE_ID,Username:user,Password:pass});
  S.me={id:r.PlayFabId,username:user,ticket:r.SessionTicket};
  await afterLogin();
}
async function doRegister(user,pass,pass2){
  if(!validUser(user))throw new PFError('InvalidUsername',ERR_AR.InvalidUsername);
  if(pass.length<6)throw new PFError('InvalidPassword',ERR_AR.InvalidPassword);
  if(pass!==pass2)throw new PFError('Mismatch','كلمتا السر غير متطابقتين');
  const r=await pf('/Client/RegisterPlayFabUser',{TitleId:CFG.TITLE_ID,Username:user,Password:pass,DisplayName:user,RequireBothUsernameAndEmail:false});
  S.me={id:r.PlayFabId,username:user,ticket:r.SessionTicket};
  await afterLogin();
}
async function restoreSession(){
  let s=null;try{s=JSON.parse(localStorage.getItem('cm_session')||'null')}catch(e){}
  if(!s||!s.ticket)return false;
  S.me=s;
  try{await loadPlayer();S.view='app';return true}
  catch(e){S.me=null;try{localStorage.removeItem('cm_session')}catch(x){}return false}
}

/* ===================== منطق المتجر والمكافآت ===================== */
const inStore=it=>!!it&&!it.hidden&&!it.arch&&(!it.until||it.until>now());
const itemById=id=>S.items.find(i=>i.id===id)||S.dev.items.find(i=>i.id===id);
const itemByName=(name,type)=>{
  const n=String(name||'').trim().toLowerCase();
  return S.dev.items.find(i=>i.name.trim().toLowerCase()===n&&(!type||i.type===type));
};
const curById=id=>S.cur.find(c=>c.id===id);
const curName=c=>(!c||c==='gems')?'الجواهر':(curById(c)?curById(c).name:'عملة');
function curIcon(c){
  if(!c||c==='gems')return '💎';
  const x=curById(c);
  return x&&safeImg(x.img)?'<img class="ci" src="'+esc(safeImg(x.img))+'" alt="">':'🪙';
}
const ownedIn=(core,rw)=>!!(rw&&rw.k==='item'&&core&&core.owned&&core.owned[rw.t]&&core.owned[rw.t].includes(rw.i));
const ownedRw=rw=>ownedIn(S.d,rw);
const bal=(core,c)=>(!c||c==='gems')?core.gems:(core.wallet[c]||0);
const addBal=(core,c,n)=>{
  if(!c||c==='gems')core.gems=Math.max(0,core.gems+n);
  else core.wallet[c]=Math.max(0,(core.wallet[c]||0)+n);
};
const coreSave=(core,extra)=>Object.assign({Gems:String(core.gems),Wallet:core.wallet,Owned:core.owned,PassState:core.pass},extra||{});
const edWrap=(id,html)=>{const n=S.d&&S.d.editions&&S.d.editions[id];return n?'<div class="edwrap">'+html+'<span class="edb">#'+esc(n)+'</span></div>':html};
const priceTag=(price,cur)=>price>0?'<div class="price">'+curIcon(cur)+' '+fmt(price)+'</div>':'<div class="price free">مجاني</div>';
function rnd(){const a=new Uint32Array(1);(self.crypto||window.crypto).getRandomValues(a);return a[0]/4294967296}

/* مكافأة موحّدة rw: {k:'gems',n} | {k:'cur',c,n} | {k:'xp',n} | {k:'item',t,i} */
function rwHtml(rw){
  if(!rw)return '<span class="muted">—</span>';
  if(rw.k==='gems')return '💎 '+fmt(rw.n);
  if(rw.k==='cur')return curIcon(rw.c)+' '+fmt(rw.n)+' '+esc(curName(rw.c));
  if(rw.k==='xp')return '⭐ '+fmt(rw.n)+' خبرة';
  const it=itemById(rw.i);
  return (it&&safeImg(it.img)?'<img class="rwi" src="'+esc(safeImg(it.img))+'" alt="">':'')+'<span>'+esc(it?it.name:(rw.name||'عنصر'))+' ('+esc(TYPES[rw.t]||'')+')</span>';
}
function rwText(rw){
  if(!rw)return '';
  if(rw.k==='gems')return fmt(rw.n)+' جوهرة';
  if(rw.k==='cur')return fmt(rw.n)+' '+curName(rw.c);
  if(rw.k==='xp')return fmt(rw.n)+' نقطة خبرة';
  const it=itemById(rw.i);return (it?it.name:(rw.name||'عنصر'))+' ('+(TYPES[rw.t]||'')+')';
}
function applyReward(core,rw){
  if(rw.k==='gems'){addBal(core,'gems',rw.n|0);return rwText(rw)}
  if(rw.k==='cur'){addBal(core,rw.c,rw.n|0);return rwText(rw)}
  if(rw.k==='xp'){core.pass.xp=(core.pass.xp||0)+(rw.n|0);return rwText(rw)}
  if(rw.k==='item'){
    if(!core.owned[rw.t])core.owned[rw.t]=[];
    if(core.owned[rw.t].includes(rw.i))return rwText(rw)+' — تم الحصول عليها';
    core.owned[rw.t].push(rw.i);return rwText(rw);
  }
  return '';
}
function rwToMail(rw){
  if(rw.k==='gems')return {kind:'gems',gems:rw.n};
  if(rw.k==='cur')return {kind:'cur',c:rw.c,n:rw.n};
  if(rw.k==='xp')return {kind:'xp',n:rw.n};
  const it=itemById(rw.i);return {kind:'item',itemId:rw.i,itemType:rw.t,itemName:it?it.name:''};
}
function mailRw(m){
  if(m.kind==='gems')return {k:'gems',n:m.gems};
  if(m.kind==='cur')return {k:'cur',c:m.c,n:m.n};
  if(m.kind==='xp')return {k:'xp',n:m.n};
  if(m.kind==='item')return {k:'item',t:m.itemType,i:m.itemId,name:m.itemName};
  return null;
}

async function buyItem(id){
  const it=itemById(id);if(!it)return;
  const core=await freshCore();
  if(core.owned[it.type].includes(id)){toast('تملك هذا العنصر بالفعل');render();return}
  if(!inStore(it)){toast('هذا العنصر لم يعد متاحاً في المتجر','err');await loadStore();render();return}
  const c=it.cur||'gems';
  if(bal(core,c)<it.price){toast('رصيدك من '+curName(c)+' غير كافٍ (تحتاج '+fmt(it.price)+')','err');render();return}
  addBal(core,c,-it.price);
  core.owned[it.type].push(id);
  await saveData(coreSave(core));
  S.d=core;
  toast(it.price?'تم الشراء بنجاح 🎉':'تمت إضافته إلى خزانتك 🎉','ok');render();
}
async function equipItem(id){
  const it=itemById(id);if(!it||!it.img)return;
  const core=await freshCore();
  if(!core.owned[it.type].includes(id)){toast('لا تملك هذا العنصر','err');return}
  if(it.type==='skin'){
    if(!it.part){toast('هذا الزي غير مربوط بقطعة في اللعبة','err');return}
    const m=Object.assign({},core.eq.skins);m[it.cat||'Other']=it.part;
    await saveData({EquippedSkin:m},null,'Public');
    await freshCore();toast('تم التزويد — يظهر في اللعبة خلال ثوانٍ','ok');render();return;
  }
  const T=TKEY[it.type],data={};
  data['Equipped'+T+'Url']=it.img;data['Equipped'+T+'Id']=id;
  if(it.type==='frame'){
    data.EquippedFrameScale=String(Number(it.scale)||1);
    data.EquippedFrameFx=JSON.stringify({t:it.fx||'none',s:Number(it.fxs)||1});
  }
  await saveData(data,null,'Public');
  await freshCore();
  toast('تم التزويد','ok');render();
}
async function unequipSkin(cat){
  const core=await freshCore();
  const m=Object.assign({},core.eq.skins);delete m[cat];
  if(Object.keys(m).length)await saveData({EquippedSkin:m},null,'Public');
  else await api.c('UpdateUserData',{KeysToRemove:['EquippedSkin']});
  await freshCore();
  toast('تمت الإزالة — رجعت القطعة الأصلية','ok');render();
}
async function unequip(type){
  const T=TKEY[type],keys=['Equipped'+T+'Url','Equipped'+T+'Id'];
  if(type==='frame')keys.push('EquippedFrameScale','EquippedFrameFx');
  await api.c('UpdateUserData',{KeysToRemove:keys});
  await freshCore();
  toast('تمت الإزالة — رجع الأصلي في اللعبة','ok');render();
}
function allMail(){
  const st=(S.d&&S.d.mailState)||{};
  return [...S.ro.mailbox,...(S.d?S.d.codeMail:[])].filter(m=>st[m.id]!=='d').sort((a,b)=>b.ts-a.ts);
}
const unreadMail=()=>{const st=S.d.mailState;return allMail().filter(m=>!st[m.id]).length};
const pendingFree=()=>S.d.free.filter(f=>!f.claimed&&!ownedRw(f.reward)).length;
async function setMailState(id,val){
  const core=await freshCore();
  const st=core.mailState;st[id]=val;
  const ids=new Set([...S.ro.mailbox,...core.codeMail].map(m=>m.id));
  Object.keys(st).forEach(k=>{if(!ids.has(k))delete st[k]});
  await saveData({MailState:st});S.d.mailState=st;
}
async function claimMail(m){
  const core=await freshCore();
  if(core.mailState[m.id]==='c'){toast('تم الاستلام من قبل');return}
  const rw=mailRw(m);if(!rw)return;
  if(ownedIn(core,rw)&&!m.ed){toast('تم الحصول عليها');return}
  const txt=applyReward(core,rw);
  if(m.ed&&rw.k==='item'){core.editions=core.editions||{};core.editions[rw.i]=m.ed}
  core.mailState[m.id]='c';
  await saveData(coreSave(core,{MailState:core.mailState,Editions:core.editions||{}}));
  S.d=core;toast('تم الاستلام: '+txt,'ok');
}
async function claimFree(id){
  const core=await freshCore();
  const f=core.free.find(x=>x.id===id);
  if(!f||f.claimed){toast('تم استلامها من قبل');return}
  if(ownedIn(core,f.reward)){toast('تم الحصول عليها');return}
  const txt=applyReward(core,f.reward);
  f.claimed=true;
  core.free=core.free.filter(x=>!x.claimed).concat(core.free.filter(x=>x.claimed).slice(-20));
  await saveData(coreSave(core,{FreeRewards:core.free}));
  S.d=core;toast('تم الاستلام: '+txt,'ok');
}
async function redeemCode(input){
  const code=normCode(input);
  if(code.length<8)throw new PFError('Code','اكتب الكود كاملاً');
  const h=codeHash(code);
  const [td,tm]=await Promise.all([api.c('GetTitleData',{Keys:['Codes']}),api.c('GetTime',{})]);
  const list=pj((td.Data||{}).Codes,[]);
  const c=list.find(x=>x.h===h);
  if(!c)throw new PFError('Code','الكود غير صحيح');
  const core=await freshCore();
  if(core.redeemed.includes(h))throw new PFError('Code','لقد استخدمت هذا الكود من قبل');
  const t=Date.parse(tm.Time);
  if(c.e&&t>c.e)throw new PFError('Code','انتهت صلاحية هذا الكود');
  if(c.t&&c.t!==S.me.id)throw new PFError('Code','هذا الكود مخصّص للاعب آخر');
  if(c.r.k==='cur'&&!curById(c.r.c))await loadStore();
  if(c.r.k==='item'&&!itemById(c.r.i))await loadStore();
  if(c.d==='direct'&&ownedIn(core,c.r))throw new PFError('Code','تم الحصول عليها — تملك هذا العنصر بالفعل');
  const data={};
  core.redeemed.push(h);data.Redeemed=core.redeemed.slice(-300);
  if(c.d==='direct'){
    S.lastRedeem=applyReward(core,c.r);Object.assign(data,coreSave(core));
  }else if(c.d==='mail'){
    const m=Object.assign({id:'c_'+h.slice(0,10),ts:t||now(),from:'كود مكافأة',title:'مكافأة من كود',body:''},rwToMail(c.r));
    core.codeMail=core.codeMail.concat([m]).slice(-60);data.CodeMail=core.codeMail;
  }else{
    core.free=core.free.concat([{id:'f_'+h.slice(0,10),ts:t||now(),reward:c.r,claimed:false}]).slice(-60);data.FreeRewards=core.free;
  }
  await saveData(data);
  S.d=core;
  return c.d==='direct'?'direct':c.d==='mail'?'mail':'free';
}

/* ---------- العجلة ---------- */
const visibleWheels=()=>S.wheels.filter(w=>!w.hidden&&(!w.end||w.end>now())&&w.slots&&w.slots.length>=3);
function pickSlot(w,st){
  const big=w.slots.findIndex(s=>s.big);
  if(w.pity>0&&big>=0&&(st.n||0)+1>=w.pity){st.n=0;return big}
  const tot=w.slots.reduce((a,s)=>a+Math.max(0,s.w||0),0);
  let r=rnd()*(tot||1),idx=w.slots.length-1;
  for(let i=0;i<w.slots.length;i++){r-=Math.max(0,w.slots[i].w||0);if(r<0){idx=i;break}}
  if(w.slots[idx].big)st.n=0;else st.n=(st.n||0)+1;
  return idx;
}
async function spinWheel(wid,bi){
  const w=S.wheels.find(x=>x.id===wid);
  if(!w||(w.end&&w.end<=now())||w.hidden)throw new PFError('Wheel','هذه العجلة غير متاحة الآن');
  const b=w.btns[bi];if(!b)throw new PFError('Wheel','زر غير موجود');
  const core=await freshCore();
  const c=b.cost.c||'gems';
  const price=Math.max(0,b.cost.n|0);
  if(price>0){
    if(bal(core,c)<price)throw new PFError('Wheel','رصيدك من '+curName(c)+' غير كافٍ (تحتاج '+fmt(price)+')');
    addBal(core,c,-price);
  }
  const st=core.wheel[w.id]||{n:0};
  const idxs=[],texts=[];
  for(let i=0;i<(b.spins||1);i++){
    const k=pickSlot(w,st);idxs.push(k);
    texts.push({idx:k,rw:w.slots[k].rw,text:applyReward(core,w.slots[k].rw),big:!!w.slots[k].big});
  }
  core.wheel[w.id]=st;
  await saveData(coreSave(core,{WheelState:core.wheel}));
  S.d=core;
  return {idxs,results:texts,pity:st.n};
}

/* ---------- التصريح ---------- */
const passLevel=core=>S.pass?Math.min(S.pass.levels,Math.floor((core.pass.xp||0)/Math.max(1,S.pass.xpPer))):0;
async function claimPass(L,track){
  if(!S.pass)throw new PFError('Pass','لا يوجد تصريح');
  const core=await freshCore();
  const row=S.pass.rows[L-1];const rw=row&&(track==='p'?row.p:row.f);
  if(!rw)throw new PFError('Pass','لا توجد جائزة هنا');
  if(passLevel(core)<L)throw new PFError('Pass','لم تصل لهذا المستوى بعد');
  if(track==='p'&&!core.pass.prem)throw new PFError('Pass','تحتاج لفتح التصريح المميز أولاً');
  const arr=track==='p'?core.pass.cp:core.pass.cf;
  if(arr.includes(L))throw new PFError('Pass','استلمتها من قبل');
  if(ownedIn(core,rw))throw new PFError('Pass','تم الحصول عليها');
  const txt=applyReward(core,rw);arr.push(L);
  await saveData(coreSave(core));S.d=core;
  toast('تم الاستلام: '+txt,'ok');
}
async function buyPremium(){
  if(!S.pass||!S.pass.prem)throw new PFError('Pass','لا يوجد تصريح مميز');
  const core=await freshCore();
  if(core.pass.prem)throw new PFError('Pass','التصريح المميز مفتوح بالفعل');
  const c=S.pass.prem.c||'gems';
  if(bal(core,c)<S.pass.prem.n)throw new PFError('Pass','رصيدك من '+curName(c)+' غير كافٍ');
  addBal(core,c,-S.pass.prem.n);core.pass.prem=true;
  await saveData(coreSave(core));S.d=core;
  toast('تم فتح التصريح المميز 👑','ok');
}

/* ---------- الأخبار / اللاعبون ---------- */
async function loadNews(){
  const r=await api.c('GetTitleData',{Keys:['News']});
  const list=pj((r.Data||{}).News,[]);
  let imgs={};
  if(list.length)imgs=(await api.c('GetTitleData',{Keys:list.map(n=>'NW_'+n.id)})).Data||{};
  S.news=list.map(n=>Object.assign({},n,{img:imgs['NW_'+n.id]||''}));
}
async function loadWheelImgs(w){
  if(w._img&&(!w.lay||w._limg))return;
  const keys=[0,1].map(i=>'WB_'+w.id+'_'+i);if(w.lay)keys.push('WL_'+w.id);
  const r=await api.c('GetTitleData',{Keys:keys});
  w._img=[0,1].map(i=>(r.Data||{})['WB_'+w.id+'_'+i]||'');
  if(w.lay)w._limg=(r.Data||{})['WL_'+w.id]||'';
}
async function loadPublic(id){
  if(S.rcache[id])return S.rcache[id];
  const r=await api.c('GetUserData',{PlayFabId:id,Keys:PUB_KEYS});
  const g=k=>(r.Data||{})[k]?r.Data[k].Value:'';
  return S.rcache[id]={avatar:g('EquippedAvatarUrl'),frame:g('EquippedFrameUrl'),scale:parseFloat(g('EquippedFrameScale'))||1,
    fx:pj(g('EquippedFrameFx'),{t:'none',s:1}),banner:g('EquippedBannerUrl'),badge:g('EquippedBadgeUrl'),name:g('PubName')};
}

/* ===================== معالجة الصور ===================== */
function loadImgFile(file){
  return new Promise((res,rej)=>{
    const u=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{URL.revokeObjectURL(u);res(im)};
    im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('تعذّر قراءة الصورة، استعمل PNG أو JPG'))};
    im.src=u;
  });
}
function fitCanvas(src,maxSide){
  const w0=src.naturalWidth||src.width,h0=src.naturalHeight||src.height;
  const k=Math.min(1,maxSide/Math.max(w0,h0));
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w0*k));c.height=Math.max(1,Math.round(h0*k));
  c.getContext('2d').drawImage(src,0,0,c.width,c.height);return c;
}
/* إزالة الخلفية: فيض من الحواف لكل بكسل قريب من لون الخلفية (data = Uint8ClampedArray RGBA) */
function removeBackground(data,w,h,tol,clearCenter){
  const N=w*h,seen=new Uint8Array(N),q=new Int32Array(N);
  const px=(x,y)=>(y*w+x)*4;
  // لون الخلفية = الأشيع بين الزوايا الأربع الشفافة/المعتمة
  const corners=[[0,0],[w-1,0],[0,h-1],[w-1,h-1]].map(([x,y])=>{const i=px(x,y);return [data[i],data[i+1],data[i+2],data[i+3]]});
  let bg=corners[0];
  for(const c of corners){let n=0;for(const d of corners)if(Math.abs(c[0]-d[0])+Math.abs(c[1]-d[1])+Math.abs(c[2]-d[2])<30)n++;if(n>=3){bg=c;break}}
  const dist=(i,ref)=>{
    if(data[i+3]<10)return 0;
    return Math.max(Math.abs(data[i]-ref[0]),Math.abs(data[i+1]-ref[1]),Math.abs(data[i+2]-ref[2]));
  };
  const limit=Math.round(tol*2.55);
  const removed=new Uint8Array(N);
  function flood(seeds,ref){
    let qs=0,qe=0;
    for(const s of seeds){if(!seen[s]&&dist(s*4,ref)<=limit){seen[s]=1;q[qe++]=s}}
    while(qs<qe){
      const p=q[qs++];removed[p]=1;
      const x=p%w,y=(p/w)|0;
      if(x>0){const n=p-1;if(!seen[n]&&dist(n*4,ref)<=limit){seen[n]=1;q[qe++]=n}}
      if(x<w-1){const n=p+1;if(!seen[n]&&dist(n*4,ref)<=limit){seen[n]=1;q[qe++]=n}}
      if(y>0){const n=p-w;if(!seen[n]&&dist(n*4,ref)<=limit){seen[n]=1;q[qe++]=n}}
      if(y<h-1){const n=p+w;if(!seen[n]&&dist(n*4,ref)<=limit){seen[n]=1;q[qe++]=n}}
    }
  }
  const edge=[];
  for(let x=0;x<w;x++){edge.push(x,(h-1)*w+x)}
  for(let y=0;y<h;y++){edge.push(y*w,y*w+w-1)}
  flood(edge,bg);
  if(clearCenter){
    const c=((h>>1)*w+(w>>1)),i=c*4;
    flood([c],[data[i],data[i+1],data[i+2],data[i+3]]);
  }
  // حواف ناعمة: بكسلات مجاورة للمحذوف وقريبة نسبياً تصبح نصف شفافة
  const soft=Math.round(limit*1.7);
  for(let p=0;p<N;p++){
    if(removed[p]){data[p*4+3]=0;continue}
    const x=p%w,y=(p/w)|0;
    const near=(x>0&&removed[p-1])||(x<w-1&&removed[p+1])||(y>0&&removed[p-w])||(y<h-1&&removed[p+w]);
    if(near){
      const d=dist(p*4,bg);
      if(d<=soft){const a=Math.max(0,Math.min(1,(d-limit)/Math.max(1,soft-limit)));data[p*4+3]=Math.round(data[p*4+3]*a)}
    }
  }
  return data;
}
function canvasHasAlpha(c){
  const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  for(let i=3;i<d.length;i+=4*7)if(d[i]<250)return true;
  return false;
}
// يحوّل الكانفاس إلى data URL (PNG أو JPEG فقط لأن Unity لا يقرأ WebP) بحجم لا يتجاوز الحد
function encodeCanvas(canvas,maxChars){
  const alpha=canvasHasAlpha(canvas);
  let c=canvas;
  for(let i=0;i<14;i++){
    let url=alpha?c.toDataURL('image/png'):c.toDataURL('image/jpeg',0.88);
    if(url.length<=maxChars)return url;
    if(!alpha){url=c.toDataURL('image/jpeg',0.7);if(url.length<=maxChars)return url}
    const n=document.createElement('canvas');n.width=Math.max(48,Math.round(c.width*.8));n.height=Math.max(48,Math.round(c.height*.8));
    n.getContext('2d').drawImage(c,0,0,n.width,n.height);c=n;
    if(c.width<=48&&c.height<=48)break;
  }
  throw new Error('الصورة كبيرة جداً حتى بعد التصغير، استعمل صورة أبسط');
}

// صورة تخطيط العجلة: تحافظ على الشفافية، تفضّل WebP إن دعمه المتصفح، وتصغّر حتى تناسب الحد
function encodeLayout(canvas,maxChars){
  const alpha=canvasHasAlpha(canvas);let c=canvas;
  for(let i=0;i<14;i++){
    let url=alpha?c.toDataURL('image/webp',0.86):c.toDataURL('image/jpeg',0.88);
    if(alpha&&!/^data:image\/webp/.test(url))url=c.toDataURL('image/png');
    if(url.length<=maxChars)return url;
    if(!alpha){url=c.toDataURL('image/jpeg',0.7);if(url.length<=maxChars)return url}
    const n=document.createElement('canvas');n.width=Math.max(64,Math.round(c.width*.85));n.height=Math.max(64,Math.round(c.height*.85));
    n.getContext('2d').drawImage(c,0,0,n.width,n.height);c=n;
  }
  throw new Error('الصورة كبيرة جداً حتى بعد التصغير، استعمل صورة أبسط');
}

/* ===================== الرسم ===================== */
const fxClass=f=>(f&&f!=='none'&&FX[f])?'fx-'+f:'';
function visual(type,img,scale,fx,fxs){
  const s=safeImg(img);
  const sz=type==='banner'?'banner':type==='badge'?'badge':'avatar';
  if(!s)return '<div class="vis vis-'+sz+' empty">لا شيء</div>';
  if(type==='frame')return '<div class="vis vis-frame" style="--s:'+(Number(scale)||1)+';--fxs:'+(Number(fxs)||1)+'"><div class="ph"></div><img class="'+fxClass(fx)+'" src="'+esc(s)+'" alt=""></div>';
  return '<div class="vis vis-'+sz+'"><img src="'+esc(s)+'" alt=""></div>';
}
function stackHtml(o){
  const av=safeImg(o.avatar),fr=safeImg(o.frame),bd=safeImg(o.badge);
  let h='<div class="vis vis-avatar stack">';
  h+=av?'<img src="'+esc(av)+'" alt="">':'<div class="ph0"></div>';
  if(fr)h+='<img class="frm '+fxClass(o.fx)+'" style="--s:'+(Number(o.scale)||1)+';--fxs:'+(Number(o.fxs)||1)+'" src="'+esc(fr)+'" alt="">';
  if(bd)h+='<img class="badge-ov" src="'+esc(bd)+'" alt="">';
  if(o.verified&&safeImg(S.verifyIcon)){
    const c=S.verify.cfg;
    h+='<img class="ver-ov" src="'+esc(safeImg(S.verifyIcon))+'" alt="" style="left:'+((0.5+c.x)*100)+'%;top:'+((0.5+c.y)*100)+'%;width:'+(c.s*100)+'%;height:'+(c.s*100)+'%">';
  }
  return h+'</div>';
}
function profileCard(){
  const e=S.d.eq,d=S.d.defs;
  const stack=stackHtml({avatar:e.avatarUrl||d.avatar,frame:e.frameUrl||d.frame,scale:e.frameUrl?e.frameScale:1,
    fx:e.frameUrl?e.fx.t:'none',fxs:e.fx.s,badge:e.badgeUrl||d.badge,verified:S.verify.ids.includes(S.me.id)});
  const bn=safeImg(e.bannerUrl||d.banner);
  return '<div class="card"><div class="profile">'+stack+
    (bn?'<div class="vis vis-banner"><img src="'+esc(bn)+'" alt=""></div>':'<div class="vis vis-banner empty">بدون بنر</div>')+
    '</div><p class="muted" style="text-align:center;margin:10px 0 0">هذا ما يظهر الآن في اللعبة على حسابك</p></div>';
}
function renderTop(){
  const el=$('#top');
  let h='<span class="brand">🎮 '+esc((S.site&&S.site.title)||'متجر اللعبة')+'</span><span class="sp"></span>';
  if(S.me&&S.d){
    h+='<span class="pill gem" id="gemPill">💎 <b>'+fmt(S.d.gems)+'</b></span>';
    S.cur.forEach(c=>{h+='<span class="pill" title="'+esc(c.name)+'">'+curIcon(c.id)+' <b>'+fmt(S.d.wallet[c.id]||0)+'</b></span>'});
    h+='<span class="pill">👤 '+esc(S.me.username)+'</span>';
  }
  h+='<button class="btn sec sm" data-act="refresh" title="تحديث">🔄 تحديث</button>';
  if(isAdmin())h+='<button class="btn sec sm" data-act="admin">🛡️ الإدارة</button>';
  h+='<button class="btn sec sm" data-act="dev">المطور</button>';
  if(S.me)h+='<button class="btn sec sm" data-act="logout">خروج</button>';
  el.innerHTML=h;
}
function tabsList(){
  const t=[['store','🛒 المتجر'],['vault','🗄️ الخزانة'],['mail','✉️ البريد',unreadMail()],['free','🎁 الجوائز المجانية',pendingFree()]];
  if(S.pass&&S.pass.levels)t.push(['pass','🏅 '+(S.pass.name||'التصريح')]);
  if(visibleAuctions().length)t.push(['auction','🔨 المزاد']);
  if(visibleWheels().length)t.push(['wheel','🎡 الحظ']);
  t.push(['news','📰 الأخبار'],['players','👥 اللاعبون'],['lb','🏆 المتصدرين'],['redeem','🔑 استرداد المكافآت'],['help','🆘 المساعدة']);
  return t.filter(x=>!siteHidden(x[0]));
}
function renderTabs(){
  const nav=$('#tabs');
  if(S.view!=='app'){nav.classList.add('hidden');return}
  nav.classList.remove('hidden');
  nav.innerHTML=tabsList().map(([id,label,badge])=>'<button class="tab'+(S.tab===id?' on':'')+'" data-tab="'+id+'">'+label+(badge?'<span class="badge">'+badge+'</span>':'')+'</button>').join('');
}
function viewAuth(){
  return '<div class="auth card"><h2 style="text-align:center">تسجيل الدخول</h2>'+
  '<p class="muted" style="text-align:center">ادخل بنفس حسابك المربوط بـ PlayFab في اللعبة</p>'+
  '<div id="authForm">'+
  '<label class="f">اسم المستخدم</label><input type="text" id="u" autocomplete="username" autocapitalize="off" spellcheck="false">'+
  '<label class="f">كلمة السر</label><input type="password" id="p" autocomplete="current-password">'+
  '<div id="p2w" class="hidden"><label class="f">تأكيد كلمة السر</label><input type="password" id="p2" autocomplete="new-password"></div>'+
  '<div class="row" style="margin-top:16px"><button class="btn" id="go">دخول</button><button class="btn sec" id="sw">إنشاء حساب جديد</button></div></div></div>';
}
function viewStore(){
  const f=S.filter;
  const items=S.items.filter(i=>inStore(i)&&(f==='all'||i.type===f));
  let h='<h2>المتجر</h2><div class="chips">'+[['all','الكل'],['avatar','أفاتار'],['frame','إطار'],['banner','بنر'],['badge','شارة'],['skin','أزياء']].map(([k,l])=>'<button class="chip'+(f===k?' on':'')+'" data-filter="'+k+'">'+l+'</button>').join('')+'</div>';
  if(!items.length)return h+'<div class="empty-msg">لا توجد عناصر في المتجر حالياً</div>';
  h+='<div class="grid">'+items.map(it=>{
    const own=S.d.owned[it.type].includes(it.id);
    return '<div class="card item">'+visual(it.type,it.img,it.scale,it.fx,it.fxs)+
      '<div class="nm">'+esc(it.name)+'</div><span class="tag">'+TYPES[it.type]+'</span>'+priceTag(it.price,it.cur)+
      (it.type==='skin'?'<span class="tag">'+esc(skinCatName(it.cat))+'</span>':'')+(it.until?'<span class="tag" style="color:var(--gold)">⏳ حتى '+fdate(it.until)+'</span>':'')+(own?'<button class="btn sec sm" disabled>مملوك ✓</button>':'<button class="btn sm" data-buy="'+esc(it.id)+'">'+(it.price>0?'شراء':'احصل عليه')+'</button>')+'</div>';
  }).join('')+'</div>';
  return h;
}
function viewVault(){
  const e=S.d.eq;
  let h='<h2>الخزانة</h2>'+profileCard();
  for(const t of ITEM_TYPES){
    const owned=S.d.owned[t].map(id=>itemById(id)).filter(Boolean);
    const T=TKEY[t];
    const curId=e[T[0].toLowerCase()+T.slice(1)+'Id'];
    const curUrl=e[T[0].toLowerCase()+T.slice(1)+'Url'];
    const orphan=curUrl&&!owned.some(i=>i.id===curId);
    h+='<h3>'+TYPE_PLURAL[t]+'</h3>';
    const cells=[];
    if(orphan)cells.push('<div class="card item">'+visual(t,curUrl,e.frameScale,e.fx.t,e.fx.s)+'<div class="nm">الحالي في اللعبة</div><span class="tag">مجهّز ✓</span><button class="btn sec sm" data-unequip="'+t+'">إزالة (يرجع الأصلي)</button></div>');
    owned.forEach(it=>{
      const on=curId===it.id&&!!curUrl;
      cells.push('<div class="card item">'+visual(t,it.img,it.scale,it.fx,it.fxs)+'<div class="nm">'+esc(it.name)+'</div>'+
        (on?'<span class="tag">مجهّز ✓</span><button class="btn sec sm" data-unequip="'+t+'">إزالة (يرجع الأصلي)</button>':'<button class="btn sm" data-equip="'+esc(it.id)+'">تزويد</button>')+'</div>');
    });
    h+=cells.length?'<div class="grid">'+cells.join('')+'</div>':'<div class="muted">لا تملك '+TYPE_PLURAL[t]+' بعد</div>';
  }
  h+='<h3>🧥 الأزياء</h3>';
  const sk=S.d.owned.skin.map(id=>itemById(id)).filter(Boolean);
  {
    const base=(S.skinBases||[])[0];
    h+='<div class="card"><b>🧍 '+esc(base?(base.name||base.id):'الشخصية الأساسية')+'</b><div class="muted">هذه شخصيتك. كل قطعة تحصل عليها (من المتجر أو العجلة أو التصريح أو الأكواد) تُضاف لخانتها ويمكنك تزويدها أو إزالتها.</div><div class="slots">'+
    SKIN_CATS.map(([c,n])=>{
      const pid=e.skins[c],it=pid?S.items.find(i=>i.type==='skin'&&i.part===pid):null;
      const cnt=sk.filter(i=>(i.cat||'Other')===c).length;
      return '<div class="slot'+(pid?' on':'')+'">'+(it?visual('skin',it.img):'<div class="slotempty">'+(pid?esc(pid):'افتراضي')+'</div>')+'<div class="nm">'+esc(n)+'</div><span class="tag">'+(pid?(it?esc(it.name):'مجهّز'):cnt+' قطعة')+'</span>'+(pid?'<button class="btn sec sm" data-unequipskin="'+esc(c)+'">إزالة</button>':'')+'</div>';
    }).join('')+'</div></div>';
  }
  if(!sk.length)h+='<div class="muted">لا تملك أزياء بعد</div>';
  else{
    const cats=[...new Set(sk.map(i=>i.cat||'Other'))];
    cats.forEach(c=>{
      h+='<h4 style="margin:12px 0 6px">'+esc(skinCatName(c))+'</h4><div class="grid">'+sk.filter(i=>(i.cat||'Other')===c).map(it=>{
        const on=!!it.part&&e.skins[c]===it.part;
        return '<div class="card item">'+edWrap(it.id,visual('skin',it.img))+'<div class="nm">'+esc(it.name)+'</div>'+
          (on?'<span class="tag">مجهّز ✓</span><button class="btn sec sm" data-unequipskin="'+esc(c)+'">إزالة (يرجع الأصلي)</button>':'<button class="btn sm" data-equip="'+esc(it.id)+'">تزويد</button>')+'</div>';
      }).join('')+'</div>';
    });
  }
  return h;
}
function viewMail(){
  const list=allMail(),st=S.d.mailState;
  let h='<h2>البريد</h2>';
  if(!list.length)return h+'<div class="empty-msg">لا توجد رسائل</div>';
  h+='<div class="list">'+list.map(m=>{
    const rw=mailRw(m);
    const sub=rw?esc(rwText(rw)):m.kind==='image'?'🖼️ صورة':esc((m.body||'').slice(0,60));
    return '<div class="mail'+(!st[m.id]?' unread':'')+(st[m.id]==='c'?' done':'')+'" data-mail="'+esc(m.id)+'">'+
      (!st[m.id]?'<span class="dot"></span>':'')+
      '<div style="flex:1;min-width:0"><div class="t">'+esc(m.title||'رسالة')+'</div><div class="s">'+sub+' · '+fdate(m.ts)+'</div></div>'+
      (rw?(st[m.id]==='c'?'<span class="tag">تم الاستلام</span>':(ownedRw(rw)&&!m.ed)?'<span class="tag">تم الحصول عليها</span>':'<span class="tag" style="color:var(--gold)">بانتظار الاستلام</span>'):(st[m.id]==='c'?'<span class="tag">تم الاستلام</span>':''))+'</div>';
  }).join('')+'</div>';
  return h;
}
function viewFree(){
  const list=S.d.free.slice().sort((a,b)=>b.ts-a.ts);
  let h='<h2>الجوائز المجانية</h2>';
  if(!list.length)return h+'<div class="empty-msg">لا توجد جوائز الآن. استعمل كوداً من «استرداد المكافآت» 🔑</div>';
  return h+'<div class="list">'+list.map(f=>'<div class="mail'+(f.claimed?' done':'')+'" style="cursor:default"><div style="flex:1"><div class="t rwline">'+rwHtml(f.reward)+'</div><div class="s">'+fdate(f.ts)+'</div></div>'+
    (f.claimed?'<span class="tag">تم الاستلام</span>':ownedRw(f.reward)?'<span class="tag">تم الحصول عليها</span>':'<button class="btn sm ok" data-claimfree="'+esc(f.id)+'">استلام</button>')+'</div>').join('')+'</div>';
}
function viewRedeem(){
  return '<h2>استرداد المكافآت</h2><div class="card" style="max-width:460px"><label class="f">اكتب الكود</label>'+
    '<input type="text" id="code" placeholder="XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" style="direction:ltr;text-align:center;letter-spacing:2px;font-weight:700">'+
    '<button class="btn" id="redeemGo" style="margin-top:14px;width:100%">استرداد</button>'+
    '<p class="muted">حسب الكود، تُضاف المكافأة مباشرة إلى حسابك أو تصلك في «الجوائز المجانية» أو في «البريد».</p></div>';
}
function viewPass(){
  const P=S.pass;if(!P)return '<div class="empty-msg">لا يوجد تصريح حالياً</div>';
  const pbg=safeImg(S.passBg);
  const core=S.d,lv=passLevel(core),xp=core.pass.xp||0,per=Math.max(1,P.xpPer);
  const into=lv>=P.levels?per:xp-lv*per;
  let h='<h2>🏅 '+esc(P.name||'التصريح')+'</h2><div class="card"><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><b style="font-size:20px">المستوى '+lv+'</b>'+
    '<div style="flex:1;min-width:180px"><div class="bar"><i style="width:'+Math.min(100,into/per*100)+'%"></i></div><div class="muted">'+fmt(xp)+' خبرة'+(lv<P.levels?' — '+fmt(per-into)+' للمستوى التالي':'')+'</div></div>'+
    (core.pass.prem?'<span class="tag" style="color:var(--gold)">👑 مميز مفتوح</span>':(P.prem?'<button class="btn sm" data-pbuy="1">فتح المميز '+curIcon(P.prem.c)+' '+fmt(P.prem.n)+'</button>':''))+
    '</div></div><div class="passwrap"'+(pbg?' style="background:url(\''+pbg+'\') center/cover;border-radius:14px;padding:12px"':'')+'>';
  for(let L=1;L<=P.levels;L++){
    const row=P.rows[L-1]||{};
    const cell=(rw,track)=>{
      if(!rw)return '<div class="pcell empty">—</div>';
      const arr=track==='p'?core.pass.cp:core.pass.cf,got=arr.includes(L);
      const locked=lv<L||(track==='p'&&!core.pass.prem);
      const have=!got&&ownedRw(rw);
      return '<div class="pcell'+(got||have?' got':'')+'"><div class="rwline">'+rwHtml(rw)+'</div>'+
        (got?'<span class="tag">تم ✓</span>':have?'<span class="tag">تم الحصول عليها</span>':locked?'<span class="muted">'+(lv<L?'🔒':'👑 مميز')+'</span>':'<button class="btn sm ok" data-pclaim="'+L+'|'+track+'">استلام</button>')+'</div>';
    };
    h+='<div class="pcol'+(lv>=L?' reached':'')+'"><div class="plv">Lv '+L+'</div>'+cell(row.f,'f')+cell(row.p,'p')+'</div>';
  }
  return h+'</div><div class="muted" style="margin-top:8px">الصف الأول: مجاني — الصف الثاني: مميز</div>';
}
/* ---------- المساعدة ---------- */
function viewHelp(){
  const l=(S.d.help||[]).slice().sort((a,b)=>b.ts-a.ts);
  return '<h2>🆘 المساعدة</h2><div class="card" style="max-width:560px"><label class="f">اكتب مشكلتك أو سؤالك — تصل للمطور مع اسمك وايديك</label>'+
    '<textarea id="helpTxt" maxlength="600" rows="5"></textarea>'+
    '<button class="btn" id="helpGo" style="margin-top:12px;width:100%">إرسال</button></div><h3>رسائلك</h3>'+
    (l.length?'<div class="list">'+l.map(m=>'<div class="mail" style="cursor:default"><div style="flex:1;min-width:0"><div class="t" style="white-space:pre-wrap">'+esc(m.t)+'</div><div class="s">'+fdate(m.ts)+'</div>'+(m.rp?'<div class="s" style="color:var(--ok);white-space:pre-wrap">↩ '+esc(m.rp)+'</div>':'')+'</div><span class="tag">'+(m.h?'تمت المعالجة ✓':'قيد المراجعة')+'</span></div>').join('')+'</div>':'<div class="muted">لا توجد رسائل</div>');
}
async function sendHelp(text){
  text=String(text||'').trim();
  if(text.length<3)throw new PFError('Help','اكتب رسالتك أولاً');
  if(text.length>600)text=text.slice(0,600);
  const core=await freshCore();
  if(core.help.filter(m=>!m.h).length>=5)throw new PFError('Help','لديك 5 رسائل قيد المراجعة، انتظر معالجتها');
  const last=core.help.reduce((a,m)=>Math.max(a,m.ts||0),0);
  if(now()-last<10000)throw new PFError('Help','انتظر قليلاً قبل إرسال رسالة أخرى');
  core.help=core.help.concat([{id:uid('h'),ts:now(),t:text,n:S.me.username,h:0}]).slice(-20);
  await saveData({HelpMsgs:core.help});S.d=core;
  postStat('HelpOpen',core.help.filter(m=>!m.h).length);
}
function bindHelp(){
  $('#helpGo').onclick=()=>busy(async()=>{try{await sendHelp($('#helpTxt').value);toast('تم إرسال رسالتك ✓','ok');render()}catch(e){handleErr(e)}});
}
/* ---------- العجلة ---------- */
const WPAL={def:['#3a3170','#243c6b','#2d5a52','#6b3a52','#5a4a24','#35406b'],fire:['#7a1f12','#a8481a','#6b1d2f','#8c3b12','#5a1620','#a25d12'],ocean:['#0f3b66','#14527a','#0d5a63','#1d3f8f','#0b4a58','#2a5d9f'],forest:['#1f4d2c','#2d6a3a','#18402a','#3d7a43','#1b5a45','#2f5e2a'],gold:['#6b5217','#8a6a1d','#4f3d12','#a2802a','#5d4a18','#7d6222'],pink:['#7a2d5a','#a23b78','#5f2650','#b24f86','#6e2c64','#8f3a70'],crystal:['#2b2f7a','#3c53a6','#4a2e8a','#2f6f9a','#3a3a9a','#2a8aa0']};
const WPAL_N={def:'افتراضي',fire:'نار',ocean:'محيط',forest:'غابة',gold:'ذهبي',pink:'وردي',crystal:'كريستال'};
function wst(w){const x=(w&&w.st)||{};return {pal:WPAL[x.pal]?x.pal:'def',colors:WPAL[x.pal]||WPAL.def,ring:hexOk(x.ring,'#ffc83d'),ptr:hexOk(x.ptr,'#ffc83d'),glow:hexOk(x.glow,'#7c5cff'),bg:hexOk(x.bg,'#0f1117')}}
const wwrapStyle=x=>'--wr:'+x.ring+';--wp:'+x.ptr+';--wg:'+x.glow+'99';
function wheelSvgFull(w,svgAttr,gAttr){const x=wst(w);return '<svg '+(svgAttr||'')+' viewBox="-108 -108 216 216"><circle r="104" fill="'+x.bg+'" stroke="'+x.ring+'" stroke-width="3"/><g '+(gAttr||'')+'>'+wheelSvg(w)+'</g><circle r="14" fill="'+x.bg+'" stroke="'+x.ring+'" stroke-width="2"/></svg>'}
function wheelSvg(w){
  const pal=wst(w).colors;
  const n=w.slots.length,seg=360/n,pt=(r,a)=>{const t=a*Math.PI/180;return [(r*Math.sin(t)).toFixed(2),(-r*Math.cos(t)).toFixed(2)]};
  let s='';
  w.slots.forEach((sl,i)=>{
    const a0=i*seg,a1=(i+1)*seg,p0=pt(100,a0),p1=pt(100,a1),mid=a0+seg/2;
    s+='<path d="M0 0L'+p0.join(' ')+'A100 100 0 0 1 '+p1.join(' ')+'Z" fill="'+(sl.big?'#b8860b':pal[i%pal.length])+'" stroke="#0f1117" stroke-width="1.2"'+(sl.big?' class="bigslot"':'')+'/>';
    let ic='';
    const rw=sl.rw;
    if(rw.k==='item'){const it=itemById(rw.i);ic=it&&safeImg(it.img)?'<image href="'+esc(safeImg(it.img))+'" x="-13" y="-13" width="26" height="26" preserveAspectRatio="xMidYMid meet"/>':'<text text-anchor="middle" y="5" font-size="16">🎁</text>'}
    else if(rw.k==='cur'){const c=curById(rw.c);ic=c&&safeImg(c.img)?'<image href="'+esc(safeImg(c.img))+'" x="-12" y="-14" width="24" height="24"/>':'<text text-anchor="middle" y="4" font-size="16">🪙</text>'}
    else ic='<text text-anchor="middle" y="4" font-size="16">'+(rw.k==='xp'?'⭐':'💎')+'</text>';
    const lab=rw.k==='item'?'':'<text text-anchor="middle" y="18" font-size="8" fill="#fff" font-weight="700">'+fmt(rw.n)+'</text>';
    s+='<g transform="rotate('+mid+') translate(0 -64)">'+ic+lab+'</g>';
  });
  return s;
}

/* ---- عجلة بتخطيط صورة: الجوائز توضع على نقاط حددها المطور فوق صورة ---- */
const layReady=w=>!!(w&&w.lay&&Array.isArray(w.lay.pts)&&w.slots&&w.lay.pts.length>=w.slots.length&&w.slots.length>=2);
function slotIcon(sl){
  const rw=sl.rw||{};let ic,lab='';
  if(rw.k==='item'){const it=itemById(rw.i);ic=it&&safeImg(it.img)?'<img src="'+esc(safeImg(it.img))+'" alt="">':'<i>🎁</i>'}
  else if(rw.k==='cur'){const c=curById(rw.c);ic=c&&safeImg(c.img)?'<img src="'+esc(safeImg(c.img))+'" alt="">':'<i>🪙</i>';lab=fmt(rw.n)}
  else{ic='<i>'+(rw.k==='xp'?'⭐':'💎')+'</i>';lab=fmt(rw.n)}
  return ic+(lab?'<b>'+lab+'</b>':'');
}
const LAY_POLY={hex:'25,6 75,6 100,50 75,94 25,94 0,50',square:'4,4 96,4 96,96 4,96'};
function layHl(shape){
  if(shape==='none')return '';
  if(shape==='round')return '<svg class="wlh" viewBox="0 0 100 100"><circle cx="50" cy="50" r="47"/></svg>';
  return '<svg class="wlh" viewBox="0 0 100 100"><polygon points="'+(LAY_POLY[shape]||LAY_POLY.hex)+'"/></svg>';
}
function wheelLayHtml(w,url,o){
  o=o||{};const L=w.lay;
  const sz=Math.max(5,Math.min(50,+L.size||14)),ar=+L.ar>0?+L.ar:1.5,shape=L.shape||'hex';
  const sar=shape==='hex'?'1/.866':'1/1',hl=hexOk(L.hl,'#ffd84d');
  const pts=L.pts||[],n=o.edit?pts.length:w.slots.length;
  let h='<div class="wlay'+(o.edit?' wl-ed':'')+'" style="aspect-ratio:'+ar+';--hl:'+hl+'">'+(url?'<img class="wlbg" src="'+esc(url)+'" alt="">':'')+'<div class="wlm">';
  for(let i=0;i<n;i++){
    const p=pts[i],sl=w.slots[i];if(!p)continue;
    h+='<div class="wls'+(sl&&sl.big?' big':'')+(o.on===i?' on':'')+'" data-k="'+i+'" style="left:'+p.x+'%;top:'+p.y+'%;width:'+sz+'%;aspect-ratio:'+sar+'">'+layHl(shape)+'<span class="wlc">'+(sl?slotIcon(sl):'')+'</span>'+(o.edit?'<em class="wln">'+(i+1)+'</em>':'')+'</div>';
  }
  return h+'</div></div>';
}
async function layChase(w,last){
  const els=$$('#wlayBox .wls'),n=els.length;if(!n)return;
  S.wlast=S.wlast||{};
  let cur=(S.wlast[w.id]!=null&&S.wlast[w.id]<n)?S.wlast[w.id]:n-1;
  const steps=n*3+((last-cur+n)%n)+(n<6?n*2:0);
  const off=()=>els.forEach(e=>e.classList.remove('on'));
  for(let k=1;k<=steps;k++){
    cur=(cur+1)%n;off();const e=els.find(x=>+x.dataset.k===cur);if(e)e.classList.add('on');
    await sleep(S.fastSpin?1:Math.round(45+Math.pow(k/steps,3)*340));
  }
  S.wlast[w.id]=last;
  await sleep(S.fastSpin?1:500);
}
function fmtCd(ms){
  if(ms<=0)return '00:00:00';
  const s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),x=s%60,p=v=>String(v).padStart(2,'0');
  return (d?d+' يوم ':'')+p(h)+':'+p(m)+':'+p(x);
}
function viewWheel(){
  const ws=visibleWheels();
  if(!ws.length)return '<div class="empty-msg">لا توجد عجلة حالياً</div>';
  const w=ws.find(x=>x.id===S.wheelSel)||ws[0];S.wheelSel=w.id;
  const st=S.d.wheel[w.id]||{n:0};
  let h=ws.length>1?'<div class="chips">'+ws.map(x=>'<button class="chip'+(x.id===w.id?' on':'')+'" data-wsel="'+esc(x.id)+'">'+esc(x.name)+'</button>').join('')+'</div>':'';
  h+='<h2>🎡 '+esc(w.name)+'</h2>'+(w.end?'<div class="cd" data-cd="'+w.end+'">⏳ '+fmtCd(w.end-now())+'</div>':'');
  if(layReady(w))h+='<div class="wlaybox" id="wlayBox">'+(w._limg&&safeImg(w._limg)?wheelLayHtml(w,safeImg(w._limg),{on:(S.wlast||{})[w.id]}):'<div class="muted" style="text-align:center;padding:30px">جارٍ تحميل صورة العجلة…</div>')+'<div class="fxbox" id="fxbox" style="position:relative;height:0"></div></div>';
  else h+='<div class="wheelwrap" style="'+wwrapStyle(wst(w))+'"><div class="wring" id="wring"></div><div class="wptr"></div>'+wheelSvgFull(w,'id="wsvg"','id="wg" style="transform:rotate('+(S.wrot||0)+'deg)"')+'<div class="fxbox" id="fxbox"></div></div>';
  h+='<div class="wbtns">'+w.btns.map((b,i)=>'<button class="wbtn" data-spin="'+i+'"><span class="wbi" data-wbi="'+i+'">🎡</span><b>×'+(b.spins||1)+' لفة</b><span>'+(b.cost.n>0?curIcon(b.cost.c)+' '+fmt(b.cost.n):'🆓 مجاني')+'</span></button>').join('')+'</div>';
  if(w.pity>0&&w.slots.some(s=>s.big))h+='<div class="muted" style="text-align:center;margin-top:8px">الجائزة الكبرى مضمونة خلال '+w.pity+' لفة — بقي لك '+Math.max(0,w.pity-(st.n||0))+'</div>';
  h+='<h3>الجوائز</h3><div class="list">'+w.slots.map(s=>'<div class="mail" style="cursor:default'+(s.big?';border-color:var(--gold)':'')+'"><div class="rwline" style="flex:1">'+rwHtml(s.rw)+'</div>'+(s.big?'<span class="tag" style="color:var(--gold)">الجائزة الكبرى</span>':'')+'</div>').join('')+'</div>';
  return h;
}
function startTimers(){
  clearInterval(S.timer);S.timer=null;
  if(!$('[data-cd]'))return;
  S.timer=setInterval(()=>{
    let expired=false;
    $$('[data-cd]').forEach(el=>{const left=+el.dataset.cd-now();el.textContent='⏳ '+fmtCd(left);if(left<=0)expired=true});
    if(expired){clearInterval(S.timer);S.timer=null;render()}
  },1000);
}
async function hydrateWheel(){
  const w=S.wheels.find(x=>x.id===S.wheelSel);if(!w)return;
  try{await loadWheelImgs(w)}catch(e){return}
  if(layReady(w)){const bx=$('#wlayBox');if(bx){const u=safeImg(w._limg);if(u&&!bx.querySelector('.wlay'))bx.innerHTML=wheelLayHtml(w,u,{on:(S.wlast||{})[w.id]})+'<div class="fxbox" id="fxbox" style="position:relative;height:0"></div>';else if(!u)bx.innerHTML='<div class="muted" style="text-align:center;padding:30px">تعذّر تحميل صورة العجلة</div>'}}
  $$('[data-wbi]').forEach(el=>{const u=safeImg((w._img||[])[+el.dataset.wbi]);if(u)el.innerHTML='<img src="'+esc(u)+'" alt="">'});
}
function confetti(){
  const box=$('#fxbox');if(!box)return;
  const cols=['#ffc83d','#7c5cff','#2fd27a','#ff5d6c','#4fb4ff'];
  for(let i=0;i<60;i++){
    const s=document.createElement('i');
    s.style.cssText='left:'+(Math.random()*100)+'%;background:'+cols[i%cols.length]+';animation-delay:'+(Math.random()*.5)+'s;--dx:'+((Math.random()-.5)*160)+'px';
    box.appendChild(s);
  }
  setTimeout(()=>{box.innerHTML=''},2600);
}
async function uiSpin(bi){
  if(S.spinning)return;
  const w=S.wheels.find(x=>x.id===S.wheelSel);if(!w)return;
  S.spinning=true;
  try{
    const r=await busy(()=>spinWheel(w.id,bi));
    const last=r.idxs[r.idxs.length-1],seg=360/w.slots.length;
    const g=$('#wg'),ring=$('#wring');
    if(!g&&$$('#wlayBox .wls').length){await layChase(w,last)}
    else{
    const target=Math.ceil(((S.wrot||0)+360*6)/360)*360-(last*seg+seg/2);
    S.wrot=target;
    if(ring)ring.classList.add('spinning');
    if(g){g.style.transition='transform 5.2s cubic-bezier(.12,.7,.08,1)';g.style.transform='rotate('+target+'deg)'}
    await sleep(5400);
    if(ring)ring.classList.remove('spinning');
    }
    renderTop();renderTabs();
    const big=r.results.some(x=>x.big);
    confetti();
    modal('<h3>'+(big?'🏆 الجائزة الكبرى!':'🎉 ربحت')+'</h3><div class="list">'+r.results.map(x=>'<div class="mail" style="cursor:default'+(x.big?';border-color:var(--gold)':'')+'"><div class="rwline">'+rwHtml(x.rw)+'</div></div>').join('')+'</div><div class="row" style="margin-top:14px"><button class="btn" data-close>رائع</button></div>',()=>{});
    render();
  }catch(e){handleErr(e)}
  finally{S.spinning=false}
}
/* ---------- الأخبار / اللاعبون ---------- */
function viewNews(){return '<h2>📰 الأخبار</h2><div id="newsBox" class="muted">جارٍ التحميل…</div>'}
async function hydrateNews(){
  const box=$('#newsBox');if(!box)return;
  try{
    await loadNews();
    if(!S.news.length){box.innerHTML='<div class="empty-msg">لا توجد أخبار</div>';return}
    box.className='';
    box.innerHTML='<div class="grid wide">'+S.news.slice().sort((a,b)=>b.ts-a.ts).map(n=>{
      const u=/^https?:\/\//i.test(n.url||'')?n.url:'';
      const img=safeImg(n.img);
      return '<div class="card item">'+(u?'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">':'')+(img?'<img class="newsimg" src="'+esc(img)+'" alt="">':'')+(u?'</a>':'')+
        (n.title?'<div class="nm">'+esc(n.title)+'</div>':'')+'<div class="muted">'+fdate(n.ts)+'</div></div>';
    }).join('')+'</div>';
  }catch(e){box.textContent='';handleErr(e)}
}
const RPAGE=8;
function viewPlayers(){return '<h2>👥 اللاعبون</h2><div id="plBox" class="muted">جارٍ التحميل…</div>'}
async function hydratePlayers(){
  const box=$('#plBox');if(!box)return;
  const ros=S.roster||[];
  if(!ros.length){box.innerHTML='<div class="empty-msg">لم تُنشر قائمة اللاعبين بعد</div>';return}
  const pages=Math.ceil(ros.length/RPAGE);S.rpage=Math.min(S.rpage||0,pages-1);
  const part=ros.slice(S.rpage*RPAGE,(S.rpage+1)*RPAGE);
  try{
    const rows=[];let i=0;
    const worker=async()=>{while(i<part.length){const p=part[i++];try{rows.push([p,await loadPublic(p.id)])}catch(e){rows.push([p,{}])}}};
    await Promise.all([worker(),worker(),worker()]);
    const order=new Map(part.map((p,k)=>[p.id,k]));rows.sort((a,b)=>order.get(a[0].id)-order.get(b[0].id));
    box.className='';
    box.innerHTML='<div class="list">'+rows.map(([p,d])=>'<div class="card" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">'+
      stackHtml({avatar:d.avatar,frame:d.frame,scale:d.scale,fx:(d.fx||{}).t,fxs:(d.fx||{}).s,badge:d.badge,verified:S.verify.ids.includes(p.id)})+
      '<div style="flex:1;min-width:120px"><b>'+esc(p.n)+'</b>'+(S.verify.ids.includes(p.id)?' <span class="tag" style="color:var(--acc2)">موثّق</span>':'')+'</div>'+
      (safeImg(d.banner)?'<div class="vis vis-banner"><img src="'+esc(safeImg(d.banner))+'" alt=""></div>':'<div class="vis vis-banner empty">بدون بنر</div>')+'</div>').join('')+'</div>'+
      (pages>1?'<div class="row" style="margin-top:12px;justify-content:center"><button class="btn sec sm" data-rpage="-1"'+(S.rpage?'':' disabled')+'>السابق</button><span class="muted" style="flex:none;align-self:center">'+(S.rpage+1)+' / '+pages+'</span><button class="btn sec sm" data-rpage="1"'+(S.rpage<pages-1?'':' disabled')+'>التالي</button></div>':'');
  }catch(e){box.textContent='';handleErr(e)}
}
function render(){
  clearInterval(S.timer);S.timer=null;clearInterval(S.aucT);S.aucT=null;
  renderTop();renderTabs();
  const v=$('#view');
  if(S.view==='dev'){renderDev();return}
  if(S.view==='auth'){v.innerHTML=viewAuth();bindAuth();return}
  const tl=tabsList();if(tl.length&&!tl.some(x=>x[0]===S.tab))S.tab=tl[0][0];
  const fn={store:viewStore,vault:viewVault,mail:viewMail,free:viewFree,redeem:viewRedeem,pass:viewPass,auction:viewAuction,wheel:viewWheel,news:viewNews,players:viewPlayers,lb:viewLb,help:viewHelp}[S.tab]||viewStore;
  v.innerHTML=fn();
  if(S.tab==='redeem')bindRedeem();
  if(S.tab==='help')bindHelp();
  if(S.tab==='wheel'){startTimers();hydrateWheel()}
  if(S.tab==='news')hydrateNews();
  if(S.tab==='players')hydratePlayers();
  if(S.tab==='lb')hydrateLb();
  if(S.tab==='auction'){startTimers();hydrateAuction()}
}
function bindAuth(){
  let reg=false;
  const go=$('#go'),sw=$('#sw');
  const submit=()=>busy(async()=>{
    try{
      const u=$('#u').value.trim(),p=$('#p').value;
      if(!u||!p)return toast('اكتب اسم المستخدم وكلمة السر','err');
      if(reg)await doRegister(u,p,$('#p2').value);else await doLogin(u,p);
    }catch(e){handleErr(e)}
  });
  go.onclick=submit;
  $('#p').onkeydown=$('#u').onkeydown=e=>{if(e.key==='Enter')submit()};
  sw.onclick=()=>{reg=!reg;$('#p2w').classList.toggle('hidden',!reg);go.textContent=reg?'إنشاء الحساب':'دخول';sw.textContent=reg?'لدي حساب':'إنشاء حساب جديد';$('#p').autocomplete=reg?'new-password':'current-password'};
}
function bindRedeem(){
  const go=()=>busy(async()=>{
    try{
      const where=await redeemCode($('#code').value);
      if(where==='direct'){toast('تم! أُضيفت المكافأة إلى حسابك ✓ — '+(S.lastRedeem||''),'ok');render();return}
      toast(where==='mail'?'تم! المكافأة وصلت إلى بريدك ✉️':'تم! المكافأة في الجوائز المجانية 🎁','ok');
      S.tab=where==='mail'?'mail':'free';render();
    }catch(e){handleErr(e)}
  });
  $('#redeemGo').onclick=go;$('#code').onkeydown=e=>{if(e.key==='Enter')go()};
}
async function openMail(id){
  const m=allMail().find(x=>x.id===id);if(!m)return;
  const st=S.d.mailState;
  if(!st[id]){try{await setMailState(id,'r')}catch(e){handleErr(e,true)}}
  let img='';
  if(m.hasImg){
    if(S.mailImg[id])img=S.mailImg[id];
    else try{
      const r=await api.c('GetUserReadOnlyData',{Keys:['MailImg_'+id]});
      img=S.mailImg[id]=((r.Data||{})['MailImg_'+id]||{}).Value||'';
    }catch(e){handleErr(e,true)}
  }
  const claimed=S.d.mailState[id]==='c',rw=mailRw(m);
  let body='<h3>'+esc(m.title||'رسالة')+'</h3><div class="muted">'+esc(m.from||'المطور')+' · '+fdate(m.ts)+'</div>';
  if(m.body)body+='<p style="white-space:pre-wrap">'+esc(m.body)+'</p>';
  if(safeImg(img))body+='<div style="text-align:center;margin:10px 0"><img src="'+esc(safeImg(img))+'" style="max-width:100%;max-height:320px;border-radius:10px" alt=""></div>';
  if(rw){
    if(rw.k==='item'){const it=itemById(rw.i);body+='<div class="card item" style="margin:10px 0">'+(it?visual(it.type,it.img,it.scale,it.fx,it.fxs):'')+(m.ed?'<span class="edb big">إصدار #'+esc(m.ed)+'</span>':'')+'<div class="nm">'+esc(it?it.name:(m.itemName||'عنصر'))+'</div><span class="tag">'+esc(TYPES[rw.t]||'')+'</span></div>'}
    else body+='<div class="card" style="text-align:center;margin:10px 0"><div class="price rwline" style="font-size:22px;justify-content:center">'+rwHtml(rw)+'</div></div>';
  }
  body+='<div class="row" style="margin-top:14px">';
  if(rw)body+=claimed?'<button class="btn sec" disabled>تم الاستلام ✓</button>':(ownedRw(rw)&&!m.ed)?'<button class="btn sec" disabled>تم الحصول عليها</button>':'<button class="btn ok" id="mc">الحصول</button>';
  else if(!claimed)body+='<button class="btn ok" id="mr">استلام ✓</button>';
  body+='<button class="btn sec" id="md">حذف</button><button class="btn sec" data-close>إغلاق</button></div>';
  modal(body,(ov,close)=>{
    const c=$('#mc',ov);if(c)c.onclick=()=>busy(async()=>{try{await claimMail(m);close();render()}catch(e){handleErr(e)}});
    const rr=$('#mr',ov);if(rr)rr.onclick=()=>busy(async()=>{try{await setMailState(id,'c');toast('تم الاستلام ✓','ok');close();render()}catch(e){handleErr(e)}});
    $('#md',ov).onclick=()=>busy(async()=>{try{
      if(rw&&S.d.mailState[id]!=='c'&&!await confirmBox('لم تستلم المرفق بعد، هل تريد حذف الرسالة؟'))return;
      await setMailState(id,'d');close();render();
    }catch(e){handleErr(e)}});
  });
  render();
}

/* ===================== لوحة المطور ===================== */
function openDevLogin(){
  let fails=0,lock=0;
  modal('<h3>🔒 دخول المطور</h3><label class="f">اسم المستخدم</label><input type="text" id="du" autocomplete="off" autocapitalize="off"><label class="f">كلمة السر</label><input type="password" id="dp" autocomplete="off">'+
    '<div class="row" style="margin-top:14px"><button class="btn" id="dgo">دخول</button><button class="btn sec" data-close>إلغاء</button></div>',(ov,close)=>{
    const go=()=>{
      if(now()<lock)return toast('محاولات كثيرة، انتظر قليلاً','err');
      const h=sha256(CFG.TITLE_ID+'|'+$('#du',ov).value.trim().toLowerCase()+'|'+$('#dp',ov).value);
      if(h===CFG.DEV_HASH){S.dev.ok=true;S.view='dev';close();render()}
      else{fails++;if(fails>=5){lock=now()+60000;fails=0}toast('بيانات المطور غير صحيحة','err')}
    };
    $('#dgo',ov).onclick=go;$('#dp',ov).onkeydown=e=>{if(e.key==='Enter')go()};
  });
}
const DEV_TABS=[['store','🛒 المتجر'],['cur','🪙 العملات'],['mail','✉️ البريد'],['codes','🔑 الأكواد'],['wheel','🎡 العجلة'],['pass','🏅 التصريح'],['skins','🧥 الأزياء'],['auction','🔨 المزاد'],['news','📰 الأخبار'],['verify','✔️ التوثيق'],['help','🆘 المساعدة'],['player','👤 لاعب'],['data','📋 البيانات'],['site','⚙️ الموقع'],['admins','🛡️ الأدمن']];
const allowedTabs=()=>DEV_TABS.filter(([k])=>S.dev.admin?(k!=='admins'&&S.dev.admin.p.includes(k)):true);
function hasSecret(){try{return !!(sessionStorage.getItem('cm_secret')||localStorage.getItem('cm_secret'))}catch(e){return false}}
function renderDev(){
  const v=$('#view');
  if(!S.dev.ok){S.view=S.me?'app':'auth';render();return}
  const at=allowedTabs();if(at.length&&!at.some(x=>x[0]===S.dev.tab))S.dev.tab=at[0][0];
  v.innerHTML='<h2>'+(S.dev.admin?'🛡️ لوحة الإدارة':'🛠️ لوحة المطور')+'</h2>'+(S.dev.admin&&S.dev.admin.dl?'<div class="card" id="adc"><b>مهمتك اليومية: تسجيل الحضور</b> <span class="muted">'+((S.d&&S.d.adminLog&&S.d.adminLog.last)?'آخر حضور: '+esc(S.d.adminLog.last)+' · سلسلة '+(S.d.adminLog.streak||0)+' يوم':'')+'</span> <button class="btn ok sm" id="adci">✅ تسجيل حضور اليوم</button></div>':'')+
  '<div class="card"><div class="devbar"><div class="grow"><label class="f" style="margin-top:0">المفتاح السري Secret Key (يُحفظ في متصفحك فقط، لا يوجد داخل الصفحة)</label><input type="password" id="sk" placeholder="'+(hasSecret()?'محفوظ ✓ (اكتب لتغييره)':'الصق المفتاح من PlayFab ← Settings ← Secret Keys')+'" autocomplete="off"></div>'+
  '<label class="muted" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="skr"> تذكّر على هذا الجهاز</label>'+
  '<button class="btn sm" id="sks">حفظ واختبار الاتصال</button><button class="btn sec sm" id="back">رجوع للموقع</button></div></div>'+
  '<div class="sub">'+at.map(([k,l])=>'<button class="tab'+(S.dev.tab===k?' on':'')+'" data-devtab="'+k+'">'+l+'</button>').join('')+'</div><div id="devBody"></div>';
  $('#sks').onclick=()=>busy(async()=>{
    const val=$('#sk').value.trim();
    if(val){
      try{sessionStorage.removeItem('cm_secret');localStorage.removeItem('cm_secret');(($('#skr').checked)?localStorage:sessionStorage).setItem('cm_secret',val)}catch(e){}
    }
    try{await getServer(['StoreIndex']);toast('الاتصال ناجح ✓','ok');$('#sk').value='';$('#sk').placeholder='محفوظ ✓ (اكتب لتغييره)';S.dev.loaded=false;devBody()}
    catch(e){handleErr(e)}
  });
  $('#back').onclick=()=>{S.view=S.me?'app':'auth';render()};
  const ci=$('#adci');if(ci)ci.onclick=()=>busy(async()=>{try{const L=await adminCheckin();toast('تم تسجيل حضورك ✓ — سلسلة '+L.streak+' يوم','ok');renderDev()}catch(e){handleErr(e)}});
  devBody();
}
async function devCat(force){
  if(S.dev.loaded&&!force)return S.dev.cat;
  const c=await fetchCatalog(getServer);
  applyCatalog(c);S.dev.items=c.items;S.dev.cat=c;S.dev.loaded=true;
  return c;
}
async function devLoadItems(){return (await devCat(true)).items}
async function setTitle(key,val){await api.a('SetTitleData',{Key:key,Value:val})}
async function devBody(){
  const b=$('#devBody');if(!b)return;
  const tab=S.dev.tab;
  if(!hasSecret()){b.innerHTML='<div class="empty-msg">أدخل المفتاح السري بالأعلى ثم اضغط «حفظ واختبار الاتصال»</div>';return}
  try{await busy(()=>devCat())}catch(e){b.innerHTML='';handleErr(e);return}
  try{await devLoadDefaults()}catch(e){}
  if(S.dev.tab!==tab||!$('#devBody'))return;
  ({store:devStore,cur:devCur,mail:devMail,codes:devCodes,wheel:devWheel,pass:devPass,skins:devSkins,auction:devAuction,news:devNews,verify:devVerify,help:devHelp,player:devPlayer,data:devData,site:devSite,admins:devAdmins}[tab])(b);
}
const playersDatalist=()=>'<datalist id="pl">'+(S.dev.players||[]).map(p=>'<option value="'+esc(p.username)+'">'+esc(p.id)+'</option>').join('')+'</datalist>';

/* ---- محرر الصورة: قياس + تحريك + تكبير + إزالة خلفية ---- */
function containDraw(g,img,W,H){
  const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,k=Math.min(W/iw,H/ih);
  g.drawImage(img,(W-iw*k)/2,(H-ih*k)/2,iw*k,ih*k);
}
function loadImgUrl(u){
  return new Promise((res,rej)=>{const im=new Image();const to=setTimeout(()=>rej(new Error('انتهت مهلة تحميل الصورة')),8000);im.onload=()=>{clearTimeout(to);res(im)};im.onerror=()=>{clearTimeout(to);rej(new Error('تعذّر قراءة الصورة'))};im.src=u});
}
function mountItemForm(root,opt){
  opt=opt||{};
  const types=opt.lockType?[opt.lockType]:ITEM_TYPES;
  root.innerHTML=
   '<div class="row"><div><label class="f">الصورة</label><input type="file" class="ff" accept="image/png,image/jpeg,image/gif"></div>'+
   '<div><label class="f">النوع</label><select class="ft">'+types.map(t=>'<option value="'+t+'">'+TYPES[t]+'</option>').join('')+'</select></div></div>'+
   '<div class="row"><div><label class="f">اسم العنصر</label><input type="text" class="fn" maxlength="40"></div>'+
   '<div><label class="f">السعر (0 = مجاني)</label><input type="number" class="fp" min="0" step="1" value="0"></div>'+
   '<div><label class="f">عملة السعر</label><select class="fc"><option value="gems">الجواهر</option>'+S.cur.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join('')+'</select></div></div>'+
   '<div class="row"><div><label class="f">عرض القياس النهائي (px)</label><input type="number" class="fw" min="16" max="1024" step="1"></div>'+
   '<div><label class="f">ارتفاع القياس النهائي (px)</label><input type="number" class="fh" min="16" max="1024" step="1"></div>'+
   '<div class="fsw"><label class="f">مقياس الإطار Scale في اللعبة</label><input type="number" class="fs" min="0.5" max="3" step="0.05" value="1"></div></div>'+
   '<div class="row fxrow"><div><label class="f">مؤثر حركة الإطار</label><select class="fx">'+Object.keys(FX).map(k=>'<option value="'+k+'">'+FX[k]+'</option>').join('')+'</select></div>'+
   '<div><label class="f">سرعة المؤثر</label><input type="number" class="fxs" min="0.2" max="5" step="0.1" value="1"></div></div>'+
   '<div class="card" style="margin-top:12px;background:var(--panel2)"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="fbg"> إزالة الخلفية</label>'+
   '<div class="fbgo hidden"><label class="f">قوة الإزالة <span class="ftv">25</span></label><input type="range" class="ftol" min="3" max="80" value="25" style="width:100%">'+
   '<label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" class="fcc"> حذف منتصف الإطار أيضاً</label></div></div>'+
   '<div class="row" style="align-items:end"><div><label class="f">تكبير/تصغير <span class="zv">100</span>%</label><input type="range" class="fz" min="10" max="400" value="100" style="width:100%"></div>'+
   '<div style="flex:none"><button type="button" class="btn sec sm fit">ملاءمة</button> <button type="button" class="btn sec sm fill">تعبئة</button> <button type="button" class="btn sec sm cen">توسيط</button></div></div>'+
   '<div class="refinfo muted" style="margin-top:10px"></div>'+
   '<label class="muted refl hidden" style="display:flex;gap:6px;align-items:center;margin-top:6px"><input type="checkbox" class="fref" checked> إظهار صورة الأصلي كمرجع شفاف</label>'+
   '<div class="muted" style="margin:6px 0">اسحب الصورة داخل المعاينة لتحريكها — الإطار المنقّط هو القياس النهائي المرفوع.</div>'+
   '<div class="checker"><canvas class="fprev" style="touch-action:none;cursor:grab;outline:1px dashed var(--acc2);max-width:100%;max-height:340px"></canvas></div>'+
   '<button type="button" class="btn fok" style="margin-top:14px;width:100%">'+esc(opt.okLabel||'رفع إلى المتجر')+'</button>';
  const q=s=>root.querySelector(s);
  const E={img:null,src:null,ref:null,W:256,H:256,sc:1,ox:0,oy:0,touched:false};
  const cv=q('.fprev');
  const paint=g=>{
    if(!E.src)return;
    const iw=E.src.width,ih=E.src.height,k=Math.min(E.W/iw,E.H/ih)*E.sc,w=iw*k,h=ih*k;
    g.drawImage(E.src,E.W/2+E.ox-w/2,E.H/2+E.oy-h/2,w,h);
  };
  const draw=()=>{
    cv.width=E.W;cv.height=E.H;const g=cv.getContext('2d');g.clearRect(0,0,E.W,E.H);
    if(E.ref&&q('.fref').checked){g.globalAlpha=.4;containDraw(g,E.ref,E.W,E.H);g.globalAlpha=1}
    paint(g);
  };
  const rebuild=()=>{
    if(!E.img)return draw();
    const c=fitCanvas(E.img,1024);
    if(q('.fbg').checked){
      const g=c.getContext('2d'),id=g.getImageData(0,0,c.width,c.height);
      removeBackground(id.data,c.width,c.height,+q('.ftol').value,q('.fcc').checked);g.putImageData(id,0,0);
    }
    E.src=c;draw();
  };
  const setSize=(w,h,touched)=>{E.W=Math.max(16,Math.min(1024,Math.round(w)));E.H=Math.max(16,Math.min(1024,Math.round(h)));q('.fw').value=E.W;q('.fh').value=E.H;if(touched)E.touched=true;draw()};
  const showRef=async t=>{
    const d=(S.dev.defs||{})[t],info=q('.refinfo');
    if(!d){E.ref=null;q('.refl').classList.add('hidden');info.innerHTML='لا توجد صورة أصلية لهذا النوع من اللعبة بعد (شغّل اللعبة بالسكريبت الجديد مرة بأي حساب). القياس الافتراضي '+DEF_SIZE[t][0]+'×'+DEF_SIZE[t][1]+'.';draw();return}
    const sz=d.size&&d.size[0]?Math.round(d.size[0])+'×'+Math.round(d.size[1]):'';
    info.innerHTML='<img src="'+esc(d.url)+'" alt="" style="height:44px;vertical-align:middle;margin-inline-end:8px;border-radius:6px;background:#0003"> الأصلي في اللعبة'+(sz?': <b>'+sz+'</b> — القياس مضبوط عليه تلقائياً':'');
    try{const im=await loadImgUrl(d.url);if(q('.ft').value===t){E.ref=im;q('.refl').classList.remove('hidden');draw()}}catch(e){}
  };
  const onType=()=>{
    const t=q('.ft').value;
    q('.fsw').style.display=t==='frame'?'':'none';q('.fxrow').style.display=t==='frame'?'':'none';
    const d=(S.dev.defs||{})[t],sz=d&&d.size&&d.size[0]&&d.size[1]?d.size:DEF_SIZE[t];
    if(!E.touched)setSize(sz[0],sz[1]);
    showRef(t);
  };
  const zoom=v=>{E.sc=Math.max(.1,Math.min(4,v));q('.fz').value=Math.round(E.sc*100);q('.zv').textContent=Math.round(E.sc*100);draw()};
  q('.ft').onchange=onType;
  q('.fw').oninput=()=>setSize(+q('.fw').value||E.W,E.H,true);
  q('.fh').oninput=()=>setSize(E.W,+q('.fh').value||E.H,true);
  q('.fbg').onchange=()=>{q('.fbgo').classList.toggle('hidden',!q('.fbg').checked);rebuild()};
  q('.ftol').oninput=()=>{q('.ftv').textContent=q('.ftol').value;clearTimeout(E.t);E.t=setTimeout(rebuild,120)};
  q('.fcc').onchange=rebuild;
  q('.fref').onchange=draw;
  q('.fz').oninput=()=>zoom(+q('.fz').value/100);
  q('.fit').onclick=()=>{E.ox=E.oy=0;zoom(1)};
  q('.cen').onclick=()=>{E.ox=E.oy=0;draw()};
  q('.fill').onclick=()=>{if(!E.src)return;const iw=E.src.width,ih=E.src.height;E.ox=E.oy=0;zoom(Math.max(E.W/iw,E.H/ih)/Math.min(E.W/iw,E.H/ih))};
  let drag=null;
  cv.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,ox:E.ox,oy:E.oy};try{cv.setPointerCapture(e.pointerId)}catch(x){}cv.style.cursor='grabbing'};
  cv.onpointermove=e=>{if(!drag)return;const k=E.W/Math.max(1,cv.getBoundingClientRect().width);E.ox=drag.ox+(e.clientX-drag.x)*k;E.oy=drag.oy+(e.clientY-drag.y)*k;draw()};
  cv.onpointerup=cv.onpointercancel=()=>{drag=null;cv.style.cursor='grab'};
  q('.ff').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    try{E.img=await loadImgFile(f);if(!q('.fn').value)q('.fn').value=f.name.replace(/\.[^.]+$/,'').slice(0,40);E.ox=E.oy=0;zoom(1);rebuild()}
    catch(x){toast(x.message,'err')}
  };
  q('.fok').onclick=()=>busy(async()=>{try{await opt.onSubmit(api2.getResult())}catch(e){handleErr(e)}});
  const api2={
    getResult(){
      if(!E.src)throw new Error('اختر صورة أولاً');
      const name=q('.fn').value.trim();if(!name)throw new Error('اكتب اسم العنصر');
      const out=document.createElement('canvas');out.width=E.W;out.height=E.H;paint(out.getContext('2d'));
      const type=q('.ft').value;
      return {name,type,price:Math.max(0,parseInt(q('.fp').value,10)||0),cur:q('.fc').value||'gems',
        scale:type==='frame'?Math.max(.5,Math.min(3,parseFloat(q('.fs').value)||1)):1,
        fx:type==='frame'?q('.fx').value:'none',fxs:Math.max(.2,Math.min(5,parseFloat(q('.fxs').value)||1)),
        dataUrl:encodeCanvas(out,CFG.MAX_URL_CHARS)};
    },
    async setRef(type,url,size){
      if(types.includes(type)){q('.ft').value=type;onType()}
      if(size&&size[0]&&size[1])setSize(size[0],size[1],true);
      try{E.ref=await loadImgUrl(url);q('.refl').classList.remove('hidden');draw()}catch(e){toast(e.message,'err')}
    },
    refresh(){onType()},
    reset(){E.img=E.src=E.ref=null;E.ox=E.oy=0;E.touched=false;q('.ff').value='';q('.fn').value='';q('.refl').classList.add('hidden');zoom(1);onType()}
  };
  api2.root=root;
  onType();zoom(1);
  return Object.assign({},api2,{});
}
function uploadItemModal(type,cb){
  modal('<h3>رفع '+TYPES[type]+' جديد</h3><div id="umf"></div>',(ov,close)=>{
    mountItemForm($('#umf',ov),{lockType:type,okLabel:'رفع واستعمال',onSubmit:async r=>{
      const id=await devAddItem(r);await devCat(true);close();toast('تم رفع «'+r.name+'»','ok');cb({id});
    }});
  });
}
/* منتقي مكافأة (جواهر / عملة / خبرة / عنصر) */
function rwPicker(init,o){
  o=o||{};
  const wrap=document.createElement('div');wrap.className='rwp';
  const kinds=[];
  if(o.none)kinds.push(['none','— لا شيء —']);
  kinds.push(['gems','جواهر']);
  if(S.cur.length)kinds.push(['cur','عملة']);
  if(o.xp!==false)kinds.push(['xp','خبرة التصريح']);
  ALL_TYPES.forEach(t=>kinds.push([t,TYPES[t]]));
  wrap.innerHTML='<select class="rk">'+kinds.map(([k,l])=>'<option value="'+k+'">'+l+'</option>').join('')+'</select><span class="rv"></span>';
  const sk=wrap.querySelector('.rk'),rv=wrap.querySelector('.rv');
  const draw=sel=>{
    const k=sk.value;
    if(k==='none')rv.innerHTML='';
    else if(k==='gems'||k==='xp')rv.innerHTML='<input type="number" class="ra" min="1" value="'+((sel&&sel.n)||100)+'">';
    else if(k==='cur'){
      rv.innerHTML='<select class="rc">'+S.cur.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join('')+'</select><input type="number" class="ra" min="1" value="'+((sel&&sel.n)||100)+'">';
      if(sel&&sel.c)rv.querySelector('.rc').value=sel.c;
    }else{
      const its=S.dev.items.filter(i=>i.type===k);
      rv.innerHTML='<span class="rpv"></span><select class="ri">'+its.map(i=>'<option value="'+esc(i.id)+'">'+esc(i.name)+'</option>').join('')+'</select>'+(k==='skin'?'':'<button type="button" class="btn sec sm rn">＋ جديد</button>')+'';
      if(sel&&sel.i)rv.querySelector('.ri').value=sel.i;
      const pv=()=>{const so=rv.querySelector('.ri'),bx=rv.querySelector('.rpv');const it=its.find(i=>i.id===so.value);bx.innerHTML=it?visual(it.type,it.img,it.scale,it.fx,it.fxs):''};
      rv.querySelector('.ri').addEventListener('change',pv);pv();
      if(rv.querySelector('.rn'))rv.querySelector('.rn').onclick=()=>uploadItemModal(k,it=>draw({k:'item',t:k,i:it.id}));
    }
  };
  sk.onchange=()=>draw();
  sk.value=init?(init.k==='item'?init.t:init.k):(o.none?'none':'gems');
  if(![...sk.options].some(x=>x.value===sk.value))sk.value=kinds[0][0];
  draw(init);
  return {el:wrap,get(){
    const k=sk.value;
    if(k==='none')return null;
    if(k==='gems'||k==='xp'){const n=parseInt(rv.querySelector('.ra').value,10);if(!(n>0))throw new Error('أدخل كمية صحيحة');return {k,n}}
    if(k==='cur'){const n=parseInt(rv.querySelector('.ra').value,10),c=rv.querySelector('.rc').value;if(!(n>0))throw new Error('أدخل كمية صحيحة');return {k:'cur',c,n}}
    const sel=rv.querySelector('.ri');if(!sel||!sel.value)throw new Error('لا يوجد '+TYPES[k]+(k==='skin'?' — أضفه من تبويب «الأزياء»':' في المتجر — اضغط «＋ جديد»'));
    return {k:'item',t:k,i:sel.value};
  }};
}

/* ---- المتجر ---- */
const U={form:null,orig:{}};
async function devReadOrig(id){
  const r=await api.s('GetUserData',{PlayFabId:id,Keys:['DefaultAvatarUrl','DefaultFrameUrl','DefaultBannerUrl','DefaultBadgeUrl','DefaultSizes']});
  const g=k=>(r.Data||{})[k]?r.Data[k].Value:'';const sizes=pj(g('DefaultSizes'),{});
  const o={};let any=false;
  for(const ty of ITEM_TYPES){const u=g('Default'+TKEY[ty]+'Url');if(u&&/^data:image\//.test(u)){o[ty]={url:u,size:sizes[ty]};any=true}}
  return any?o:null;
}
async function devLoadDefaults(force){
  if(S.dev.defs&&!force)return S.dev.defs;
  const m=await getServer(['GameDefaults']);
  const g=pj(m.GameDefaults,null),defs={};
  if(g){
    const imgs=await getServer(ITEM_TYPES.map(t=>'GD_'+t));
    ITEM_TYPES.forEach(t=>{if(g[t]&&imgs['GD_'+t])defs[t]={url:imgs['GD_'+t],size:g[t]}});
  }
  return S.dev.defs=defs;
}
async function devSaveDefaults(o){
  const g={},defs={};
  for(const t of ITEM_TYPES){
    if(!o[t])continue;
    let url=o[t].url;
    try{url=encodeCanvas(fitCanvas(await loadImgUrl(url),256),CFG.MAX_URL_CHARS)}catch(e){}
    g[t]=(o[t].size&&o[t].size[0])?o[t].size:DEF_SIZE[t];
    await setTitle('GD_'+t,url);defs[t]={url,size:g[t]};
  }
  await setTitle('GameDefaults',JSON.stringify(g));
  S.dev.defs=defs;return defs;
}
async function devScanDefaults(){
  const profs=await devSegmentProfiles();
  for(const p of profs.slice(0,40)){
    try{const o=await devReadOrig(p.PlayerId);if(o)return o}catch(e){}
  }
  return null;
}
function drawOrig(){
  const box=$('#orbox');if(!box)return;
  const d=S.dev.defs||{};U.orig=d;
  const h=ITEM_TYPES.filter(t=>d[t]).map(t=>'<div class="card item">'+visual(t,d[t].url,1)+'<div class="nm">'+TYPES[t]+' الأصلي</div><div class="muted">'+(d[t].size&&d[t].size[0]?Math.round(d[t].size[0])+'×'+Math.round(d[t].size[1]):'')+'</div><button class="btn sm" data-useref="'+t+'">استعمله كمرجع</button></div>').join('');
  box.innerHTML=h?'<div class="grid">'+h+'</div>':'<div class="muted">'+(S.dev.scanning?'جارٍ البحث عن بيانات اللعبة الأصلية…':'لم أجد بيانات أصلية بعد — شغّل اللعبة بالسكريبت الجديد مرة بأي حساب ثم اضغط «بحث تلقائي».')+'</div>';
}
function devStore(b){
  b.innerHTML='<div class="card"><h3 style="margin-top:0">الأصلية في اللعبة (مرجع القياس)</h3><p class="muted">هذه صور البنر والأفاتار والإطار والشارة الموجودة في اللعبة وقياساتها. تظهر تلقائياً كمرجع شفاف في نموذج الرفع بالأسفل ويُضبط القياس عليها.</p>'+
   '<div id="orbox"></div>'+
   '<div class="row" style="margin-top:10px"><button class="btn sec sm" id="oscan" style="flex:none">🔍 بحث تلقائي</button><input type="text" id="orp" list="pl" placeholder="أو اكتب ايدي/اسم لاعب" style="direction:ltr;text-align:start" autocomplete="off"><button class="btn sec sm" id="orb" style="flex:none">قراءة منه</button></div></div>'+
   '<div class="card" style="margin-top:12px"><h3 style="margin-top:0">رفع عنصر إلى المتجر</h3><div id="itemForm"></div></div>'+
   '<h3>عناصر المتجر</h3><div id="slist" class="muted"></div>'+playersDatalist();
  U.form=mountItemForm($('#itemForm'),{onSubmit:async r=>{
    await devAddItem(r);toast('تم رفع «'+r.name+'» إلى المتجر ✓','ok');U.form.reset();await devRenderStoreList(true);
  }});
  const found=async o=>{await devSaveDefaults(o);drawOrig();U.form.refresh();toast('تم حفظ الأصلية كمرجع ✓','ok')};
  const scan=()=>busy(async()=>{try{
    S.dev.scanning=true;drawOrig();
    const o=await devScanDefaults();S.dev.scanning=false;
    if(o)await found(o);else{drawOrig();toast('لم أجد لاعباً فتح اللعبة بالسكريبت الجديد بعد','err')}
  }catch(e){S.dev.scanning=false;drawOrig();handleErr(e)}});
  $('#oscan').onclick=scan;
  $('#orb').onclick=()=>busy(async()=>{try{
    const t=await devResolve($('#orp').value);const o=await devReadOrig(t.id);
    if(!o)return toast('لا توجد بيانات أصلية لهذا اللاعب — شغّل اللعبة بالسكريبت الجديد بحسابه مرة','err');
    await found(o);
  }catch(e){handleErr(e)}});
  drawOrig();U.form.refresh();
  if(!Object.keys(S.dev.defs||{}).length&&!S.dev.scanned){S.dev.scanned=true;scan()}
  devRenderStoreList(false);
}
async function devAddItem(o){
  const id=uid('i');
  const idx=await devIndexFresh();
  await setTitle('SI_'+id,o.dataUrl);
  const row={id,name:o.name,type:o.type,price:o.price,cur:o.cur||'gems',scale:o.scale,fx:o.fx||'none',fxs:o.fxs||1,hidden:!!o.hidden,ts:now()};
  if(o.until)row.until=o.until;
  if(o.part){row.part=o.part;row.cat=o.cat||'Other'}
  idx.push(row);
  await setTitle('StoreIndex',JSON.stringify(idx));
  return id;
}
async function devIndexFresh(){return pj((await getServer(['StoreIndex'])).StoreIndex,[])}
async function devRenderStoreList(force){
  const box=$('#slist');if(!box)return;
  try{
    const items=force?await devCat(true).then(c=>c.items):S.dev.items;
    if(!items.length){box.innerHTML='<div class="empty-msg">لا توجد عناصر بعد</div>';return}
    box.innerHTML='<div class="grid wide">'+items.map(it=>'<div class="card item">'+visual(it.type,it.img,it.scale,it.fx,it.fxs)+
      '<div class="nm">'+esc(it.name)+'</div><span class="tag">'+TYPES[it.type]+(it.hidden?' · مخفي':'')+(it.arch?' · مؤرشف':'')+(it.until?(it.until>now()?' · ينتهي '+fdate(it.until):' · انتهت المدة'):'')+' · '+esc(curName(it.cur))+'</span>'+
      '<div class="row" style="width:100%"><input type="number" min="0" value="'+it.price+'" data-price="'+esc(it.id)+'" style="min-width:70px"><button class="btn sec sm" data-saveprice="'+esc(it.id)+'">حفظ السعر</button></div>'+
      '<div class="row" style="width:100%"><button class="btn sec sm" data-hide="'+esc(it.id)+'">'+(it.hidden?'إظهار':'إخفاء')+'</button><button class="btn sec sm" data-arch="'+esc(it.id)+'">'+(it.arch?'إرجاع للمتجر':'أرشفة')+'</button><button class="btn bad sm" data-del="'+esc(it.id)+'">حذف</button></div></div>').join('')+'</div>';
  }catch(e){box.innerHTML='';handleErr(e)}
}
async function devUpdateItem(id,fn){
  const idx=await devIndexFresh();const it=idx.find(x=>x.id===id);if(!it)throw new Error('العنصر غير موجود');
  fn(it,idx);await setTitle('StoreIndex',JSON.stringify(idx));
}
async function devDeleteItem(id){
  const idx=(await devIndexFresh()).filter(x=>x.id!==id);
  await setTitle('StoreIndex',JSON.stringify(idx));
  await setTitle('SI_'+id,null);
}
/* ---- العملات ---- */
async function devAddCur(name,dataUrl){
  const id=uid('c');
  const list=pj((await getServer(['Currencies'])).Currencies,[]);
  await setTitle('CI_'+id,dataUrl);
  list.push({id,name});
  await setTitle('Currencies',JSON.stringify(list));
  return id;
}
async function devDelCur(id){
  const list=pj((await getServer(['Currencies'])).Currencies,[]).filter(x=>x.id!==id);
  await setTitle('Currencies',JSON.stringify(list));await setTitle('CI_'+id,null);
}
function devCur(b){
  b.innerHTML='<div class="card"><h3 style="margin-top:0">إضافة عملة جديدة</h3><p class="muted">العملة الأساسية «الجواهر» موجودة دائماً. بعد إضافة عملة تظهر كخيار في المتجر والأكواد والبريد والعجلة والتصريح.</p>'+
   '<div class="row"><div><label class="f">اسم العملة</label><input type="text" id="cn" maxlength="24"></div><div><label class="f">صورة العملة</label><input type="file" id="cf" accept="image/png,image/jpeg,image/gif"></div></div>'+
   '<div class="row" style="align-items:center"><label style="display:flex;gap:6px;align-items:center;flex:none"><input type="checkbox" id="cfrm"> إزالة الخلفية تلقائياً</label><div style="max-width:200px"><label class="f">قوة الإزالة <span id="cftv">25</span></label><input type="range" id="cft" min="5" max="80" value="25"></div><div id="cfprev" style="width:72px;height:72px;border:1px dashed var(--line);border-radius:8px;background:repeating-conic-gradient(#2a2d38 0 25%,#1c1e27 0 50%) 0 0/14px 14px;display:flex;align-items:center;justify-content:center;flex:none"></div></div>'+
   '<button class="btn" id="cadd" style="margin-top:14px;width:100%">إضافة العملة</button></div><h3>العملات الحالية</h3><div id="clist"></div>';
  const draw=()=>{
    $('#clist').innerHTML=S.cur.length?'<div class="grid">'+S.cur.map(c=>'<div class="card item"><div style="font-size:40px">'+curIcon(c.id)+'</div><div class="nm">'+esc(c.name)+'</div><button class="btn bad sm" data-curdel="'+esc(c.id)+'">حذف</button></div>').join('')+'</div>':'<div class="muted">لا توجد عملات إضافية</div>';
  };
  draw();
  const curImg=f=>aucImgFile(f,128,$('#cfrm').checked,+$('#cft').value);
  const curPrev=async()=>{
    $('#cftv').textContent=$('#cft').value;const f=$('#cf').files[0],box=$('#cfprev');if(!box)return;
    if(!f){box.innerHTML='';return}
    try{const u=await curImg(f);box.innerHTML='<img src="'+esc(u)+'" style="max-width:100%;max-height:100%">'}catch(e){box.innerHTML=''}
  };
  ['#cf','#cfrm','#cft'].forEach(sel=>$(sel).addEventListener('change',curPrev));$('#cft').addEventListener('input',curPrev);
  $('#cadd').onclick=()=>busy(async()=>{try{
    const name=$('#cn').value.trim(),f=$('#cf').files[0];
    if(!name)throw new Error('اكتب اسم العملة');if(!f)throw new Error('اختر صورة العملة');
    const url=await curImg(f);
    await devAddCur(name,url);await devCat(true);toast('تمت إضافة العملة ✓','ok');devCur(b);
  }catch(e){handleErr(e)}});
}
/* ---- البريد ---- */
async function devResolve(t){
  t=String(t||'').trim();if(!t)throw new Error('اكتب ايدي اللاعب أو اسمه');
  const body=/^[0-9A-Fa-f]{12,16}$/.test(t)?{PlayFabId:t.toUpperCase()}:{Username:t};
  let r;
  try{r=await api.a('GetUserAccountInfo',body)}
  catch(e){if(e.pf==='AccountNotFound')throw new Error('لا يوجد لاعب بهذا الايدي/الاسم');throw e}
  const u=r.UserInfo||{};
  return {id:u.PlayFabId,username:u.Username||((u.TitleInfo||{}).DisplayName)||''};
}
async function devFindItem(name,type){
  if(!String(name).trim())throw new Error('اكتب اسم العنصر');
  await devCat(true);
  const it=itemByName(name,type);
  if(!it)throw new Error('لا يوجد '+TYPES[type]+' بهذا الاسم في المتجر');
  return it;
}
async function devSendMail(pid,m,imgUrl){
  const r=await api.s('GetUserReadOnlyData',{PlayFabId:pid,Keys:['Mailbox']});
  let box=pj(((r.Data||{}).Mailbox||{}).Value,[]);
  box.push(m);box=box.slice(-80);
  const data={Mailbox:JSON.stringify(box)};
  if(imgUrl)data['MailImg_'+m.id]=imgUrl;
  await api.s('UpdateUserReadOnlyData',{PlayFabId:pid,Data:data,Permission:'Private'});
}
function devMail(b){
  b.innerHTML='<div class="card"><h3 style="margin-top:0">إرسال بريد للاعب</h3>'+
  '<label class="f">الايدي (PlayFab ID) أو اسم المستخدم — أو اختر من القائمة</label><input type="text" id="mt" list="pl" style="direction:ltr;text-align:start" autocomplete="off" value="'+esc(S.dev.mailTarget||'')+'">'+
  '<div class="row"><div><label class="f">نوع الرسالة</label><select id="mk"><option value="text">رسالة</option><option value="image">صورة</option><option value="reward">مكافأة (جواهر / عملة / خبرة / بنر / أفاتار / إطار / شارة)</option></select></div>'+
  '<div><label class="f">العنوان (اختياري)</label><input type="text" id="mti" maxlength="60"></div></div>'+
  '<div id="mx"></div><label class="f">نص الرسالة (اختياري)</label><textarea id="mb" maxlength="500"></textarea>'+
  '<button class="btn" id="msend" style="margin-top:14px;width:100%">إرسال</button></div>'+playersDatalist();
  const kind=$('#mk');const rp=rwPicker(null,{});
  const drawX=()=>{
    const k=kind.value,x=$('#mx');x.innerHTML='';
    if(k==='image')x.innerHTML='<label class="f">الصورة</label><input type="file" id="mf" accept="image/png,image/jpeg,image/gif">';
    if(k==='reward'){x.innerHTML='<label class="f">المكافأة (اختر الاسم من القائمة)</label>';x.appendChild(rp.el)}
  };
  kind.onchange=drawX;drawX();
  $('#msend').onclick=()=>busy(async()=>{
    try{
      const tgt=await devResolve($('#mt').value);S.dev.mailTarget=$('#mt').value;
      const k=kind.value;
      const m={id:uid('m'),ts:now(),from:'المطور',title:$('#mti').value.trim(),body:$('#mb').value.trim()};
      let imgUrl=null;
      if(k==='text'){m.kind='text';if(!m.body&&!m.title)throw new Error('اكتب نصاً أو عنواناً')}
      else if(k==='image'){
        const f=$('#mf').files[0];if(!f)throw new Error('اختر صورة');
        m.kind='image';m.hasImg=true;imgUrl=encodeCanvas(fitCanvas(await loadImgFile(f),CFG.MAIL_IMG_SIDE),CFG.MAX_URL_CHARS);
        if(!m.title)m.title='صورة من المطور';
      }else{
        const rw=rp.get();Object.assign(m,rwToMail(rw));if(!m.title)m.title='هدية: '+rwText(rw);
      }
      await devSendMail(tgt.id,m,imgUrl);
      toast('تم الإرسال إلى '+(tgt.username||tgt.id)+' ✓','ok');
      $('#mti').value='';$('#mb').value='';
    }catch(e){handleErr(e)}
  });
}
/* ---- الأكواد ---- */
function loadBatches(){try{return JSON.parse(localStorage.getItem('cm_batches')||'[]')}catch(e){return []}}
function genCode(){
  const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',a=new Uint8Array(12);
  (self.crypto||window.crypto).getRandomValues(a);
  let s='';for(let i=0;i<12;i++){s+=A[a[i]%A.length];if(i%4===3&&i<11)s+='-'}return s;
}
function devCodes(b){
  b.innerHTML='<div class="card"><h3 style="margin-top:0">توليد أكواد المكافآت</h3>'+
  '<label class="f">المكافأة</label><div id="crw"></div>'+
  '<div class="row"><div><label class="f">الكمية (عدد الأكواد المراد توليدها)</label><input type="number" id="cq" min="1" max="200" value="1"></div>'+
  '<div><label class="f">مدة الصلاحية</label><div class="row" style="flex-wrap:nowrap"><input type="number" id="cd" min="1" value="7"><select id="cu"><option value="60000">دقيقة</option><option value="3600000">ساعة</option><option value="86400000" selected>يوم</option></select></div></div></div>'+
  '<label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="cnone"> بدون انتهاء صلاحية</label>'+
  '<div class="row"><div><label class="f">وجهة المكافأة عند الاسترداد</label><select id="cdest"><option value="direct">بدون — تُضاف مباشرة للحساب</option><option value="free" selected>الجوائز المجانية</option><option value="mail">البريد</option></select></div>'+
  '<div><label class="f">لمن الأكواد؟</label><select id="crt"><option value="any">لا أحد — أي لاعب يستردها (للبيع للمتاجر)</option><option value="one">لاعب محدد فقط</option></select><input type="text" id="ct" list="pl" class="hidden" placeholder="ايدي أو اسم اللاعب" style="direction:ltr;text-align:start;margin-top:6px" autocomplete="off"></div></div>'+
  '<button class="btn" id="cgen" style="margin-top:14px;width:100%">توليد الأكواد</button></div>'+
  '<div id="cout"></div><h3>الدفعات السابقة (محفوظة في هذا المتصفح فقط)</h3><div id="cbat"></div>'+playersDatalist();
  const rp=rwPicker(null,{});$('#crw').appendChild(rp.el);
  $('#cnone').onchange=()=>{$('#cd').disabled=$('#cu').disabled=$('#cnone').checked};
  $('#crt').onchange=()=>$('#ct').classList.toggle('hidden',$('#crt').value!=='one');
  $('#cgen').onclick=()=>busy(async()=>{
    try{
      const q=Math.max(1,Math.min(200,parseInt($('#cq').value,10)||1));
      const r=rp.get();
      let e=null;if(!$('#cnone').checked){const d=parseFloat($('#cd').value);if(!(d>0))throw new Error('مدة الصلاحية غير صحيحة');e=Math.round(now()+d*(+$('#cu').value))}
      let t=null;if($('#crt').value==='one'){if(!$('#ct').value.trim())throw new Error('اكتب ايدي اللاعب أو اسمه');t=(await devResolve($('#ct').value)).id}
      const batch=uid('b');
      const plain=[];const used=new Set();
      while(plain.length<q){const c=genCode();if(!used.has(c)){used.add(c);plain.push(c)}}
      const list=pj((await getServer(['Codes'])).Codes,[]);
      const created=now();
      plain.forEach(c=>list.push({h:codeHash(c),r,d:$('#cdest').value,t,e,c:created,b:batch}));
      await setTitle('Codes',JSON.stringify(list));
      const label=rwText(r)+' · '+(e?'تنتهي '+fdate(e):'بدون انتهاء')+' · '+({direct:'مباشرة',mail:'بريد',free:'جوائز مجانية'}[$('#cdest').value]);
      try{const bs=loadBatches();bs.unshift({id:batch,ts:created,label,codes:plain});localStorage.setItem('cm_batches',JSON.stringify(bs.slice(0,30)))}catch(x){}
      $('#cout').innerHTML='<div class="card" style="margin-top:12px"><b>تم توليد '+plain.length+' كود ✓</b> <span class="muted">— انسخها الآن، لا تُحفظ في PlayFab إلا مشفّرة</span>'+
        '<textarea id="cres" readonly style="direction:ltr;font-family:monospace;margin-top:8px;min-height:'+Math.min(260,40+plain.length*22)+'px">'+esc(plain.join('\n'))+'</textarea>'+
        '<div class="row" style="margin-top:8px"><button class="btn sm" id="ccp">نسخ</button><button class="btn sec sm" id="cdl2">تنزيل .txt</button><button class="btn sec sm" id="ccsv">تنزيل CSV</button></div></div>';
      $('#ccp').onclick=()=>copyText(plain.join('\n'));
      $('#ccsv').onclick=()=>{const csv='\ufeffcode,reward,expires,destination\n'+plain.map(c=>[c,rwText(r),e?new Date(e).toISOString():'never',$('#cdest').value].map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='codes.csv';a.click()};
      $('#cdl2').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([plain.join('\n')],{type:'text/plain'}));a.download='codes.txt';a.click()};
      toast('تم توليد الأكواد','ok');drawBatches();
    }catch(e){handleErr(e)}
  });
  drawBatches();
}
function drawBatches(){
  const bs=loadBatches(),box=$('#cbat');if(!box)return;
  if(!bs.length){box.innerHTML='<div class="muted">لا توجد دفعات</div>';return}
  box.innerHTML='<div class="list">'+bs.map(b=>'<div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>'+b.codes.length+' كود</b><span class="muted" style="flex:1">'+esc(b.label)+' · '+fdate(b.ts)+'</span><button class="btn sec sm" data-bcopy="'+esc(b.id)+'">نسخ</button><button class="btn bad sm" data-bdel="'+esc(b.id)+'">حذف من PlayFab</button></div></div>').join('')+'</div>';
}
async function devDeleteBatch(id){
  const rd=await api.s('GetTitleData',{Keys:['Codes']});
  const list=pj((rd.Data||{}).Codes,[]).filter(x=>x.b!==id);
  await setTitle('Codes',JSON.stringify(list));
  const bs=loadBatches().filter(b=>b.id!==id);
  try{localStorage.setItem('cm_batches',JSON.stringify(bs))}catch(e){}
}
/* ---- العجلة ---- */
const UNITS=[['60000','دقيقة'],['3600000','ساعة'],['86400000','يوم']];
async function devWheelsFresh(){return pj((await getServer(['Wheels'])).Wheels,[])}
const wjson=l=>JSON.stringify(l,(k,v)=>(k==='_img'||k==='_limg')?undefined:v);
async function devSaveWheel(w,imgs,limg){
  const list=await devWheelsFresh();
  const i=list.findIndex(x=>x.id===w.id);if(i>=0)list[i]=w;else list.push(w);
  for(let k=0;k<2;k++)if(imgs&&imgs[k])await setTitle('WB_'+w.id+'_'+k,imgs[k]);
  if(limg)await setTitle('WL_'+w.id,limg);else if(limg===false)await setTitle('WL_'+w.id,null);
  await setTitle('Wheels',wjson(list));
}
function wheelPreviewHtml(slots,st){
  const w={slots,st};
  return '<div class="wheelwrap" style="width:min(300px,84vw);'+wwrapStyle(wst(w))+'"><div class="wring"></div><div class="wptr"></div>'+wheelSvgFull(w)+'</div>';
}
function wheelForm(root,w,limited){
  const isNew=!w;
  w=w||{id:uid('w'),name:'',slots:[],btns:[{cost:{c:'gems',n:0},spins:1},{cost:{c:'gems',n:0},spins:10}],pity:0,end:null,hidden:false};
  const curOpts=sel=>'<option value="gems">الجواهر</option>'+S.cur.map(c=>'<option value="'+esc(c.id)+'"'+(sel===c.id?' selected':'')+'>'+esc(c.name)+'</option>').join('');
  let h='';
  if(!limited){
    h+='<div class="row"><div><label class="f">اسم العجلة</label><input type="text" class="wn" maxlength="30" value="'+esc(w.name)+'"></div>'+
      '<div><label class="f">الجائزة الكبرى مضمونة كل كم لفة (0 = بدون)</label><input type="number" class="wp" min="0" value="'+(w.pity||0)+'"></div></div>'+
      '<div class="row"><div><label class="f">مدة العجلة (تُحذف تلقائياً وتنتقل للأرشيف)</label><div class="row" style="flex-wrap:nowrap"><input type="number" class="wd" min="1" value="7"><select class="wu">'+UNITS.map(([v,l])=>'<option value="'+v+'"'+(v==='86400000'?' selected':'')+'>'+l+'</option>').join('')+'</select></div></div>'+
      '<div style="flex:none;align-self:end"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="wnone"'+(isNew?'':(w.end?'':' checked'))+'> بدون مدة</label></div>'+
      '<div style="flex:none;align-self:end"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="whid"'+(w.hidden?' checked':'')+'> مخفية عن المستخدمين</label></div></div>'+
      '<div class="card" style="background:var(--panel2);text-align:center;margin-top:12px"><b>معاينة العجلة (كما ستظهر للاعبين)</b><div class="wprev"></div></div>'+
      '<h3>خانات العجلة (3 على الأقل) — اختر الجائزة الكبرى بالدائرة</h3><div class="wslots"></div><button type="button" class="btn sec sm wadd">＋ خانة</button>';
  }else{
    h+='<div class="card" style="background:var(--panel2);text-align:center"><b>معاينة العجلة</b><div class="wprev"></div></div>';
  }
  {const x=wst(w);
  h+='<div class="card" style="background:var(--panel2);margin-top:12px"><b>شكل العجلة</b><div class="row"><div><label class="f">لوحة الألوان</label><select class="wst-pal">'+Object.keys(WPAL).map(k=>'<option value="'+k+'"'+(x.pal===k?' selected':'')+'>'+WPAL_N[k]+'</option>').join('')+'</select></div>'+
    '<div style="flex:none"><label class="f">لون الإطار</label><input type="color" class="wst-ring" value="'+x.ring+'"></div><div style="flex:none"><label class="f">لون المؤشر</label><input type="color" class="wst-ptr" value="'+x.ptr+'"></div><div style="flex:none"><label class="f">لون التوهج</label><input type="color" class="wst-glow" value="'+x.glow+'"></div><div style="flex:none"><label class="f">لون القرص</label><input type="color" class="wst-bg" value="'+x.bg+'"></div></div></div>';}
  h+='<div class="card wlcard" style="background:var(--panel2);margin-top:12px"><b>🖼️ شكل العجلة بصورة (اختياري)</b><div class="muted" style="margin:4px 0 8px">ارفع صورة (PNG شفاف أحسن)، ثم اضغط عليها لتحديد مكان كل جائزة حسب ترتيبها في القائمة (1 ثم 2 ثم 3…). اسحب أي نقطة لتحريكها، وضغطتان سريعتان على نقطة تحذفها. عند اللف يمر الضوء على الخانات بنفس ترتيب النقاط ثم يقف على الجائزة الرابحة. إذا لم ترفع صورة تبقى العجلة الدائرية العادية.</div>'+
    '<div class="row"><div><label class="f">الصورة</label><input type="file" class="wl-f" accept="image/png,image/jpeg,image/webp"></div><div style="flex:none"><label class="f">شكل الخانة</label><select class="wl-shape"><option value="hex">سداسي</option><option value="round">دائري</option><option value="square">مربع</option><option value="none">بلا إطار</option></select></div><div><label class="f">حجم الخانة</label><input type="range" class="wl-size" min="6" max="40" value="14"></div><div style="flex:none"><label class="f">لون التمييز</label><input type="color" class="wl-hl" value="#ffd84d"></div></div>'+
    '<div class="wl-wrap" style="margin-top:8px"></div><div class="row" style="margin-top:8px;align-items:center"><span class="wl-info muted" style="flex:1;min-width:160px"></span><button type="button" class="btn sec sm wl-undo">↩︎ حذف آخر نقطة</button><button type="button" class="btn sec sm wl-reset">مسح النقاط</button><button type="button" class="btn bad sm wl-del">إزالة الصورة</button></div></div>';
  h+='<h3>زرّا اللف</h3><div class="row wbt">'+[0,1].map(i=>{
    const b=w.btns[i]||{cost:{c:'gems',n:10},spins:1};
    return '<div class="card" style="background:var(--panel2)"><b>الزر '+(i+1)+'</b><label class="f">صورة الزر</label><input type="file" class="wf" data-i="'+i+'" accept="image/png,image/jpeg,image/gif">'+
      '<div class="row"><div><label class="f">عملة الدفع</label><select class="wc" data-i="'+i+'">'+curOpts(b.cost.c)+'</select></div><div><label class="f">السعر (0 = مجاني، لا يخصم شيئاً)</label><input type="number" class="wa" data-i="'+i+'" min="0" value="'+b.cost.n+'"></div><div><label class="f">عدد اللفات</label><input type="number" class="ws" data-i="'+i+'" min="1" max="50" value="'+(b.spins||1)+'"></div></div></div>';
  }).join('')+'</div>';
  root.innerHTML=h;
  const q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)];
  const rows=[],bimg=[null,null],bUrls=[];
  const L0=w.lay||null;
  const lay={url:null,isNew:false,loading:!!L0,removed:false,ar:L0?(+L0.ar||1.5):1.5,shape:L0?(L0.shape||'hex'):'hex',size:L0?(+L0.size||14):14,hl:L0?hexOk(L0.hl,'#ffd84d'):'#ffd84d',pts:L0?(L0.pts||[]).map(p=>({x:p.x,y:p.y})):[]};
  const curSt=()=>({pal:q('.wst-pal').value,ring:q('.wst-ring').value,ptr:q('.wst-ptr').value,glow:q('.wst-glow').value,bg:q('.wst-bg').value});
  const prev=()=>{
    const box=q('.wprev');if(!box)return;
    const slots=[];
    if(limited)w.slots.forEach(x=>slots.push(x));
    else rows.forEach(({row,pk})=>{try{slots.push({rw:pk.get(),big:row.querySelector('.sb').checked})}catch(e){}});
    const btns=[0,1].map(i=>{
      const c=q('.wc[data-i="'+i+'"]'),a=q('.wa[data-i="'+i+'"]'),sp=q('.ws[data-i="'+i+'"]');
      const im=safeImg(bimg[i]);
      return '<span class="wbtn" style="cursor:default"><span class="wbi">'+(im?'<img src="'+esc(im)+'" alt="">':'🎡')+'</span><b>×'+(parseInt(sp.value,10)||1)+' لفة</b><span>'+curIcon(c.value)+' '+fmt(parseInt(a.value,10)||0)+'</span></span>';
    }).join('');
    const useLay=lay.url&&slots.length>=2&&lay.pts.length>=slots.length;
    box.innerHTML=(useLay?'<div class="wlaybox" style="width:min(360px,90vw)">'+wheelLayHtml({slots,lay},lay.url,{})+'</div>':slots.length>=2?wheelPreviewHtml(slots,curSt()):'<div class="muted">أضف خانات لتظهر العجلة</div>')+'<div class="wbtns">'+btns+'</div>';
    drawLay();
  };
  root.addEventListener('input',prev);root.addEventListener('change',prev);
  qa('.wf').forEach(f=>f.addEventListener('change',()=>{
    const i=+f.dataset.i;if(bUrls[i])URL.revokeObjectURL(bUrls[i]);
    bUrls[i]=f.files[0]?URL.createObjectURL(f.files[0]):null;bimg[i]=bUrls[i];prev();
  }));
  if(!isNew&&w.id){getServer(['WB_'+w.id+'_0','WB_'+w.id+'_1']).then(r=>{[0,1].forEach(i=>{if(!bimg[i]&&r['WB_'+w.id+'_'+i])bimg[i]=r['WB_'+w.id+'_'+i]});prev()}).catch(()=>{})}
  const curSlots=()=>{if(limited)return w.slots;const a=[];rows.forEach(({row,pk})=>{try{a.push({rw:pk.get(),big:row.querySelector('.sb').checked})}catch(e){a.push({rw:{k:'gems',n:0}})}});return a};
  const layInfo=()=>{
    const n=curSlots().length,m=lay.pts.length,inf=q('.wl-info');if(!inf)return;
    inf.textContent=!lay.url?'':(m<n?'الجوائز: '+n+' · حدّدت '+m+' — اضغط على الصورة لتحديد مكان الجائزة رقم '+(m+1):(m>n?'عندك '+(m-n)+' نقطة زائدة (ستُهمل)':'✓ كل الجوائز لها أماكن ('+n+')'));
  };
  const drawLay=()=>{
    const wrap=q('.wl-wrap');if(!wrap)return;
    lay.shape=q('.wl-shape').value;lay.size=+q('.wl-size').value;lay.hl=q('.wl-hl').value;
    if(!lay.url){wrap.innerHTML='<div class="muted" style="text-align:center;padding:12px">'+(lay.loading?'جارٍ تحميل الصورة…':'لا توجد صورة — ستظهر العجلة الدائرية العادية')+'</div>';layInfo();return}
    wrap.innerHTML=wheelLayHtml({slots:curSlots(),lay},lay.url,{edit:true});layInfo();
  };
  const layPos=e=>{const el=q('.wl-wrap .wlay');if(!el)return null;const r=el.getBoundingClientRect();if(!r.width||!r.height)return null;
    return {x:Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)),y:Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100))}};
  {
    const wrap=q('.wl-wrap');let drag=null,moved=false;
    wrap.addEventListener('pointerdown',e=>{const m=e.target.closest&&e.target.closest('.wls');if(!m)return;drag=+m.dataset.k;moved=false;try{wrap.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault&&e.preventDefault()});
    wrap.addEventListener('pointermove',e=>{if(drag==null)return;const p=layPos(e);if(!p)return;moved=true;lay.pts[drag]={x:+p.x.toFixed(2),y:+p.y.toFixed(2)};
      const el=wrap.querySelector('.wls[data-k="'+drag+'"]');if(el){el.style.left=lay.pts[drag].x+'%';el.style.top=lay.pts[drag].y+'%'}});
    const end=()=>{if(drag!=null){drag=null;prev()}};
    wrap.addEventListener('pointerup',end);wrap.addEventListener('pointercancel',end);
    wrap.addEventListener('click',e=>{
      if(moved){moved=false;return}
      if(e.target.closest&&e.target.closest('.wls'))return;
      if(!lay.url||!e.target.closest||!e.target.closest('.wlay'))return;
      if(lay.pts.length>=curSlots().length){toast('كل الجوائز لها أماكن — احذف نقطة أو أضف خانة جديدة','err');return}
      const p=layPos(e);if(!p)return;lay.pts.push({x:+p.x.toFixed(2),y:+p.y.toFixed(2)});prev();
    });
    wrap.addEventListener('dblclick',e=>{const m=e.target.closest&&e.target.closest('.wls');if(!m)return;lay.pts.splice(+m.dataset.k,1);prev()});
  }
  q('.wl-undo').onclick=()=>{lay.pts.pop();prev()};
  q('.wl-reset').onclick=()=>{lay.pts=[];prev()};
  q('.wl-del').onclick=()=>{lay.url=null;lay.isNew=false;lay.pts=[];lay.removed=true;lay.loading=false;q('.wl-f').value='';prev()};
  q('.wl-f').addEventListener('change',async()=>{
    const f=q('.wl-f').files[0];if(!f)return;
    try{const c=fitCanvas(await loadImgFile(f),1100);lay.url=encodeLayout(c,CFG.MAX_LAY_CHARS);lay.ar=c.width/c.height;lay.isNew=true;lay.removed=false;lay.loading=false;prev()}
    catch(e){toast(e.message,'err')}
  });
  ['.wl-shape','.wl-size','.wl-hl'].forEach(sel=>q(sel).addEventListener('input',prev));
  q('.wl-shape').value=lay.shape;q('.wl-size').value=lay.size;q('.wl-hl').value=lay.hl;
  if(L0&&w.id){getServer(['WL_'+w.id]).then(r=>{lay.loading=false;if(!lay.removed&&!lay.isNew){lay.url=r['WL_'+w.id]||null;if(!lay.url)lay.pts=[]}prev()}).catch(()=>{lay.loading=false;prev()})}
  const addSlot=sl=>{
    const row=document.createElement('div');row.className='wslot card';row.style.margin='6px 0';
    const pk=rwButton(sl&&sl.rw);
    row.innerHTML='<div class="row" style="align-items:center"><span class="pkh" style="flex:3"></span><div style="flex:1;min-width:90px"><label class="f" style="margin:0">الوزن (احتمال)</label><input type="number" class="sw" min="1" value="'+((sl&&sl.w)||10)+'"></div>'+
      '<label style="flex:none;display:flex;gap:6px;align-items:center"><input type="radio" name="big'+w.id+'" class="sb"'+(sl&&sl.big?' checked':'')+'> كبرى</label><button type="button" class="btn bad sm srm" style="flex:none">حذف</button></div>';
    row.querySelector('.pkh').appendChild(pk.el);
    row.querySelector('.srm').onclick=()=>{rows.splice(rows.findIndex(r=>r.row===row),1);row.remove();prev()};
    q('.wslots').appendChild(row);rows.push({row,pk});
  };
  if(!limited){
    (w.slots.length?w.slots:[10,20,50,100,200,500].map(n=>({rw:{k:'gems',n},w:20}))).forEach(addSlot);
    q('.wadd').onclick=()=>{addSlot(null);prev()};
  }
  prev();
  return {
    async get(){
      const out=JSON.parse(JSON.stringify(w,(k,v)=>(k==='_img'||k==='_limg')?undefined:v));
      out.st=curSt();
      if(!limited){
        out.name=q('.wn').value.trim();if(!out.name)throw new Error('اكتب اسم العجلة');
        out.pity=Math.max(0,parseInt(q('.wp').value,10)||0);
        out.hidden=q('.whid').checked;
        out.end=q('.wnone').checked?null:Math.round(now()+(parseFloat(q('.wd').value)||0)*(+q('.wu').value));
        if(!q('.wnone').checked&&!(parseFloat(q('.wd').value)>0))throw new Error('مدة غير صحيحة');
        if(rows.length<3)throw new Error('أضف 3 خانات على الأقل');
        out.slots=rows.map(({row,pk})=>({rw:pk.get(),w:Math.max(1,parseInt(row.querySelector('.sw').value,10)||1),big:row.querySelector('.sb').checked}));
      }
      out.btns=[0,1].map(i=>({cost:{c:q('.wc[data-i="'+i+'"]').value,n:Math.max(0,parseInt(q('.wa[data-i="'+i+'"]').value,10)||0)},spins:Math.max(1,Math.min(50,parseInt(q('.ws[data-i="'+i+'"]').value,10)||1))}));
      const imgs=[null,null];
      for(let i=0;i<2;i++){const f=q('.wf[data-i="'+i+'"]').files[0];if(f)imgs[i]=encodeCanvas(fitCanvas(await loadImgFile(f),128),CFG.MAX_URL_CHARS)}
      let limg;
      if(lay.url){
        const n=out.slots.length;
        if(lay.pts.length<n)throw new Error('حدّد مكان كل جائزة على الصورة ('+lay.pts.length+' من '+n+')');
        out.lay={ar:+lay.ar.toFixed(4),shape:q('.wl-shape').value,size:+q('.wl-size').value,hl:q('.wl-hl').value,pts:lay.pts.slice(0,n).map(p=>({x:+(+p.x).toFixed(2),y:+(+p.y).toFixed(2)}))};
        if(lay.isNew)limg=lay.url;
      }else{
        if(L0&&lay.loading)throw new Error('جارٍ تحميل صورة العجلة، انتظر لحظة ثم احفظ');
        delete out.lay;if(L0)limg=false;
      }
      return {wheel:out,imgs,limg};
    }
  };
}
function devWheel(b){
  b.innerHTML='<div class="card"><h3 style="margin-top:0">إنشاء عجلة حظ</h3><div id="wf"></div><button class="btn" id="wsave" style="margin-top:14px;width:100%">حفظ العجلة</button></div>'+
    '<h3>العجلات الحالية</h3><div id="wl"></div><h3>الأرشيف (العجلات المنتهية)</h3><div id="wa"></div>';
  const wf=wheelForm($('#wf'),null,false);
  $('#wsave').onclick=()=>busy(async()=>{try{
    const r=await wf.get();await devSaveWheel(r.wheel,r.imgs,r.limg);await devCat(true);toast('تم حفظ العجلة ✓','ok');devWheel(b);
  }catch(e){handleErr(e)}});
  const ws=S.wheels,t=now();
  const card=(w,arch)=>'<div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>'+esc(w.name)+'</b>'+
    '<span class="muted" style="flex:1">'+w.slots.length+' خانات'+(w.end?' · '+(arch?'انتهت '+fdate(w.end):'تنتهي '+fdate(w.end)):' · بدون مدة')+(w.hidden?' · مخفية':'')+'</span>'+
    (arch?'<button class="btn sm" data-wedit="'+esc(w.id)+'">تعديل الشكل والأزرار</button><button class="btn ok sm" data-wrestore="'+esc(w.id)+'">إعادة تفعيل</button>':
      '<button class="btn sm" data-wedit="'+esc(w.id)+'">🖼️ تعديل الشكل والأزرار</button><button class="btn sec sm" data-whide="'+esc(w.id)+'">'+(w.hidden?'إظهار':'إخفاء')+'</button><button class="btn sec sm" data-wend="'+esc(w.id)+'">إنهاء الآن</button>')+
    '<button class="btn bad sm" data-wdel="'+esc(w.id)+'">حذف نهائي</button></div></div>';
  const act=ws.filter(w=>!w.end||w.end>t),arc=ws.filter(w=>w.end&&w.end<=t);
  $('#wl').innerHTML=act.length?'<div class="list">'+act.map(w=>card(w,false)).join('')+'</div>':'<div class="muted">لا توجد عجلات نشطة</div>';
  $('#wa').innerHTML=arc.length?'<div class="list">'+arc.map(w=>card(w,true)).join('')+'</div>':'<div class="muted">الأرشيف فارغ</div>';
}
async function devWheelOp(id,fn){
  const list=await devWheelsFresh();const i=list.findIndex(x=>x.id===id);if(i<0)throw new Error('العجلة غير موجودة');
  const r=fn(list[i],list,i);await setTitle('Wheels',wjson(list));
  if(r&&r.then)await r;
}
async function devDeleteWheel(id){
  const list=(await devWheelsFresh()).filter(x=>x.id!==id);
  await setTitle('Wheels',wjson(list));await setTitle('WB_'+id+'_0',null);await setTitle('WB_'+id+'_1',null);await setTitle('WL_'+id,null);
}
function editWheelModal(id){
  const w=S.wheels.find(x=>x.id===id);if(!w)return;
  modal('<h3>تعديل شكل وأزرار «'+esc(w.name)+'»</h3><div id="wem"></div><div class="row" style="margin-top:14px"><button class="btn" id="wes">حفظ</button><button class="btn sec" data-close>إلغاء</button></div>',(ov,close)=>{
    const f=wheelForm($('#wem',ov),w,true);
    $('#wes',ov).onclick=()=>busy(async()=>{try{const r=await f.get();await devSaveWheel(r.wheel,r.imgs,r.limg);await devCat(true);close();toast('تم الحفظ ✓','ok');devBody()}catch(e){handleErr(e)}});
  });
}
function restoreWheelModal(id){
  modal('<h3>إعادة تفعيل العجلة</h3><div class="row"><div><label class="f">المدة الجديدة</label><input type="number" id="rd" min="1" value="7"></div><div><label class="f">الوحدة</label><select id="ru">'+UNITS.map(([v,l])=>'<option value="'+v+'"'+(v==='86400000'?' selected':'')+'>'+l+'</option>').join('')+'</select></div></div><div class="row" style="margin-top:14px"><button class="btn" id="rok">تفعيل</button><button class="btn sec" data-close>إلغاء</button></div>',(ov,close)=>{
    $('#rok',ov).onclick=()=>busy(async()=>{try{
      const d=parseFloat($('#rd',ov).value);if(!(d>0))throw new Error('مدة غير صحيحة');
      await devWheelOp(id,w=>{w.end=Math.round(now()+d*(+$('#ru',ov).value));w.hidden=false});
      await devCat(true);close();toast('تمت إعادة التفعيل ✓','ok');devBody();
    }catch(e){handleErr(e)}});
  });
}
/* ---- التصريح ---- */
function devPass(b){
  const P=S.pass||{name:'تصريح الموسم',levels:25,xpPer:100,prem:{c:'gems',n:100},rows:[]};
  b.innerHTML='<div class="card"><h3 style="margin-top:0">تصريح الموسم</h3>'+
   '<div class="row"><div><label class="f">الاسم</label><input type="text" id="pn" maxlength="30" value="'+esc(P.name)+'"></div>'+
   '<div><label class="f">عدد المستويات (1-50)</label><input type="number" id="pl2" min="1" max="50" value="'+P.levels+'"></div>'+
   '<div><label class="f">خبرة كل مستوى</label><input type="number" id="px" min="1" value="'+P.xpPer+'"></div></div>'+
   '<div class="row"><div><label class="f">سعر فتح المميز (0 = بدون مميز)</label><input type="number" id="pp" min="0" value="'+(P.prem?P.prem.n:0)+'"></div>'+
   '<div><label class="f">عملة المميز</label><select id="pc"><option value="gems">الجواهر</option>'+S.cur.map(c=>'<option value="'+esc(c.id)+'"'+(P.prem&&P.prem.c===c.id?' selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select></div></div>'+
   '<div class="row"><div><label class="f">خلفية واجهة التصريح (اختياري)</label><input type="file" id="pbgf" accept="image/png,image/jpeg"></div><div style="flex:none;align-self:end"><button type="button" class="btn sec sm" id="pbgx">حذف الخلفية</button></div></div>'+
   '<p class="muted">الخبرة تصل اللاعب عبر البريد/الأكواد/العجلة (نوع «خبرة التصريح») أو من اللعبة بالدالة AddPassXp.</p>'+
   '<div class="scroll"><table><thead><tr><th>المستوى</th><th>جائزة مجانية</th><th>جائزة مميزة</th></tr></thead><tbody id="prow"></tbody></table></div>'+
   '<div class="row" style="margin-top:14px"><button class="btn" id="psave">حفظ التصريح</button><button class="btn bad" id="pdel">حذف التصريح</button></div></div>';
  const rows=[];
  const build=()=>{
    const n=Math.max(1,Math.min(50,parseInt($('#pl2').value,10)||1));
    const old=rows.splice(0);const tb=$('#prow');tb.innerHTML='';
    for(let L=1;L<=n;L++){
      const prev=old[L-1],init=(P.rows||[])[L-1]||{};
      const f=rwPicker(prev?prev.f.last:init.f,{none:true}),p=rwPicker(prev?prev.p.last:init.p,{none:true});
      const tr=document.createElement('tr');tr.innerHTML='<td><b>'+L+'</b></td><td class="cf"></td><td class="cp"></td>';
      tr.querySelector('.cf').appendChild(f.el);tr.querySelector('.cp').appendChild(p.el);tb.appendChild(tr);rows.push({f,p});
    }
  };
  build();
  $('#pl2').onchange=build;
  $('#psave').onclick=()=>busy(async()=>{try{
    const name=$('#pn').value.trim();if(!name)throw new Error('اكتب اسم التصريح');
    const pr=parseInt($('#pp').value,10)||0;
    const obj={name,levels:rows.length,xpPer:Math.max(1,parseInt($('#px').value,10)||1),prem:pr>0?{c:$('#pc').value,n:pr}:null,
      rows:rows.map(r=>({f:r.f.get(),p:r.p.get()}))};
    await setTitle('Pass',JSON.stringify(obj));
    const bgf=$('#pbgf').files[0];if(bgf)await setTitle('PassBg',await aucImgFile(bgf,1280,false));
    await devCat(true);toast('تم حفظ التصريح ✓','ok');
  }catch(e){handleErr(e)}});
  $('#pbgx').onclick=()=>busy(async()=>{try{await setTitle('PassBg',null);await devCat(true);toast('حُذفت الخلفية','ok')}catch(e){handleErr(e)}});
  $('#pdel').onclick=async()=>{if(!await confirmBox('حذف التصريح نهائياً؟'))return;busy(async()=>{try{await setTitle('Pass',null);await devCat(true);toast('تم الحذف','ok');devPass(b)}catch(e){handleErr(e)}})};
}

/* ===================== المزاد ===================== */
const visibleAuctions=()=>(S.auctions||[]).filter(a=>!a.hidden);
const hexOk=(c,d)=>/^#[0-9a-fA-F]{6}$/.test(c||'')?c:d;
async function aucImgs(a){
  if(a._img)return a._img;
  const r=await api.c('GetTitleData',{Keys:['AU_'+a.id,'AB_'+a.id,'AG_'+a.id]});
  const d=r.Data||{};
  return a._img={skin:d['AU_'+a.id]||'',bg:d['AB_'+a.id]||'',badge:d['AG_'+a.id]||''};
}
async function aucBoard(a,force){
  S.aucB=S.aucB||{};
  const c=S.aucB[a.id];
  if(c&&!force&&now()-c.ts<12000)return c.rows;
  const r=await api.c('GetLeaderboard',{StatisticName:'Auc_'+a.id,StartPosition:0,MaxResultsCount:Math.min(100,(a.top||100)+20),ProfileConstraints:{ShowDisplayName:true}});
  const list=(r.Leaderboard||[]).filter(e=>e.StatValue>0);
  const rows=[];let i=0;
  const worker=async()=>{while(i<list.length){const k=i++,e=list[k];let d={};try{d=await loadPublic(e.PlayFabId)}catch(x){}rows[k]={e,d}}};
  await Promise.all([worker(),worker(),worker(),worker(),worker(),worker()]);
  S.aucB[a.id]={ts:now(),rows};return rows;
}
async function postAucStat(aid,amount){
  for(let k=0;k<3;k++){
    try{await api.c('UpdatePlayerStatistics',{Statistics:[{StatisticName:'Auc_'+aid,Value:amount}]});return true}
    catch(e){S.statErr=e&&e.message;if(k<2)await sleep(S.fastSpin?1:1200*(k+1))}
  }
  return false;
}
async function placeBid(aid,amount){
  const a=(S.auctions||[]).find(x=>x.id===aid);
  if(!a)throw new PFError('Auc','المزاد غير موجود');
  amount=Math.floor(Number(amount));
  if(!(amount>0))throw new PFError('Auc','اكتب عدد الجواهر');
  const tm=await api.c('GetTime',{});const t=Date.parse(tm.Time);
  if(a.done||a.hidden||t>=a.end)throw new PFError('Auc','انتهى هذا المزاد');
  const core=await freshCore();
  const mine=(core.auc&&core.auc[aid])||0;
  if(amount===mine&&mine>0){ // إعادة تسجيل المبلغ في لوحة المتصدرين بدون خصم
    const ok0=await postAucStat(aid,amount);
    if(!ok0)throw new PFError('Auc','مزايدتك ('+fmt(amount)+') محفوظة وجواهرك محجوزة، لكن لوحة المتصدرين رفضت التحديث ('+(S.statErr||'خطأ')+'). ستُحتسب عند انتهاء المزاد.');
    S.aucB&&delete S.aucB[aid];
    return {amount,paid:0,synced:true};
  }
  const lo=Math.max(a.min||1,mine+Math.max(1,a.inc||1));
  if(amount<lo)throw new PFError('Auc',mine?'يجب أن تتجاوز مزايدتك السابقة: '+fmt(lo)+' على الأقل':'أقل مزايدة هي '+fmt(a.min||1)+' 💎');
  const pay=amount-mine;
  if(core.gems<pay)throw new PFError('Auc','رصيدك غير كافٍ — تحتاج '+fmt(pay)+' 💎 إضافية');
  core.gems-=pay;core.auc=Object.assign({},core.auc,{[aid]:amount});
  await saveData(coreSave(core,{AucBids:core.auc}));
  S.d=core;
  const ok=await postAucStat(aid,amount);
  S.aucB&&delete S.aucB[aid];
  return {amount,paid:pay,synced:ok,err:ok?'':(S.statErr||'')};
}
function viewAuction(){
  const L=visibleAuctions();
  if(!L.length)return '<div class="empty-msg">لا يوجد مزاد حالياً</div>';
  const a=L.find(x=>x.id===S.aucSel)||L[0];S.aucSel=a.id;
  let h='<h2>🔨 المزاد</h2>';
  if(L.length>1)h+='<div class="chips">'+L.map(x=>'<button class="chip'+(x.id===a.id?' on':'')+'" data-aucsel="'+esc(x.id)+'">'+esc(x.name)+'</button>').join('')+'</div>';
  return h+'<div class="aucgrid"><div id="aucCard" class="card muted">جارٍ التحميل…</div><div class="card"><h3 style="margin-top:0">🏆 المتصدرون</h3><div id="aucLb" class="muted">جارٍ التحميل…</div></div></div>';
}
function aucCardHtml(a,img){
  const bg=safeImg(img.bg),sk=safeImg(img.skin),bd=safeImg(img.badge);
  const mine=(S.d.auc||{})[a.id]||0;
  const ended=a.done||a.end<=now();
  const b=a.btn||{};
  const bs='background:'+hexOk(b.bg,'#7c5cff')+';color:'+hexOk(b.fg,'#ffffff')+';border-radius:'+Math.max(0,Math.min(40,+b.r||12))+'px';
  let h='<div class="auccard" style="'+(bg?"background-image:url('"+bg+"')":'')+'">'+
    '<div class="aucstage">'+(sk?'<img class="aucskin" src="'+esc(sk)+'" alt="">':'')+(bd?'<img class="aucbadge" src="'+esc(bd)+'" alt="">':'')+'</div>'+
    '<h2 style="margin:8px 0 0">'+esc(a.name)+'</h2>'+
    '<div><span class="edb big">إصدار محدود: #1 — #'+esc(a.top||100)+'</span></div>';
  if(a.done)h+='<div class="tag" style="font-size:14px">انتهى المزاد — أُرسلت الجوائز إلى البريد</div>';
  else if(ended)h+='<div class="tag" style="font-size:14px">انتهى وقت المزايدة — بانتظار التوزيع</div>';
  else h+='<div class="price" data-cd="'+a.end+'">⏳ '+fmtCd(a.end-now())+'</div>';
  h+='<div class="muted" style="margin:6px 0">أقل مزايدة: 💎 '+fmt(a.min||1)+' · يفوز أعلى '+fmt(a.top||100)+' مزايد</div>'+
    '<div id="aucTop" class="price"></div>'+
    '<div class="muted">مزايدتك الحالية: <b>'+(mine?'💎 '+fmt(mine):'—')+'</b></div>';
  if(!ended)h+='<div class="row" style="justify-content:center;margin-top:10px;flex-wrap:nowrap"><input type="number" id="aucAmt" min="1" placeholder="عدد الجواهر" value="'+esc(Math.max(a.min||1,mine?mine+Math.max(1,a.inc||1):a.min||1))+'" style="max-width:190px;text-align:center;font-weight:700"><button class="aucbtn" style="'+bs+'" data-bid="'+esc(a.id)+'">'+esc(b.t||'زايد')+'</button></div>'+
    '<p class="muted" style="margin:8px 0 0">الجواهر تُخصم عند المزايدة، ومن يخرج من المراكز تُرجع له كاملة عند انتهاء المزاد.</p>';
  return h+'</div>';
}
function aucRowsHtml(a,rows){
  if(!rows.length)return '<div class="empty-msg">لا توجد مزايدات بعد — كن الأول!</div>';
  const top=a.top||100;
  return rows.map(({e,d},k)=>{
    const id=e.PlayFabId,nm=d.name||e.DisplayName||id.slice(0,6),me=S.me&&id===S.me.id,v=S.verify.ids.includes(id);
    const medal=['🥇','🥈','🥉'][k]||('#'+(k+1));const bn=safeImg(d.banner);
    return '<div class="aucrow'+(me?' me':'')+(k>=top?' out':'')+'"><span style="font-size:20px;min-width:38px;text-align:center">'+medal+'</span>'+
      stackHtml({avatar:d.avatar,frame:d.frame,scale:d.scale,fx:(d.fx||{}).t,fxs:(d.fx||{}).s,badge:d.badge,verified:v})+
      '<div style="flex:1;min-width:100px"><b>'+esc(nm)+'</b>'+(me?' <span class="tag">أنت</span>':'')+(k>=top?' <span class="tag">خارج المراكز</span>':'')+'<div class="price">💎 '+fmt(e.StatValue)+'</div></div>'+
      (bn?'<div class="vis vis-banner"><img src="'+esc(bn)+'" alt=""></div>':'')+'</div>';
  }).join('');
}
async function aucFinalRows(a){
  const r=await api.c('GetTitleData',{Keys:['AW_'+a.id]});
  const w=pj((r.Data||{})['AW_'+a.id],[]);
  const rows=[];let i=0;
  const worker=async()=>{while(i<w.length){const k=i++;let d={};try{d=await loadPublic(w[k].id)}catch(x){}rows[k]={e:{PlayFabId:w[k].id,StatValue:w[k].amt,DisplayName:''},d}}};
  await Promise.all([worker(),worker(),worker(),worker(),worker(),worker()]);
  return rows;
}
async function hydrateAuction(){
  const a=visibleAuctions().find(x=>x.id===S.aucSel);const card=$('#aucCard');if(!a||!card)return;
  const lbEl=()=>$('#aucLb');
  try{
    const img=await aucImgs(a);
    if(!$('#aucCard'))return;
    card.className='';card.style.padding='0';card.style.border='0';card.innerHTML=aucCardHtml(a,img);startTimers();
  }catch(e){card.innerHTML='';handleErr(e,true)}
  const fill=async force=>{
    try{
      const rows=a.done?await aucFinalRows(a):await aucBoard(a,force);
      if(!lbEl())return;
      lbEl().className='';lbEl().innerHTML=aucRowsHtml(a,rows);
      const t=$('#aucTop');if(t)t.innerHTML=rows.length?'أعلى مزايدة الآن: 💎 '+fmt(rows[0].e.StatValue):'';
      const mine=(S.d.auc||{})[a.id]||0;
      if(mine>0&&!a.done&&S.me&&!((S.aucHeal||{})[a.id])){
        const mr=rows.find(r=>r.e.PlayFabId===S.me.id);
        if(!mr||mr.e.StatValue<mine){S.aucHeal=S.aucHeal||{};S.aucHeal[a.id]=1;postAucStat(a.id,mine).then(ok=>{if(ok&&lbEl())fill(true)})}
      }
    }catch(e){if(lbEl())lbEl().innerHTML='<div class="empty-msg">تعذّر تحميل المتصدرين</div>';handleErr(e,true)}
  };
  await fill(false);
  if(!a.done&&a.end>now())S.aucT=setInterval(()=>{if(S.tab==='auction'&&!busyN)fill(true)},15000);
}
/* ---- المطور: المزاد ---- */
async function aucImgFile(file,max,rm,tol){
  const c=fitCanvas(await loadImgFile(file),max);
  if(rm){const ctx=c.getContext('2d'),d=ctx.getImageData(0,0,c.width,c.height);removeBackground(d.data,c.width,c.height,tol||25,false);ctx.putImageData(d,0,0)}
  return encodeCanvas(c,CFG.MAX_URL_CHARS);
}
async function devAuctionList(){return pj((await getServer(['Auctions'])).Auctions,[])}
async function devAuctionCreate(o){
  const list=await devAuctionList();
  const id=uid('a');
  try{await api.a('CreatePlayerStatisticDefinition',{StatisticName:'Auc_'+id,VersionChangeInterval:'Never',AggregationMethod:'Max'})}catch(e){}
  await setTitle('AU_'+id,o.skin);
  if(o.bg)await setTitle('AB_'+id,o.bg);
  if(o.badge)await setTitle('AG_'+id,o.badge);
  list.push({id,name:o.name,itemId:o.itemId,itemName:o.itemName,min:o.min,inc:o.inc,top:o.top,end:o.end,done:false,hidden:!!o.hidden,btn:o.btn,prizes:o.prizes||[],ts:now()});
  await setTitle('Auctions',JSON.stringify(list));
  return id;
}
async function devAucUpdate(id,fn){
  const list=await devAuctionList();const a=list.find(x=>x.id===id);if(!a)throw new Error('المزاد غير موجود');
  fn(a);await setTitle('Auctions',JSON.stringify(list));return a;
}
async function devSendMailOnce(pid,m){
  const r=await api.s('GetUserReadOnlyData',{PlayFabId:pid,Keys:['Mailbox']});
  let box=pj(((r.Data||{}).Mailbox||{}).Value,[]);
  if(box.some(x=>x.id===m.id))return false;
  box.push(m);box=box.slice(-80);
  await api.s('UpdateUserReadOnlyData',{PlayFabId:pid,Data:{Mailbox:JSON.stringify(box)},Permission:'Private'});
  return true;
}
async function devAucBoardAll(aid){
  const out=[];let pos=0;
  for(let k=0;k<30;k++){
    const r=await api.s('GetLeaderboard',{StatisticName:'Auc_'+aid,StartPosition:pos,MaxResultsCount:100});
    const l=r.Leaderboard||[];out.push(...l);
    if(l.length<100)break;pos+=100;
  }
  return out.filter(e=>e.StatValue>0);
}
async function devAucSync(aid){
  const profs=await devSegmentProfiles();
  const board=await devAucBoardAll(aid),have={};board.forEach(e=>have[e.PlayFabId]=e.StatValue);
  let fixed=0,i=0;
  const worker=async()=>{while(i<profs.length){const p=profs[i++];
    try{
      const r=await api.s('GetUserData',{PlayFabId:p.PlayerId,Keys:['AucBids']});
      const paid=(pj(((r.Data||{}).AucBids||{}).Value,{}))[aid]||0;
      if(paid>0&&(have[p.PlayerId]||0)<paid){await api.s('UpdatePlayerStatistics',{PlayFabId:p.PlayerId,Statistics:[{StatisticName:'Auc_'+aid,Value:paid}]});fixed++}
    }catch(e){}}};
  await Promise.all([worker(),worker(),worker(),worker()]);
  return {scanned:profs.length,fixed};
}
async function devAuctionClose(aid,cancel){
  const a=(await devAuctionList()).find(x=>x.id===aid);
  if(!a)throw new Error('المزاد غير موجود');
  if(a.done)throw new Error('المزاد مغلق بالفعل');
  let plan=pj((await getServer(['AR_'+aid]))['AR_'+aid],null);
  if(!plan){
    try{await devAucSync(aid)}catch(e){}   // يضمن دخول من فشل تحديث إحصائيته من المتصفح
    const rows=await devAucBoardAll(aid),eff=[];
    for(const e of rows){
      const r=await api.s('GetUserData',{PlayFabId:e.PlayFabId,Keys:['AucBids']});
      const paid=(pj(((r.Data||{}).AucBids||{}).Value,{}))[aid]||0;
      if(paid>0)eff.push({id:e.PlayFabId,amt:Math.min(e.StatValue,paid),paid});
    }
    eff.sort((x,y)=>y.amt-x.amt);
    const winners=cancel?[]:eff.filter(x=>x.amt>=(a.min||1)).slice(0,a.top||100).map((x,i)=>({id:x.id,amt:x.amt,rank:i+1}));
    const wset=new Set(winners.map(x=>x.id));
    plan={winners,losers:eff.filter(x=>!wset.has(x.id)).map(x=>({id:x.id,paid:x.paid})),cancel:!!cancel};
    await setTitle('AR_'+aid,JSON.stringify(plan));
  }
  const takeEscrow=async(pid,refundFn)=>{
    const r=await api.s('GetUserData',{PlayFabId:pid,Keys:['AucBids','Gems']});
    const g=k=>(r.Data||{})[k]?r.Data[k].Value:'';
    const bids=pj(g('AucBids'),{});
    if(!bids[aid])return null;
    const paid=bids[aid];
    return {paid,bids,gems:Math.max(0,parseInt(g('Gems'),10)||0)};
  };
  const finish=async(pid,st,refund)=>{
    delete st.bids[aid];
    const data={AucBids:JSON.stringify(st.bids)};
    if(refund>0){const gems=st.gems+refund;data.Gems=String(gems);
      try{await api.s('UpdatePlayerStatistics',{PlayFabId:pid,Statistics:[{StatisticName:'Gems',Value:gems}]})}catch(e){}}
    await api.s('UpdateUserData',{PlayFabId:pid,Data:data});
  };
  let nRef=0,nWin=0;
  for(const l of plan.losers){
    const st=await takeEscrow(l.id);if(!st)continue;
    await devSendMailOnce(l.id,{id:'au_'+aid+'_r',ts:now(),from:'المزاد',title:cancel||plan.cancel?'أُلغي المزاد — استرجاع الجواهر':'نتيجة المزاد — استرجاع الجواهر',
      body:(plan.cancel?'أُلغي المزاد «':'لم تدخل ضمن الفائزين في مزاد «')+a.name+'». رجعت لك '+fmt(st.paid)+' جوهرة كاملة.',kind:'text'});
    await finish(l.id,st,st.paid);nRef++;
  }
  for(const w of plan.winners){
    const st=await takeEscrow(w.id);if(!st)continue;
    await devSendMailOnce(w.id,{id:'au_'+aid+'_w',ts:now(),from:'المزاد',title:'🏆 فزت بالمزاد: '+a.name,
      body:'ترتيبك #'+w.rank+' بمزايدة '+fmt(w.amt)+' 💎 — رقم إصدار قطعتك #'+w.rank+'. اضغط «الحصول» لاستلامها.',kind:'item',itemId:a.itemId,itemType:'skin',itemName:a.itemName||'',ed:w.rank});
    for(let pi=0;pi<(a.prizes||[]).length;pi++){
      const pz=a.prizes[pi];
      if(pz&&pz.rw&&w.rank>=pz.from&&w.rank<=pz.to)
        await devSendMailOnce(w.id,Object.assign({id:'au_'+aid+'_p'+pi,ts:now(),from:'المزاد',title:'🎁 جائزة المزاد (المركز #'+w.rank+')',body:'',kind:'text'},rwToMail(pz.rw)));
    }
    await finish(w.id,st,Math.max(0,st.paid-w.amt));nWin++;
  }
  if(!plan.cancel)await setTitle('AW_'+aid,JSON.stringify(plan.winners));
  await devAucUpdate(aid,x=>{x.done=true;x.closedAt=now();x.cancelled=!!plan.cancel;x.nWin=plan.winners.length});
  return {nWin,nRef};
}
function devAuction(b){
  const skins=S.dev.items.filter(i=>i.type==='skin');
  const dflt=new Date(now()+7*86400000-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16);
  b.innerHTML='<div class="card"><h3 style="margin-top:0">🔨 مزاد جديد</h3>'+
   '<div class="row"><div><label class="f">اسم المزاد</label><input type="text" id="an" maxlength="40"></div>'+
   '<div><label class="f">القطعة (زي) — تُرسل للفائزين في البريد</label><select id="ai">'+(skins.length?skins.map(i=>'<option value="'+esc(i.id)+'">'+esc(i.name)+(i.arch?' (أرشيف)':'')+(i.hidden?' (مخفي)':'')+'</option>').join(''):'<option value="">— لا توجد أزياء: أضفها من تبويب الأزياء —</option>')+'</select></div></div>'+
   '<div class="row"><div><label class="f">بداية المزايدة (جواهر)</label><input type="number" id="am" min="1" value="11111"></div>'+
   '<div><label class="f">أقل زيادة عن مزايدتك السابقة</label><input type="number" id="ainc" min="1" value="1"></div>'+
   '<div><label class="f">عدد الفائزين (طوب)</label><input type="number" id="at" min="1" max="1000" value="100"></div>'+
   '<div><label class="f">يوم ووقت الإغلاق</label><input type="datetime-local" id="ae" value="'+dflt+'"></div></div>'+
   '<div class="row"><div><label class="f">صورة السكين (PNG شفاف أفضل)</label><input type="file" id="af" accept="image/png,image/jpeg"><label style="display:flex;gap:6px;align-items:center;font-size:12px"><input type="checkbox" id="afrm"> إزالة الخلفية</label></div>'+
   '<div><label class="f">خلفية المزاد (اختياري)</label><input type="file" id="ab" accept="image/png,image/jpeg"></div>'+
   '<div><label class="f">شارة فوق صورة السكين (اختياري)</label><input type="file" id="ag" accept="image/png,image/jpeg"><label style="display:flex;gap:6px;align-items:center;font-size:12px"><input type="checkbox" id="agrm"> إزالة خلفية الشارة</label></div></div>'+
   '<h3>شكل زر المزايدة</h3><div class="row"><div><label class="f">النص</label><input type="text" id="abt" maxlength="14" value="زايد"></div>'+
   '<div style="flex:none"><label class="f">لون الزر</label><input type="color" id="abg" value="#7c5cff"></div><div style="flex:none"><label class="f">لون الكتابة</label><input type="color" id="abf" value="#ffffff"></div>'+
   '<div><label class="f">تدوير الزوايا (0–40)</label><input type="number" id="abr" min="0" max="40" value="12"></div></div>'+
   '<h3>جوائز إضافية حسب المركز (اختياري)</h3><div id="apz"></div><button type="button" class="btn sec sm" id="apzadd">＋ جائزة</button>'+
   '<p class="muted">كل فائز يستلم السكين برقم إصداره = مركزه (#1…). من يخرج من المراكز تُرجع له كل جواهره تلقائياً عند الإغلاق.</p>'+
   '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="ah"> مخفي عن اللاعبين</label>'+
   '<button class="btn" id="acreate" style="margin-top:14px;width:100%">نشر المزاد</button></div>'+
   '<h3>المزادات</h3><div id="alist" class="muted">جارٍ التحميل…</div>';
  const prz=[];
  $('#apzadd').onclick=()=>{
    const row=document.createElement('div');row.className='row';row.style.alignItems='end';
    row.innerHTML='<div style="flex:none"><label class="f">من مركز</label><input type="number" class="pf" min="1" value="1" style="width:80px"></div><div style="flex:none"><label class="f">إلى مركز</label><input type="number" class="pt" min="1" value="1" style="width:80px"></div><div class="pk" style="flex:1"></div><button type="button" class="btn bad sm px">حذف</button>';
    const pk=rwPicker(null,{xp:false});row.querySelector('.pk').appendChild(pk.el);
    const o={row,pk};prz.push(o);row.querySelector('.px').onclick=()=>{row.remove();prz.splice(prz.indexOf(o),1)};
    $('#apz').appendChild(row);
  };
  const list=async()=>{
    try{
      const l=await devAuctionList();
      S.auctions=l;
      $('#alist').className='';
      $('#alist').innerHTML=l.length?'<div class="grid wide">'+l.slice().reverse().map(a=>'<div class="card item"><div class="nm">'+esc(a.name)+'</div>'+
        '<span class="tag">'+(a.done?(a.cancelled?'أُلغي':'مغلق — '+(a.nWin||0)+' فائز'):a.end<=now()?'انتهى الوقت — يحتاج توزيع':'جارٍ حتى '+fdate(a.end))+(a.hidden?' · مخفي':'')+'</span>'+
        '<span class="tag">💎 '+fmt(a.min)+' · طوب '+fmt(a.top)+'</span>'+
        (a.done?'':'<button class="btn sec sm" data-aucsync="'+esc(a.id)+'">🔄 مزامنة المزايدات</button><button class="btn ok sm" data-aucclose="'+esc(a.id)+'">⏹ إنهاء وتوزيع الآن</button><button class="btn sec sm" data-auccancel="'+esc(a.id)+'">إلغاء وإرجاع الجواهر</button>')+
        '<div class="row" style="width:100%"><button class="btn sec sm" data-auchide="'+esc(a.id)+'">'+(a.hidden?'إظهار':'إخفاء')+'</button>'+(a.done?'<button class="btn bad sm" data-aucdel="'+esc(a.id)+'">حذف</button>':'')+'</div></div>').join('')+'</div>':'<div class="muted">لا توجد مزادات</div>';
    }catch(e){handleErr(e)}
  };
  S.dev.aucList=list;list();
  $('#acreate').onclick=()=>busy(async()=>{try{
    const name=$('#an').value.trim();if(!name)throw new Error('اكتب اسم المزاد');
    const itemId=$('#ai').value;if(!itemId)throw new Error('اختر القطعة');
    const it=S.dev.items.find(x=>x.id===itemId);
    const f=$('#af').files[0];if(!f)throw new Error('ارفع صورة السكين');
    const end=Date.parse($('#ae').value);if(!(end>now()))throw new Error('اختر يوم إغلاق في المستقبل');
    const min=parseInt($('#am').value,10);if(!(min>0))throw new Error('بداية المزايدة غير صحيحة');
    const top=Math.max(1,Math.min(1000,parseInt($('#at').value,10)||100));
    const prizes=prz.map(({row,pk})=>{
      const from=parseInt(row.querySelector('.pf').value,10),to=parseInt(row.querySelector('.pt').value,10);
      if(!(from>0&&to>=from))throw new Error('مراكز الجائزة غير صحيحة');
      return {from,to,rw:pk.get()};
    }).filter(x=>x.rw);
    const skin=await aucImgFile(f,640,$('#afrm').checked,25);
    const bf=$('#ab').files[0],gf=$('#ag').files[0];
    const bg=bf?await aucImgFile(bf,960,false):'';
    const badge=gf?await aucImgFile(gf,256,$('#agrm').checked,25):'';
    await devAuctionCreate({name,itemId,itemName:it?it.name:'',min,inc:Math.max(1,parseInt($('#ainc').value,10)||1),top,end,hidden:$('#ah').checked,skin,bg,badge,prizes,
      btn:{t:$('#abt').value.trim()||'زايد',bg:$('#abg').value,fg:$('#abf').value,r:Math.max(0,Math.min(40,parseInt($('#abr').value,10)||0))}});
    await devCat(true);toast('تم نشر المزاد ✓','ok');devAuction(b);
  }catch(e){handleErr(e)}});
}
/* ---- الأخبار ---- */
async function devAddNews(o){
  const id=uid('n');
  const list=pj((await getServer(['News'])).News,[]);
  await setTitle('NW_'+id,o.dataUrl);
  list.push({id,title:o.title||'',url:o.url||'',ts:now()});
  await setTitle('News',JSON.stringify(list.slice(-40)));
  return id;
}
async function devDelNews(id){
  const list=pj((await getServer(['News'])).News,[]).filter(x=>x.id!==id);
  await setTitle('News',JSON.stringify(list));await setTitle('NW_'+id,null);
}
function devNews(b){
  b.innerHTML='<div class="card"><h3 style="margin-top:0">نشر خبر لجميع اللاعبين</h3><div class="row"><div><label class="f">الصورة</label><input type="file" id="nf" accept="image/png,image/jpeg,image/gif"></div>'+
   '<div><label class="f">العنوان (اختياري)</label><input type="text" id="nt" maxlength="80"></div></div>'+
   '<label class="f">الرابط (عند الضغط على الصورة) — يبدأ بـ https://</label><input type="text" id="nu" style="direction:ltr;text-align:start" placeholder="https://">'+
   '<button class="btn" id="nadd" style="margin-top:14px;width:100%">نشر</button></div><h3>الأخبار المنشورة</h3><div id="nl" class="muted">جارٍ التحميل…</div>';
  const list=async()=>{
    try{
      const l=pj((await getServer(['News'])).News,[]);
      let imgs={};if(l.length)imgs=await getServer(l.map(n=>'NW_'+n.id));
      $('#nl').className='';
      $('#nl').innerHTML=l.length?'<div class="grid wide">'+l.slice().reverse().map(n=>'<div class="card item">'+(safeImg(imgs['NW_'+n.id])?'<img class="newsimg" src="'+esc(safeImg(imgs['NW_'+n.id]))+'" alt="">':'')+'<div class="nm">'+esc(n.title)+'</div><div class="muted" style="direction:ltr;word-break:break-all">'+esc(n.url)+'</div><button class="btn bad sm" data-newsdel="'+esc(n.id)+'">حذف</button></div>').join('')+'</div>':'<div class="muted">لا توجد أخبار</div>';
    }catch(e){handleErr(e)}
  };
  list();
  $('#nadd').onclick=()=>busy(async()=>{try{
    const f=$('#nf').files[0];if(!f)throw new Error('اختر صورة');
    const url=$('#nu').value.trim();if(url&&!/^https?:\/\/[^\s]+$/i.test(url))throw new Error('الرابط غير صحيح (يجب أن يبدأ بـ https://)');
    const dataUrl=encodeCanvas(fitCanvas(await loadImgFile(f),720),CFG.MAX_URL_CHARS);
    await devAddNews({dataUrl,title:$('#nt').value.trim(),url});toast('تم نشر الخبر ✓','ok');$('#nf').value='';$('#nt').value='';$('#nu').value='';list();
  }catch(e){handleErr(e)}});
}
/* ---- التوثيق ---- */
async function devVerifyFresh(){
  const m=await getServer(['Verify','VerifyIcon']);
  return {v:Object.assign({cfg:{x:0.32,y:0.32,s:0.3},ids:[]},pj(m.Verify,{})),icon:m.VerifyIcon||''};
}
async function devSetVerified(id,on){
  const {v}=await devVerifyFresh();
  v.ids=v.ids.filter(x=>x!==id);if(on)v.ids.push(id);
  await setTitle('Verify',JSON.stringify(v));return v.ids;
}
async function devSaveVerifyCfg(cfg,iconUrl){
  const {v}=await devVerifyFresh();v.cfg=cfg;
  if(iconUrl)await setTitle('VerifyIcon',iconUrl);
  await setTitle('Verify',JSON.stringify(v));
}
function devVerify(b){
  const cfg=Object.assign({},S.verify.cfg);let icon=S.verifyIcon,newIcon=null;
  b.innerHTML='<div class="card"><h3 style="margin-top:0">أيقونة التوثيق ومكانها</h3>'+
   '<div class="row"><div><label class="f">صورة الأيقونة</label><input type="file" id="vf" accept="image/png,image/jpeg,image/gif"></div><div><label class="f">الحجم <span id="vsv"></span>%</label><input type="range" id="vs" min="8" max="80" value="'+Math.round(cfg.s*100)+'" style="width:100%"></div></div>'+
   '<p class="muted">اسحب الأيقونة إلى المكان الذي تريده فوق الأفاتار — يطبَّق نفس المكان في الموقع واللعبة.</p>'+
   '<div class="vbox" id="vbox"><div class="ph0" style="position:absolute;inset:0"></div><img id="vimg" alt=""></div>'+
   '<button class="btn" id="vsave" style="margin-top:12px;width:100%">حفظ الأيقونة والمكان</button></div>'+
   '<div class="card" style="margin-top:12px"><h3 style="margin-top:0">توثيق لاعب</h3><div class="row"><input type="text" id="vp" list="pl" style="direction:ltr;text-align:start" placeholder="ايدي أو اسم، أو اختر من القائمة" autocomplete="off"><button class="btn ok" id="vg" style="flex:none">توثيق</button><button class="btn bad" id="vr" style="flex:none">إزالة التوثيق</button></div>'+
   '<h3>الموثّقون</h3><div id="vl" class="muted"></div></div>'+playersDatalist();
  const img=$('#vimg'),box=$('#vbox');
  const place=()=>{img.style.left=((0.5+cfg.x)*100)+'%';img.style.top=((0.5+cfg.y)*100)+'%';img.style.width=img.style.height=(cfg.s*100)+'%';$('#vsv').textContent=Math.round(cfg.s*100);img.style.display=icon?'':'none';if(icon)img.src=icon};
  place();
  $('#vs').oninput=()=>{cfg.s=+$('#vs').value/100;place()};
  $('#vf').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{newIcon=encodeCanvas(fitCanvas(await loadImgFile(f),128),CFG.MAX_URL_CHARS);icon=newIcon;place()}catch(x){toast(x.message,'err')}};
  let drag=false;
  img.onpointerdown=e=>{drag=true;try{img.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()};
  img.onpointermove=e=>{if(!drag)return;const r=box.getBoundingClientRect();cfg.x=Math.max(-0.6,Math.min(0.6,(e.clientX-r.left)/r.width-0.5));cfg.y=Math.max(-0.6,Math.min(0.6,(e.clientY-r.top)/r.height-0.5));place()};
  img.onpointerup=img.onpointercancel=()=>{drag=false};
  $('#vsave').onclick=()=>busy(async()=>{try{
    if(!icon)throw new Error('ارفع صورة الأيقونة أولاً');
    await devSaveVerifyCfg({x:+cfg.x.toFixed(3),y:+cfg.y.toFixed(3),s:+cfg.s.toFixed(3)},newIcon);await devCat(true);newIcon=null;toast('تم الحفظ ✓','ok');
  }catch(e){handleErr(e)}});
  const names=()=>Object.fromEntries((S.dev.players||[]).map(p=>[p.id,p.username]));
  const drawList=()=>{const nm=names();$('#vl').innerHTML=S.verify.ids.length?S.verify.ids.map(i=>'<span class="tag" style="margin:2px">'+esc(nm[i]||'')+' <code class="id">'+esc(i)+'</code></span>').join(' '):'لا يوجد موثّقون'};
  drawList();
  const op=on=>busy(async()=>{try{const t=await devResolve($('#vp').value);await devSetVerified(t.id,on);await devCat(true);drawList();toast((on?'تم توثيق ':'أُزيل التوثيق عن ')+(t.username||t.id),'ok')}catch(e){handleErr(e)}});
  $('#vg').onclick=()=>op(true);$('#vr').onclick=()=>op(false);
}
/* ---- البيانات ---- */
function devData(b){
  b.innerHTML='<div class="card"><div class="devbar"><div class="grow"><label class="f" style="margin-top:0">بحث</label><input type="search" id="ds" placeholder="اسم مستخدم أو ايدي"></div>'+
  '<button class="btn" id="dl">تحميل قائمة اللاعبين</button><button class="btn sec" id="dcsv">تصدير CSV</button><button class="btn ok" id="dpub">نشر القائمة للاعبين</button></div>'+
  '<div class="note">الجدول يعرض: اسم المستخدم، الايدي، الجهاز (الموقع/اللعبة)، الجواهر، آخر دخول. <b>كلمات السر لا تُعرض ولا تُخزَّن</b> — PlayFab نفسه لا يحتفظ بها إلا مشفّرة، وتخزينها نصاً صريحاً يعرّض حسابات لاعبيك للسرقة. «نشر القائمة» يجعل تبويب «اللاعبون» عند المستخدمين يعرض بنراتهم وأسماءهم.</div>'+
  '<div class="row"><select id="dsel" style="direction:ltr"><option value="">— اختر لاعباً من القائمة —</option></select><input type="text" id="dlk" placeholder="أو ابحث عن لاعب بالايدي/الاسم" style="direction:ltr;text-align:start"><button class="btn sec" id="dlkb" style="flex:none">بحث</button></div></div>'+
  '<div id="dt" style="margin-top:12px"></div>';
  const fillSel=()=>{$('#dsel').innerHTML='<option value="">— اختر لاعباً من القائمة ('+(S.dev.players||[]).length+') —</option>'+(S.dev.players||[]).map(p=>'<option value="'+esc(p.id)+'">'+esc(p.username)+' — '+esc(p.id)+'</option>').join('')};
  fillSel();
  $('#dsel').onchange=()=>{$('#dlk').value=$('#dsel').value;$('#ds').value=$('#dsel').value;drawPlayers()};
  $('#dl').onclick=()=>busy(async()=>{try{S.dev.players=await devListPlayers();fillSel();drawPlayers()}catch(e){handleErr(e)}});
  $('#ds').oninput=drawPlayers;
  $('#dlkb').onclick=()=>busy(async()=>{try{
    const t=await devResolve($('#dlk').value);const row=await devPlayerRow(t.id);
    S.dev.players=(S.dev.players||[]).filter(p=>p.id!==row.id);S.dev.players.unshift(row);fillSel();drawPlayers();
  }catch(e){handleErr(e)}});
  $('#dpub').onclick=()=>busy(async()=>{try{
    const ps=S.dev.players||[];if(!ps.length)throw new Error('حمّل القائمة أولاً');
    await devPublishRoster(ps);toast('تم نشر قائمة '+ps.length+' لاعب ✓','ok');
  }catch(e){handleErr(e)}});
  $('#dcsv').onclick=()=>{
    const ps=S.dev.players||[];if(!ps.length)return toast('حمّل القائمة أولاً','err');
    const q=s=>'"'+String(s==null?'':s).replace(/"/g,'""')+'"';
    const csv='\ufeffusername,playfab_id,device_web,device_game,gems,last_login\n'+ps.map(p=>[p.username,p.id,p.web,p.game,p.gems,p.last].map(q).join(',')).join('\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='players.csv';a.click();
  };
  if(S.dev.players)drawPlayers();
}
async function devPublishRoster(ps){
  const list=ps.filter(p=>p.username&&p.username!=='?').slice(0,300).map(p=>({id:p.id,n:p.username}));
  await setTitle('Roster',JSON.stringify(list));return list.length;
}
async function devPlayerRow(id,prof){
  const [acc,ud]=await Promise.all([
    api.a('GetUserAccountInfo',{PlayFabId:id}),
    api.s('GetUserData',{PlayFabId:id,Keys:['DeviceWeb','DeviceGame','Gems']})
  ]);
  const u=acc.UserInfo||{},d=ud.Data||{},g=k=>d[k]?d[k].Value:'';
  return {id,username:u.Username||((u.TitleInfo||{}).DisplayName)||'',web:g('DeviceWeb'),game:g('DeviceGame'),gems:parseInt(g('Gems'),10)||0,
    last:(prof&&prof.LastLogin)||((u.TitleInfo||{}).LastLogin)||''};
}
async function devSegmentProfiles(){
  const sg=await api.a('GetAllSegments',{});
  const segs=sg.Segments||[];
  const seg=segs.find(s=>/all players/i.test(s.Name))||segs[0];
  if(!seg)throw new Error('لم أجد شريحة اللاعبين في PlayFab');
  let token,profs=[];
  do{
    const r=await api.a('GetPlayersInSegment',{SegmentId:seg.Id,BatchSize:100,ContinuationToken:token});
    profs=profs.concat(r.PlayerProfiles||[]);token=r.ContinuationToken;
  }while(token&&profs.length<500);
  return profs;
}
async function devHelpSet(pid,mid,op){
  const r=await api.s('GetUserData',{PlayFabId:pid,Keys:['HelpMsgs']});
  let l=pj(((r.Data||{}).HelpMsgs||{}).Value,[]);
  if(op==='del')l=l.filter(x=>x.id!==mid);else l.forEach(x=>{if(x.id===mid)x.h=op==='done'?1:0});
  await api.s('UpdateUserData',{PlayFabId:pid,Data:{HelpMsgs:JSON.stringify(l)}});
}
async function devListPlayers(){
  const profs=await devSegmentProfiles();
  const rows=[];let i=0;
  const worker=async()=>{while(i<profs.length){const p=profs[i++];try{rows.push(await devPlayerRow(p.PlayerId,p))}catch(e){rows.push({id:p.PlayerId,username:'?',web:'',game:'',gems:0,last:p.LastLogin||''})}}};
  await Promise.all([worker(),worker(),worker(),worker()]);
  return rows;
}
function drawPlayers(){
  const box=$('#dt');if(!box)return;
  const q=($('#ds')&&$('#ds').value||'').trim().toLowerCase();
  const ps=(S.dev.players||[]).filter(p=>!q||p.username.toLowerCase().includes(q)||p.id.toLowerCase().includes(q));
  if(!S.dev.players){box.innerHTML='<div class="empty-msg">اضغط «تحميل قائمة اللاعبين»</div>';return}
  if(!ps.length){box.innerHTML='<div class="empty-msg">لا نتائج</div>';return}
  box.innerHTML='<div class="muted" style="margin-bottom:6px">'+ps.length+' لاعب</div><div class="scroll"><table><thead><tr><th>#</th><th>اسم المستخدم</th><th>الايدي</th><th>الجهاز (الموقع)</th><th>الجهاز (اللعبة)</th><th>الجواهر</th><th>آخر دخول</th><th></th></tr></thead><tbody>'+
   ps.map((p,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(p.username)+'</td><td><code class="id">'+esc(p.id)+'</code></td><td>'+esc(p.web||'—')+'</td><td>'+esc(p.game||'—')+'</td><td>'+fmt(p.gems)+'</td><td>'+esc(p.last?String(p.last).slice(0,16).replace('T',' '):'—')+'</td><td><button class="btn sec sm" data-mailto="'+esc(p.id)+'">بريد</button></td></tr>').join('')+'</tbody></table></div>';
}

/* ===================== موقع: ثيم / إخفاء ميزات ===================== */
const THEMES={
  dark:{n:'داكن',bg:'#0f1117',panel:'#181b25',panel2:'#212536',line:'#2c3148',txt:'#eef0f7',mut:'#9aa1b8'},
  midnight:{n:'منتصف الليل',bg:'#070b1a',panel:'#0e1530',panel2:'#16204a',line:'#243063',txt:'#e8eeff',mut:'#8fa0d0'},
  forest:{n:'غابة',bg:'#0c1410',panel:'#142019',panel2:'#1c2d24',line:'#27402f',txt:'#e9f5ee',mut:'#92b3a0'},
  sunset:{n:'غروب',bg:'#17100f',panel:'#241716',panel2:'#33201e',line:'#4a2d2a',txt:'#fbeeea',mut:'#c5a39c'},
  light:{n:'فاتح',bg:'#f3f4f9',panel:'#ffffff',panel2:'#eceef7',line:'#d5d9e8',txt:'#1b1e2b',mut:'#5d647c'}
};
function mixHex(a,b,t){
  const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const x=p(a),y=p(b);
  return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('');
}
function applySite(){
  const c=S.site||{},th=THEMES[c.theme]||THEMES.dark,st=document.documentElement.style;
  ['bg','panel','panel2','line','txt','mut'].forEach(k=>st.setProperty('--'+k,th[k]));
  const acc=hexOk(c.acc,'#7c5cff');
  st.setProperty('--acc',acc);st.setProperty('--acc2',mixHex(acc,'#ffffff',.35));
  if(/^#[0-9a-fA-F]{6}$/.test(c.bgc||''))st.setProperty('--bg',c.bgc);
  document.title=c.title||'متجر اللعبة';
}
const siteHidden=t=>((S.site&&S.site.hide)||[]).includes(t);
const isAdmin=()=>!!(S.me&&(S.admins||[]).some(a=>a.id===S.me.id));
function postStat(name,val){
  if(!S.me)return Promise.resolve();
  return api.c('UpdatePlayerStatistics',{Statistics:[{StatisticName:name,Value:val}]}).catch(e=>{S.statErr=e&&e.message});
}
/* ===================== تحديث الموقع ===================== */
function fnv(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16)+':'+s.length}
async function fetchSelfVer(){
  try{
    const u=location.href.split('#')[0].split('?')[0];
    // الصفحة + ملفات css/js الخارجية (إن وُجدت) — أي تغيير في أحدها يُعتبر تحديثاً
    const urls=[u].concat([...document.querySelectorAll('script[src],link[rel="stylesheet"][href]')].map(e=>e.getAttribute('src')||e.getAttribute('href')).filter(x=>x&&!/^https?:\/\//.test(x)).map(x=>new URL(x,u).href.split('?')[0]));
    let acc='';
    for(const x of urls){
      const r=await fetch(x+'?_='+Date.now(),{cache:'no-store'});
      if(!r||!r.ok||typeof r.text!=='function')return null;
      acc+=fnv(await r.text())+'|';
    }
    return fnv(acc);
  }catch(e){return null}
}
async function refreshAll(){
  const v=await fetchSelfVer();
  if(v&&S.ver&&v!==S.ver){toast('يوجد تحديث جديد للموقع — جارٍ التحميل…','ok');setTimeout(()=>location.reload(),700);return}
  S.rcache={};S.lb=null;
  if(S.me)await loadPlayer();else await loadStore();
  render();toast('تم التحديث ✓','ok');
}
/* ===================== المتصدرون ===================== */
function viewLb(){return '<h2>🏆 المتصدرون</h2><div class="muted" style="margin-bottom:10px">الترتيب حسب عدد الجواهر 💎 — الأول هو الأكثر</div><div id="lbBox" class="muted">جارٍ التحميل…</div>'}
async function loadLeaderboard(){
  const r=await api.c('GetLeaderboard',{StatisticName:'Gems',StartPosition:0,MaxResultsCount:50,ProfileConstraints:{ShowDisplayName:true}});
  const list=r.Leaderboard||[],rows=[];let i=0;
  const worker=async()=>{while(i<list.length){const k=i++,e=list[k];let d={};try{d=await loadPublic(e.PlayFabId)}catch(x){}rows[k]={e,d}}};
  await Promise.all([worker(),worker(),worker(),worker()]);
  return rows;
}
async function hydrateLb(){
  const box=$('#lbBox');if(!box)return;
  try{
    if(!S.lb||now()-S.lb.ts>30000)S.lb={ts:now(),rows:await loadLeaderboard()};
    if(!S.lb.rows.length){box.innerHTML='<div class="empty-msg">لا يوجد لاعبون بعد</div>';return}
    box.className='';
    box.innerHTML='<div class="list">'+S.lb.rows.map(({e,d},k)=>{
      const id=e.PlayFabId,nm=d.name||e.DisplayName||id.slice(0,6),me=S.me&&id===S.me.id,v=S.verify.ids.includes(id);
      const medal=['🥇','🥈','🥉'][k]||('#'+(k+1));
      const bn=safeImg(d.banner);
      return '<div class="card" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap'+(k===0?';border-color:var(--gold)':me?';border-color:var(--acc)':'')+'">'+
        '<span style="font-size:22px;min-width:40px;text-align:center">'+medal+'</span>'+
        stackHtml({avatar:d.avatar,frame:d.frame,scale:d.scale,fx:(d.fx||{}).t,fxs:(d.fx||{}).s,badge:d.badge,verified:v})+
        '<div style="flex:1;min-width:110px"><b>'+esc(nm)+'</b>'+(v?' <span class="tag" style="color:var(--acc2)">موثّق</span>':'')+(me?' <span class="tag">أنت</span>':'')+'<div class="price">💎 '+fmt(e.StatValue)+'</div></div>'+
        (bn?'<div class="vis vis-banner"><img src="'+esc(bn)+'" alt=""></div>':'<div class="vis vis-banner empty">بدون بنر</div>')+'</div>';
    }).join('')+'</div>';
  }catch(e){box.className='muted';box.innerHTML='<div class="empty-msg">المتصدرون غير متاحون حالياً</div>';handleErr(e,true)}
}
/* ===================== المساعدة: ردود المطور ===================== */
async function devHelpReply(pid,mid,text){
  text=String(text||'').trim();if(!text)throw new Error('اكتب الرد');
  const r=await api.s('GetUserData',{PlayFabId:pid,Keys:['HelpMsgs']});
  const l=pj(((r.Data||{}).HelpMsgs||{}).Value,[]);
  const m=l.find(x=>x.id===mid);if(!m)throw new Error('الرسالة غير موجودة (ربما حذفها اللاعب)');
  await devSendMail(pid,{id:uid('m'),ts:now(),from:'فريق المساعدة',title:'ردّ على رسالتك',body:text.slice(0,500)+'\n\n— رسالتك: '+String(m.t).slice(0,120),kind:'text'});
  m.h=1;m.rp=text.slice(0,500);m.rts=now();
  await api.s('UpdateUserData',{PlayFabId:pid,Data:{HelpMsgs:JSON.stringify(l)}});
  try{await api.s('UpdatePlayerStatistics',{PlayFabId:pid,Statistics:[{StatisticName:'HelpOpen',Value:l.filter(x=>!x.h).length}]})}catch(e){}
  return m;
}
function devHelpReplyModal(v){
  const [p,mid]=v.split('|');
  const x=(S.dev.help||[]).find(y=>y.pid===p&&y.m.id===mid);
  modal('<h3>الرد على '+esc(x?x.name:'')+'</h3><p class="muted" style="white-space:pre-wrap">'+esc(x?x.m.t:'')+'</p><label class="f">ردّك (يصل إلى بريد اللاعب)</label><textarea id="hrt" maxlength="500"></textarea><div class="row" style="margin-top:14px"><button class="btn" id="hrs">إرسال الرد</button><button class="btn sec" data-close>إلغاء</button></div>',(ov,close)=>{
    $('#hrs',ov).onclick=()=>busy(async()=>{try{
      const m=await devHelpReply(p,mid,$('#hrt',ov).value);
      if(x){x.m.h=1;x.m.rp=m.rp}
      close();toast('وصل الرد إلى بريد اللاعب ✓','ok');if(S.dev.helpRedraw)S.dev.helpRedraw();
    }catch(e){handleErr(e)}});
  });
}
async function devHelpCandidates(info){
  const ids=[],seen=new Set(),add=i=>{if(i&&!seen.has(i)){seen.add(i);ids.push(i)}};
  try{const r=await api.s('GetLeaderboard',{StatisticName:'HelpOpen',StartPosition:0,MaxResultsCount:100});(r.Leaderboard||[]).forEach(e=>{if(e.StatValue>0){add(e.PlayFabId);info.stat++}})}catch(e){info.statErr=e.message}
  (S.dev.helpExtra||[]).forEach(add);
  try{(await devSegmentProfiles()).forEach(p=>{add(p.PlayerId);info.seg++})}catch(e){info.segErr=e.message}
  (S.roster||[]).forEach(p=>add(p.id));(S.dev.players||[]).forEach(p=>add(p.id));
  return ids.slice(0,800);
}
async function devScanHelp(){
  const info=S.dev.helpInfo={stat:0,seg:0,total:0,found:0};
  const ids=await devHelpCandidates(info);info.total=ids.length;
  const found=[];let i=0;
  const worker=async()=>{while(i<ids.length){const id=ids[i++];try{
    const r=await api.s('GetUserData',{PlayFabId:id,Keys:['HelpMsgs']});
    const l=pj(((r.Data||{}).HelpMsgs||{}).Value,[]);
    if(l.length)found.push({id,list:l});
  }catch(e){}}};
  await Promise.all([worker(),worker(),worker(),worker()]);
  const flat=[];
  for(const o of found){
    let name='';try{name=((await api.a('GetUserAccountInfo',{PlayFabId:o.id})).UserInfo||{}).Username||''}catch(e){}
    o.list.forEach(m=>flat.push({pid:o.id,name:name||m.n||'',m}));
  }
  info.found=flat.length;
  return flat.sort((a,b)=>(b.m.ts||0)-(a.m.ts||0));
}
function devHelp(b){
  b.innerHTML='<div class="card"><div class="devbar"><div class="grow"><b>رسائل المساعدة من اللاعبين</b><div class="muted">يظهر اسم المرسل وايديه مع كل رسالة، ويمكنك الرد (يصل الرد إلى بريده).</div></div>'+
    '<label class="muted" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="hopen" checked> غير المعالجة فقط</label>'+
    '<button class="btn" id="hrf">تحديث الرسائل</button></div>'+
    '<div class="row" style="margin-top:8px"><input type="text" id="hx" list="pl" placeholder="فحص لاعب محدد (ايدي أو اسم)" style="direction:ltr;text-align:start"><button class="btn sec sm" id="hxb" style="flex:none">فحص</button></div><div id="hinfo" class="muted" style="margin-top:6px"></div></div><div id="hl" style="margin-top:12px"></div>'+playersDatalist();
  const info=()=>{const i=S.dev.helpInfo,el=$('#hinfo');if(!el||!i)return;
    el.innerHTML='فُحص '+i.total+' لاعب · وُجدت '+i.found+' رسالة'+(i.statErr?'<br>⚠️ إحصائية HelpOpen: '+esc(i.statErr):'')+(i.segErr?'<br>⚠️ شريحة اللاعبين: '+esc(i.segErr):'')};
  const draw=()=>{
    const box=$('#hl');if(!box)return;
    info();
    if(!S.dev.help){box.innerHTML='<div class="empty-msg">اضغط «تحديث الرسائل»</div>';return}
    const only=$('#hopen').checked;
    const l=S.dev.help.filter(x=>!only||!x.m.h);
    box.innerHTML=l.length?'<div class="list">'+l.map(x=>'<div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>'+esc(x.name||'—')+'</b><code class="id">'+esc(x.pid)+'</code><span class="muted" style="flex:1">'+fdate(x.m.ts)+'</span>'+(x.m.h?'<span class="tag">تمت المعالجة ✓</span>':'<span class="tag" style="color:var(--gold)">جديدة</span>')+'</div>'+
      '<p style="white-space:pre-wrap;margin:10px 0">'+esc(x.m.t)+'</p>'+(x.m.rp?'<p style="white-space:pre-wrap;margin:0 0 10px;color:var(--ok)">↩ '+esc(x.m.rp)+'</p>':'')+
      '<div class="row"><button class="btn sm" data-helpreply="'+esc(x.pid)+'|'+esc(x.m.id)+'">↩ رد</button><button class="btn sec sm" data-mailto="'+esc(x.pid)+'">بريد</button>'+
      '<button class="btn ok sm" data-helpact="'+esc(x.pid)+'|'+esc(x.m.id)+'|'+(x.m.h?'open':'done')+'">'+(x.m.h?'إعادة فتح':'تمت المعالجة')+'</button>'+
      '<button class="btn bad sm" data-helpact="'+esc(x.pid)+'|'+esc(x.m.id)+'|del">حذف</button></div></div>').join('')+'</div>':'<div class="empty-msg">لا توجد رسائل</div>';
  };
  const load=()=>busy(async()=>{try{S.dev.help=await devScanHelp();draw()}catch(e){handleErr(e)}});
  $('#hrf').onclick=load;$('#hopen').onchange=draw;
  $('#hxb').onclick=()=>busy(async()=>{try{
    const t=await devResolve($('#hx').value);S.dev.helpExtra=(S.dev.helpExtra||[]).concat([t.id]);
    S.dev.help=await devScanHelp();draw();
  }catch(e){handleErr(e)}});
  S.dev.helpRedraw=draw;
  draw();if(!S.dev.help)load();
}
/* ===================== المطور: الأزياء (قطع Unity) ===================== */
async function devSkinLoad(force){
  if(S.dev.skins&&!force)return S.dev.skins;
  const m=await getServer(['SkinCatalog']);
  const c=pj(m.SkinCatalog,null)||{bases:[],parts:[]};
  c.bases=c.bases||[];c.parts=c.parts||[];
  for(let i=0;i<c.parts.length;i+=25){
    const part=c.parts.slice(i,i+25);
    const r=await getServer(part.map(x=>'SK_'+x.id));
    part.forEach(x=>x.img=r['SK_'+x.id]||'');
    const r2=await getServer(part.map(x=>'SC_'+x.id));
    part.forEach(x=>{if(r2['SC_'+x.id]){x.orig=x.img;x.img=r2['SC_'+x.id];x.custom=true}});
  }
  return S.dev.skins=c;
}
const skinItemOf=pid=>S.dev.items.find(i=>i.type==='skin'&&i.part===pid);
function skinUntil(pid){
  const n=parseFloat(($('[data-skd="'+pid+'"]')||{}).value);
  const u=parseFloat(($('[data-sku="'+pid+'"]')||{value:'86400000'}).value)||86400000;
  return n>0?Math.round(now()+n*u):null;
}
const skinStatus=it=>it.arch?'📦 في الأرشيف':(it.until&&it.until<=now())?'⌛ انتهت مدته':it.hidden?'🙈 مخفي (للعجلة/التصريح/الأكواد)':'🛒 في المتجر'+(it.until?' حتى '+fdate(it.until):'');
function devSkinSave(pid){
  const it=skinItemOf(pid);if(!it)return;
  const price=Math.max(0,parseInt(($('[data-skp="'+pid+'"]')||{}).value,10)||0);
  const cur=($('[data-skc="'+pid+'"]')||{}).value||'gems';
  const hid=!!($('[data-skh="'+pid+'"]')||{}).checked;
  const until=skinUntil(pid);
  run(async()=>{
    await devUpdateItem(it.id,x=>{x.price=price;x.cur=cur;x.hidden=hid;x.arch=false;if(until)x.until=until;else delete x.until});
    await devCat(true);devSkins($('#devBody'));toast('تم الحفظ — القطعة الآن: '+(hid?'مخفية':'في المتجر'),'ok');
  });
}
function devSkinArch(pid){
  const it=skinItemOf(pid);if(!it)return;
  run(async()=>{
    await devUpdateItem(it.id,x=>{x.arch=true});
    await devCat(true);devSkins($('#devBody'));toast('نُقلت للأرشيف (من يملكها يحتفظ بها)','ok');
  });
}
const skinTimeCtl=(pid,it)=>'<div class="row" style="width:100%;flex-wrap:nowrap"><input type="number" min="0" placeholder="مدة (فارغ = بلا مدة)" data-skd="'+esc(pid)+'" style="min-width:60px"><select data-sku="'+esc(pid)+'">'+UNITS.map(([v,l])=>'<option value="'+v+'"'+(v==='86400000'?' selected':'')+'>'+l+'</option>').join('')+'</select></div>';
async function devSkinCard(pid,file){
  const c=S.dev.skins,p=c&&c.parts.find(x=>x.id===pid);if(!p)throw new Error('القطعة غير موجودة');
  const url=encodeCanvas(fitCanvas(await loadImgFile(file),512),CFG.MAX_URL_CHARS);
  await setTitle('SC_'+pid,url);
  const it=skinItemOf(pid);if(it)await setTitle('SI_'+it.id,url);
  if(!p.custom)p.orig=p.img;p.img=url;p.custom=true;
  return url;
}
async function devSkinCardReset(pid){
  const c=S.dev.skins,p=c&&c.parts.find(x=>x.id===pid);if(!p||!p.custom)return;
  await setTitle('SC_'+pid,null);
  const it=skinItemOf(pid);if(it&&p.orig)await setTitle('SI_'+it.id,p.orig);
  p.img=p.orig||'';p.custom=false;
}
async function devSkinAdd(pid){
  const c=S.dev.skins,p=c&&c.parts.find(x=>x.id===pid);if(!p)return;
  const price=parseInt(($('[data-skp="'+pid+'"]')||{}).value,10)||0;
  const cur=($('[data-skc="'+pid+'"]')||{}).value||'gems';
  const hid=!!($('[data-skh="'+pid+'"]')||{}).checked;
  run(async()=>{
    if(skinItemOf(pid))throw new Error('هذه القطعة مضافة بالفعل');
    await devAddItem({name:p.name||p.id,type:'skin',price,cur,dataUrl:p.img,part:p.id,cat:p.cat,hidden:hid,until:skinUntil(pid)});
    await devCat(true);devSkins($('#devBody'));toast('تمت إضافة «'+(p.name||p.id)+'»','ok');
  });
}
async function devSkinAddAll(){
  const c=S.dev.skins;if(!c)return;
  const price=parseInt(($('#skallp')||{}).value,10)||0;
  const hid=!!($('#skallh')||{}).checked;
  const todo=c.parts.filter(p=>!skinItemOf(p.id)&&p.img);
  if(!todo.length){toast('كل القطع مضافة بالفعل');return}
  if(!await confirmBox('إضافة '+todo.length+' قطعة بسعر '+price+'؟'))return;
  run(async()=>{
    for(const p of todo)await devAddItem({name:p.name||p.id,type:'skin',price,cur:'gems',dataUrl:p.img,part:p.id,cat:p.cat,hidden:hid});
    await devCat(true);devSkins($('#devBody'));toast('تمت إضافة '+todo.length+' قطعة','ok');
  });
}
function devSkins(b,force){
  b.innerHTML='<div class="empty-msg">جاري تحميل كتالوج Unity…</div>';
  devSkinLoad(force).then(c=>{
    if(S.dev.tab!=='skins'||!$('#devBody'))return;
    let h='<div class="card"><h3 style="margin:0 0 6px">🧥 الأزياء من Unity</h3><div class="muted">القطع تُرفع من داخل Unity (قائمة Tools ▸ Skins ▸ Upload Catalog) وتظهر هنا. القطعة الثلاثية الأبعاد تبقى داخل اللعبة والموقع يتحكم في السعر والتوزيع فقط.</div>'+
      '<div class="row" style="margin-top:10px"><button class="btn sec sm" data-skinrefresh="1" style="flex:none">🔄 تحديث الكتالوج</button></div></div>';
    if(c.bases.length)h+='<div class="card" style="margin-top:10px"><b>الشخصيات الأساسية (Base):</b> '+c.bases.map(x=>'<span class="pill">'+esc(x.name||x.id)+' <code>'+esc(x.id)+'</code></span>').join(' ')+'</div>';
    if(!c.parts.length)return b.innerHTML=h+'<div class="empty-msg">لا توجد قطع بعد. ارفع الكتالوج من Unity أولاً.</div>';
    const pending=c.parts.filter(p=>!skinItemOf(p.id)).length;
    h+='<div class="card" style="margin-top:10px"><div class="row"><div><label class="f">إضافة كل غير المضاف ('+pending+') بسعر</label><input type="number" id="skallp" min="0" value="0"></div><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="skallh"> مخفية عن المتجر (للعجلة/التصريح/الأكواد)</label><button class="btn sm" data-skinaddall="1" style="flex:none">إضافة الكل</button></div></div>';
    const cats=[...new Set(c.parts.map(p=>p.cat||'Other'))];
    cats.forEach(cat=>{
      h+='<h3>'+esc(skinCatName(cat))+'</h3><div class="grid wide">'+c.parts.filter(p=>(p.cat||'Other')===cat).map(p=>{
        const it=skinItemOf(p.id);
        return '<div class="card item">'+visual('skin',p.img)+'<div class="nm">'+esc(p.name||p.id)+'</div><span class="tag">'+esc(p.id)+(p.agent?' · '+esc(p.agent):'')+'</span>'+
          '<div class="row" style="width:100%;align-items:center"><label class="btn sec sm" style="cursor:pointer;margin:0">🖼️ تغيير صورة البطاقة<input type="file" hidden accept="image/png,image/jpeg,image/webp" data-skcard="'+esc(p.id)+'"></label>'+(p.custom?'<button class="btn sec sm" data-skcardreset="'+esc(p.id)+'">↩︎ الأصلية</button><span class="tag">صورة مخصصة</span>':'')+'</div>'+
          (it?'<span class="tag">'+skinStatus(it)+'</span>':'<span class="tag">⬜ لم تُضف بعد (محفوظة في الأرشيف)</span>')+
          '<div class="row" style="width:100%"><input type="number" min="0" value="'+(it?it.price:0)+'" data-skp="'+esc(p.id)+'" style="min-width:70px"><select data-skc="'+esc(p.id)+'"><option value="gems">الجواهر</option>'+S.cur.map(x=>'<option value="'+esc(x.id)+'"'+(it&&it.cur===x.id?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></div>'+
          skinTimeCtl(p.id,it)+
          '<label style="display:flex;gap:6px;align-items:center;font-size:12px"><input type="checkbox" data-skh="'+esc(p.id)+'"'+(it&&it.hidden?' checked':'')+'> مخفي عن المتجر</label>'+
          (it?'<button class="btn sm" data-skinsave="'+esc(p.id)+'">'+(it.arch||(it.until&&it.until<=now())?'إرجاع للمتجر بهذه الإعدادات':'حفظ التعديل')+'</button>'+(it.arch?'':'<button class="btn sec sm" data-skinarch="'+esc(p.id)+'">📦 أرشفة</button>'):'<button class="btn sm" data-skinadd="'+esc(p.id)+'">إضافة</button>')+'</div>';
      }).join('')+'</div>';
    });
    b.innerHTML=h;
    b.querySelectorAll('[data-skcard]').forEach(inp=>{inp.onchange=()=>{const f=inp.files[0];if(!f)return;run(async()=>{await devSkinCard(inp.dataset.skcard,f);await devCat(true);devSkins($('#devBody'));toast('تم تغيير صورة البطاقة ✓','ok')})}});
  }).catch(e=>{b.innerHTML='';handleErr(e)});
}
/* ===================== المطور: لاعب (خزانة / جواهر) ===================== */
async function devPlayerLoad(id){
  const r=await api.s('GetUserData',{PlayFabId:id,Keys:PLAYER_KEYS});
  return parsePlayer(r.Data||{});
}
async function devPlayerRemoveItem(id,type,iid){
  if(type==='skin'){
    const r0=await api.s('GetUserData',{PlayFabId:id,Keys:['Owned','EquippedSkin']});
    const g0=k=>(r0.Data||{})[k]?r0.Data[k].Value:'';
    const ow=pj(g0('Owned'),{});ow.skin=(ow.skin||[]).filter(x=>x!==iid);
    await api.s('UpdateUserData',{PlayFabId:id,Data:{Owned:JSON.stringify(ow)}});
    const it=itemById(iid),m=pj(g0('EquippedSkin'),{});
    if(it&&it.cat&&m[it.cat]===it.part){delete m[it.cat];
      if(Object.keys(m).length)await api.s('UpdateUserData',{PlayFabId:id,Data:{EquippedSkin:JSON.stringify(m)}});
      else await api.s('UpdateUserData',{PlayFabId:id,KeysToRemove:['EquippedSkin']});}
    return;
  }
  const T=TKEY[type];
  const r=await api.s('GetUserData',{PlayFabId:id,Keys:['Owned','Equipped'+T+'Id']});
  const g=k=>(r.Data||{})[k]?r.Data[k].Value:'';
  const owned=pj(g('Owned'),{});
  owned[type]=(owned[type]||[]).filter(x=>x!==iid);
  await api.s('UpdateUserData',{PlayFabId:id,Data:{Owned:JSON.stringify(owned)}});
  if(g('Equipped'+T+'Id')===iid){
    const keys=['Equipped'+T+'Url','Equipped'+T+'Id'];
    if(type==='frame')keys.push('EquippedFrameScale','EquippedFrameFx');
    await api.s('UpdateUserData',{PlayFabId:id,KeysToRemove:keys});
  }
}
async function devPlayerAddCur(id,c,n){
  if(!c||c==='gems')return devPlayerAddGems(id,n);
  const r=await api.s('GetUserData',{PlayFabId:id,Keys:['Wallet']});
  const w=pj(((r.Data||{}).Wallet||{}).Value,{});
  w[c]=Math.max(0,(parseInt(w[c],10)||0)+n);
  await api.s('UpdateUserData',{PlayFabId:id,Data:{Wallet:JSON.stringify(w)}});
  return w[c];
}
async function devPlayerRefund(id,c,n,itemName){
  n=Math.max(0,Math.floor(Number(n)||0));if(!n)return 0;
  await devPlayerAddCur(id,c,n);
  try{await devSendMailOnce(id,{id:'rf_'+Date.now().toString(36),ts:now(),from:'الإدارة',title:'↩︎ استرجاع ثمن «'+(itemName||'عنصر')+'»',
    body:'تم سحب «'+(itemName||'العنصر')+'» من خزانتك وأُرجع لك '+fmt(n)+' '+curName(c||'gems')+' كما دفعتها.',kind:'text'})}catch(e){}
  return n;
}
async function devPlayerAddGems(id,n){
  const r=await api.s('GetUserData',{PlayFabId:id,Keys:['Gems']});
  const cur=parseInt(((r.Data||{}).Gems||{}).Value,10)||0;
  const v=Math.max(0,cur+n);
  await api.s('UpdateUserData',{PlayFabId:id,Data:{Gems:String(v)}});
  try{await api.s('UpdatePlayerStatistics',{PlayFabId:id,Statistics:[{StatisticName:'Gems',Value:v}]})}catch(e){}
  return v;
}
function devPlayer(b){
  b.innerHTML='<div class="card"><h3 style="margin-top:0">إدارة لاعب</h3><div class="row"><input type="text" id="pt" list="pl" placeholder="ايدي أو اسم اللاعب" style="direction:ltr;text-align:start" autocomplete="off" value="'+esc(S.dev.ptarget||'')+'"><button class="btn" id="pgo" style="flex:none">فتح</button></div></div><div id="pbox" style="margin-top:12px"></div>'+playersDatalist();
  const draw=()=>{
    const box=$('#pbox'),c=S.dev.pcur;if(!box)return;
    if(!c){box.innerHTML='';return}
    const d=c.d,e=d.eq;
    let h='<div class="card"><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">'+
      stackHtml({avatar:e.avatarUrl||d.defs.avatar,frame:e.frameUrl||d.defs.frame,scale:e.frameUrl?e.frameScale:1,fx:e.frameUrl?e.fx.t:'none',fxs:e.fx.s,badge:e.badgeUrl||d.defs.badge,verified:S.verify.ids.includes(c.id)})+
      '<div style="flex:1;min-width:140px"><b>'+esc(c.username||'—')+'</b><div><code class="id">'+esc(c.id)+'</code></div><div class="price">💎 '+fmt(d.gems)+'</div>'+
      S.cur.map(x=>'<span class="pill">'+curIcon(x.id)+' <b>'+fmt(d.wallet[x.id]||0)+'</b></span> ').join('')+'</div></div>'+
      '<div class="row" style="margin-top:12px"><input type="number" id="pg" placeholder="جواهر (+ إضافة / − خصم)" style="max-width:220px"><button class="btn ok sm" id="pgb" style="flex:none">تطبيق على الجواهر</button><button class="btn sec sm" data-mailto="'+esc(c.id)+'" style="flex:none">✉️ رسالة / هدية</button></div></div>';
    ALL_TYPES.forEach(t=>{
      const ids=d.owned[t]||[];
      h+='<h3>'+TYPE_PLURAL[t]+' ('+ids.length+')</h3>'+(ids.length?'<div class="grid">'+ids.map(i=>{
        const it=itemById(i);
        return '<div class="card item">'+(it?visual(t,it.img,it.scale,it.fx,it.fxs):'<div class="vis empty">؟</div>')+'<div class="nm">'+esc(it?it.name:i)+'</div><button class="btn bad sm" data-pdel="'+t+'|'+esc(i)+'">حذف من الخزانة</button></div>';
      }).join('')+'</div>':'<div class="muted">لا يملك شيئاً</div>');
    });
    box.innerHTML=h;
    $('#pgb').onclick=()=>busy(async()=>{try{
      const n=parseInt($('#pg').value,10);if(!n)throw new Error('اكتب عدداً (يمكن أن يكون سالباً)');
      const v=await devPlayerAddGems(c.id,n);c.d.gems=v;toast('الرصيد الجديد: '+fmt(v),'ok');draw();
    }catch(e){handleErr(e)}});
  };
  S.dev.pdraw=draw;
  const open=()=>busy(async()=>{try{
    const t=await devResolve($('#pt').value);S.dev.ptarget=$('#pt').value;
    S.dev.pcur={id:t.id,username:t.username,d:await devPlayerLoad(t.id)};draw();
  }catch(e){handleErr(e)}});
  $('#pgo').onclick=open;$('#pt').onkeydown=e=>{if(e.key==='Enter')open()};
  draw();
}
/* ===================== المطور: الأدمن ===================== */
const ADMIN_PERMS=[['store','المتجر'],['cur','العملات'],['mail','البريد'],['codes','الأكواد'],['wheel','العجلة'],['pass','التصريح'],['skins','الأزياء'],['auction','المزاد'],['news','الأخبار'],['verify','التوثيق'],['help','المساعدة'],['player','إدارة لاعب'],['data','البيانات'],['site','إعدادات الموقع']];
async function devAdminsFresh(){return pj((await getServer(['Admins'])).Admins,[])}
async function devSaveAdmin(a){
  const l=await devAdminsFresh(),i=l.findIndex(x=>x.id===a.id);
  if(i>=0)l[i]=a;else l.push(a);
  await setTitle('Admins',JSON.stringify(l));
}
async function devDelAdmin(id){await setTitle('Admins',JSON.stringify((await devAdminsFresh()).filter(x=>x.id!==id)))}
const permChecks=sel=>'<div class="chips" style="flex-wrap:wrap">'+ADMIN_PERMS.map(([k,l])=>'<label class="chip" style="cursor:pointer"><input type="checkbox" class="apm" value="'+k+'"'+((sel||[]).includes(k)?' checked':'')+'> '+l+'</label>').join('')+'</div>';
const readPerms=root=>[...root.querySelectorAll('.apm')].filter(x=>x.checked).map(x=>x.value);
async function adminCheckin(){
  const core=await freshCore(),today=new Date().toISOString().slice(0,10);
  const L=Object.assign({last:'',streak:0,log:[]},core.adminLog||{});
  if(L.last===today)throw new PFError('Admin','سجّلت حضورك اليوم بالفعل');
  const y=new Date(Date.now()-864e5).toISOString().slice(0,10);
  L.streak=L.last===y?L.streak+1:1;L.last=today;L.log=[today].concat(L.log||[]).slice(0,30);
  await saveData({AdminLog:L});await freshCore();
  return L;
}
function devAdmins(b){
  b.innerHTML='<div class="card"><h3 style="margin-top:0">إضافة أدمن</h3><label class="f">اسم اللاعب أو ايديه</label><input type="text" id="an" list="pl" style="direction:ltr;text-align:start" autocomplete="off">'+
   '<label class="f">الميزات التي تظهر له (الباقي مخفي عنه)</label><div id="apx">'+permChecks([])+'</div>'+
   '<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="adl"> مهمة: تسجيل حضور يومي (يظهر لك آخر حضور له)</label>'+
   '<button class="btn" id="aadd" style="margin-top:12px;width:100%">حفظ الأدمن</button>'+
   '<div class="note">الأدمن يدخل بحسابه العادي ثم يضغط «🛡️ الإدارة» ويلصق المفتاح السري الذي تعطيه له. <b>مهم:</b> الصلاحيات هنا تنظّم ما يظهر له في الواجهة فقط؛ أي شخص يملك المفتاح السري يستطيع تقنياً فعل كل شيء عبر PlayFab، فلا تعطه إلا لشخص تثق به. الحماية الكاملة تحتاج خادماً أو CloudScript.</div></div>'+
   '<h3>الأدمن الحاليون</h3><div id="al"></div>'+playersDatalist();
  $('#aadd').onclick=()=>busy(async()=>{try{
    const t=await devResolve($('#an').value);const p=readPerms($('#apx'));
    if(!p.length)throw new Error('اختر ميزة واحدة على الأقل');
    await devSaveAdmin({id:t.id,n:t.username,p,dl:$('#adl').checked});
    await devCat(true);toast('تم حفظ الأدمن ✓','ok');devBody();
  }catch(e){handleErr(e)}});
  const al=S.admins||[];
  $('#al').innerHTML=al.length?'<div class="list">'+al.map(a=>'<div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>'+esc(a.n||'—')+'</b><code class="id">'+esc(a.id)+'</code>'+(a.dl?'<span class="tag" data-alog="'+esc(a.id)+'">حضور يومي</span>':'')+'<span style="flex:1"></span>'+
    '<button class="btn sec sm" data-admedit="'+esc(a.id)+'">الصلاحيات</button><button class="btn sec sm" data-mailto="'+esc(a.id)+'">✉️ رسالة / هدية</button><button class="btn bad sm" data-admdel="'+esc(a.id)+'">حذف</button></div>'+
    '<div class="muted" style="margin-top:8px">'+(a.p||[]).map(k=>(ADMIN_PERMS.find(x=>x[0]===k)||[k,k])[1]).join(' · ')+'</div></div>').join('')+'</div>':'<div class="muted">لا يوجد أدمن</div>';
  al.filter(a=>a.dl).forEach(a=>api.s('GetUserData',{PlayFabId:a.id,Keys:['AdminLog']}).then(r=>{
    const L=pj(((r.Data||{}).AdminLog||{}).Value,{}),el=$('[data-alog="'+a.id+'"]');
    if(el)el.textContent='آخر حضور: '+(L.last||'—')+' · سلسلة '+(L.streak||0)+' يوم';
  }).catch(()=>{}));
}
function devAdminEditModal(id){
  const a=(S.admins||[]).find(x=>x.id===id);if(!a)return;
  modal('<h3>صلاحيات '+esc(a.n||id)+'</h3><div id="pem">'+permChecks(a.p)+'</div><label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="pedl"'+(a.dl?' checked':'')+'> تسجيل حضور يومي</label><div class="row" style="margin-top:14px"><button class="btn" id="pes">حفظ</button><button class="btn sec" data-close>إلغاء</button></div>',(ov,close)=>{
    $('#pes',ov).onclick=()=>busy(async()=>{try{
      const p=readPerms($('#pem',ov));if(!p.length)throw new Error('اختر ميزة واحدة على الأقل');
      await devSaveAdmin({id:a.id,n:a.n,p,dl:$('#pedl',ov).checked});await devCat(true);close();toast('تم الحفظ ✓','ok');devBody();
    }catch(e){handleErr(e)}});
  });
}
function openAdminLogin(){
  modal('<h3>🛡️ دخول الإدارة</h3><p class="muted">الصق المفتاح السري الذي أعطاك إياه المطور. يُحفظ في متصفحك فقط.</p><input type="password" id="ak" autocomplete="off"><label class="muted" style="display:flex;gap:6px;align-items:center;margin-top:8px"><input type="checkbox" id="akr"> تذكّر على هذا الجهاز</label><div class="row" style="margin-top:14px"><button class="btn" id="ago">دخول</button><button class="btn sec" data-close>إلغاء</button></div>',(ov,close)=>{
    $('#ago',ov).onclick=()=>busy(async()=>{try{
      const a=(S.admins||[]).find(x=>S.me&&x.id===S.me.id);if(!a)throw new Error('حسابك ليس أدمن');
      const val=$('#ak',ov).value.trim();if(!val)throw new Error('الصق المفتاح السري');
      try{sessionStorage.removeItem('cm_secret');localStorage.removeItem('cm_secret');(($('#akr',ov).checked)?localStorage:sessionStorage).setItem('cm_secret',val)}catch(e){}
      await getServer(['StoreIndex']);
      S.dev.ok=true;S.dev.admin={p:a.p||[],dl:!!a.dl};S.dev.loaded=false;S.dev.tab=(a.p||[])[0]||'help';S.view='dev';close();render();
    }catch(e){handleErr(e)}});
  });
}
/* ===================== المطور: إعدادات الموقع ===================== */
const SITE_TABS=[['store','المتجر'],['vault','الخزانة'],['mail','البريد'],['free','الجوائز المجانية'],['pass','التصريح'],['auction','المزاد'],['wheel','الحظ'],['news','الأخبار'],['players','اللاعبون'],['lb','المتصدرين'],['redeem','استرداد المكافآت'],['help','المساعدة']];
async function devSetupStats(){
  const out=[];
  for(const n of ['Gems','HelpOpen']){
    try{await api.a('CreatePlayerStatisticDefinition',{StatisticName:n,VersionChangeInterval:'Never',AggregationMethod:'Last'});out.push(n+': تم الإنشاء')}
    catch(e){out.push(n+': '+(/exist|already/i.test(e.message||'')?'موجود مسبقاً':e.message))}
  }
  return out;
}
function devSite(b){
  const c=Object.assign({theme:'dark',acc:'#7c5cff',title:'',bgc:'',hide:[]},S.site||{});
  b.innerHTML='<div class="card"><h3 style="margin-top:0">شكل الموقع</h3>'+
   '<div class="row"><div><label class="f">اسم الموقع</label><input type="text" id="stt" maxlength="30" value="'+esc(c.title)+'" placeholder="متجر اللعبة"></div>'+
   '<div><label class="f">الثيم (الغلاف)</label><select id="sth">'+Object.keys(THEMES).map(k=>'<option value="'+k+'"'+(c.theme===k?' selected':'')+'>'+THEMES[k].n+'</option>').join('')+'</select></div>'+
   '<div style="flex:none"><label class="f">لون التمييز</label><input type="color" id="sta" value="'+hexOk(c.acc,'#7c5cff')+'"></div>'+
   '<div style="flex:none"><label class="f">لون الخلفية (اختياري)</label><input type="color" id="stb" value="'+hexOk(c.bgc,'#0f1117')+'"><label class="muted" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="stbo"'+(c.bgc?' checked':'')+'> استعمله</label></div></div>'+
   '<h3>الميزات الظاهرة للمستخدمين (أزل العلامة لإخفاء ميزة)</h3><div class="chips" style="flex-wrap:wrap">'+SITE_TABS.map(([k,l])=>'<label class="chip" style="cursor:pointer"><input type="checkbox" class="sht" value="'+k+'"'+(c.hide.includes(k)?'':' checked')+'> '+l+'</label>').join('')+'</div>'+
   '<div class="row" style="margin-top:14px"><button class="btn" id="sts">حفظ ونشر</button><button class="btn sec" id="str">إعادة الافتراضي</button></div></div>'+
   '<div class="card" style="margin-top:12px"><h3 style="margin-top:0">تفعيل المتصدرين والمساعدة</h3><p class="muted">1) من PlayFab Game Manager ← Settings ← API Features فعّل «Allow client to post player statistics». 2) اضغط الزر ليُنشئ إحصائيتي Gems و HelpOpen.</p><button class="btn sec" id="sstat">إنشاء الإحصائيات</button><div id="sres" class="muted" style="margin-top:8px"></div></div>';
  const read=()=>({title:$('#stt').value.trim(),theme:$('#sth').value,acc:$('#sta').value,bgc:$('#stbo').checked?$('#stb').value:'',hide:$$('.sht').filter(x=>!x.checked).map(x=>x.value)});
  const live=()=>{S.site=read();applySite()};
  ['#stt','#sth','#sta','#stb','#stbo'].forEach(s=>{$(s).oninput=live;$(s).onchange=live});
  $('#sts').onclick=()=>busy(async()=>{try{
    const cfg=read();await setTitle('SiteCfg',JSON.stringify(cfg));S.site=cfg;applySite();toast('تم الحفظ والنشر ✓','ok');
  }catch(e){handleErr(e)}});
  $('#str').onclick=()=>busy(async()=>{try{await setTitle('SiteCfg',null);S.site={};applySite();toast('تمت إعادة الافتراضي','ok');devSite(b)}catch(e){handleErr(e)}});
  $('#sstat').onclick=()=>busy(async()=>{try{$('#sres').innerHTML=(await devSetupStats()).map(esc).join('<br>')}catch(e){handleErr(e)}});
}
/* ===================== العجلة: شكل + زر الجائزة ===================== */
function rwButton(init){
  let cur=init||{k:'gems',n:100};
  const el=document.createElement('button');el.type='button';el.className='rwb';
  const draw=()=>{el.innerHTML='<span class="rwline" style="flex:1">'+rwHtml(cur)+'</span><span class="rwe">✎ تغيير</span>'};
  draw();
  el.onclick=()=>modal('<h3>اختر الجائزة</h3><div id="rwbm"></div><div class="row" style="margin-top:14px"><button class="btn" id="rwbok">تأكيد</button><button class="btn sec" data-close>إلغاء</button></div>',(ov,close)=>{
    const pk=rwPicker(cur,{});$('#rwbm',ov).appendChild(pk.el);
    $('#rwbok',ov).onclick=()=>{try{cur=pk.get();close();draw();el.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){toast(e.message,'err')}};
  });
  return {el,get:()=>cur};
}

/* ===================== الأحداث العامة ===================== */
const run=fn=>busy(async()=>{try{await fn()}catch(x){handleErr(x)}});
const H={
  act:v=>{if(v==='dev'){S.dev.ok?(S.view='dev',render()):openDevLogin()}else if(v==='logout')logout();else if(v==='refresh')run(refreshAll);else if(v==='admin'){(S.dev.admin&&hasSecret())?(S.view='dev',render()):openAdminLogin()}},
  tab:v=>{S.tab=v;render()},
  filter:v=>{S.filter=v;render()},
  buy:v=>run(()=>buyItem(v)),
  equip:v=>run(()=>equipItem(v)),
  unequip:v=>run(()=>unequip(v)),
  mail:v=>openMail(v),
  claimfree:v=>run(async()=>{await claimFree(v);render()}),
  spin:v=>uiSpin(+v),
  wsel:v=>{S.wsel=v;S.wheelSel=v;S.wrot=0;render()},
  pclaim:v=>{const [L,t]=v.split('|');run(async()=>{await claimPass(+L,t);render()})},
  pbuy:()=>run(async()=>{await buyPremium();render()}),
  rpage:v=>{S.rpage=(S.rpage||0)+(+v);render()},
  devtab:v=>{S.dev.tab=v;renderDev()},
  useref:v=>{const o=U.orig[v];if(o&&U.form)U.form.setRef(v,o.url,o.size)},
  saveprice:v=>run(async()=>{
    const val=Math.max(0,parseInt($('[data-price="'+CSS.escape(v)+'"]').value,10)||0);
    await devUpdateItem(v,it=>{it.price=val});toast('تم حفظ السعر','ok');await devRenderStoreList(true);
  }),
  hide:v=>run(async()=>{await devUpdateItem(v,it=>{it.hidden=!it.hidden});await devRenderStoreList(true)}),
  arch:v=>run(async()=>{await devUpdateItem(v,it=>{it.arch=!it.arch;if(!it.arch)it.hidden=false});toast('تم','ok');await devRenderStoreList(true)}),
  skinsave:v=>devSkinSave(v),
  skinarch:v=>devSkinArch(v),
  skincardreset:v=>run(async()=>{await devSkinCardReset(v);await devCat(true);devSkins($('#devBody'));toast('رجعت الصورة الأصلية','ok')}),
  aucsel:v=>{S.aucSel=v;render()},
  bid:v=>run(async()=>{
    const el=$('#aucAmt');const r=await placeBid(v,el?el.value:0);
    if(r.synced===false)toast('✅ سُجّلت مزايدتك ('+fmt(r.amount)+' 💎) وجواهرك محجوزة بأمان — لكنها لم تظهر بعد في لوحة المتصدرين (حدّ استخدام API). ستُحتسب عند الإغلاق وتُصلَّح تلقائياً.','ok');
    else toast(r.paid?'تمت المزايدة: 💎 '+fmt(r.amount)+' (خُصم '+fmt(r.paid)+')':'تم تسجيل مزايدتك','ok');
    renderTop();render();
  }),
  aucsync:v=>run(async()=>{const r=await devAucSync(v);toast('فُحص '+r.scanned+' لاعب — صُحّحت '+r.fixed+' مزايدة في لوحة المتصدرين','ok')}),
  aucclose:async v=>{
    if(!await confirmBox('إنهاء المزاد الآن؟ سيتم ترتيب الفائزين، إرسال السكين برقم الإصدار والجوائز إلى بريدهم، وإرجاع جواهر الباقين. لا يمكن التراجع.'))return;
    run(async()=>{const r=await devAuctionClose(v,false);toast('تم: '+r.nWin+' فائز، '+r.nRef+' استرجاع','ok');await devCat(true);S.dev.aucList&&S.dev.aucList()});
  },
  auccancel:async v=>{
    if(!await confirmBox('إلغاء المزاد وإرجاع جواهر الجميع؟'))return;
    run(async()=>{const r=await devAuctionClose(v,true);toast('أُلغي المزاد — رجعت جواهر '+r.nRef+' لاعب','ok');await devCat(true);S.dev.aucList&&S.dev.aucList()});
  },
  auchide:v=>run(async()=>{await devAucUpdate(v,a=>{a.hidden=!a.hidden});await devCat(true);S.dev.aucList&&S.dev.aucList()}),
  aucdel:async v=>{
    if(!await confirmBox('حذف المزاد نهائياً من القائمة؟'))return;
    run(async()=>{
      const l=(await devAuctionList()).filter(x=>x.id!==v);await setTitle('Auctions',JSON.stringify(l));
      for(const k of ['AU_','AB_','AG_','AR_','AW_'])await setTitle(k+v,null);
      await devCat(true);S.dev.aucList&&S.dev.aucList();
    });
  },
  del:async v=>{
    const dit=S.dev.items.find(x=>x.id===v);
    if(dit&&dit.type==='skin'){
      if(!await confirmBox('الأزياء لا تُحذف: ستُنقل للأرشيف ويحتفظ بها من يملكها، ويمكنك إرجاعها للمتجر لاحقاً بسعر جديد. متابعة؟'))return;
      run(async()=>{await devUpdateItem(v,it=>{it.arch=true});toast('نُقلت للأرشيف','ok');await devRenderStoreList(true)});return;
    }
    if(!await confirmBox('حذف العنصر نهائياً؟ اللاعبون الذين يملكونه سيفقدون صورته من الخزانة (ما هو مجهّز في اللعبة يبقى).'))return;
    run(async()=>{await devDeleteItem(v);toast('تم الحذف','ok');await devRenderStoreList(true)});
  },
  curdel:async v=>{
    if(!await confirmBox('حذف العملة؟ ستختفي أرصدة اللاعبين منها والعناصر المسعّرة بها ستصبح غير قابلة للشراء.'))return;
    run(async()=>{await devDelCur(v);await devCat(true);toast('تم الحذف','ok');devBody()});
  },
  newsdel:async v=>{if(!await confirmBox('حذف الخبر؟'))return;run(async()=>{await devDelNews(v);toast('تم الحذف','ok');devBody()})},
  bcopy:v=>{const b=loadBatches().find(x=>x.id===v);if(b)copyText(b.codes.join('\n'))},
  bdel:async v=>{
    if(!await confirmBox('حذف هذه الدفعة من PlayFab؟ لن تعمل أكوادها بعد الآن.'))return;
    run(async()=>{await devDeleteBatch(v);toast('تم الحذف','ok');drawBatches()});
  },
  mailto:v=>{S.dev.mailTarget=v;S.dev.tab='mail';renderDev()},
  whide:v=>run(async()=>{await devWheelOp(v,w=>{w.hidden=!w.hidden});await devCat(true);devBody()}),
  wend:async v=>{if(!await confirmBox('إنهاء العجلة الآن ونقلها إلى الأرشيف؟'))return;run(async()=>{await devWheelOp(v,w=>{w.end=now()-1});await devCat(true);devBody()})},
  wdel:async v=>{if(!await confirmBox('حذف العجلة نهائياً؟'))return;run(async()=>{await devDeleteWheel(v);await devCat(true);toast('تم الحذف','ok');devBody()})},
  helpact:v=>{const [p,m,op]=v.split('|');run(async()=>{await devHelpSet(p,m,op);if(S.dev.help){if(op==='del')S.dev.help=S.dev.help.filter(x=>!(x.pid===p&&x.m.id===m));else S.dev.help.forEach(x=>{if(x.pid===p&&x.m.id===m)x.m.h=op==='done'?1:0})}if(S.dev.helpRedraw)S.dev.helpRedraw();toast('تم','ok')})},
  helpreply:v=>devHelpReplyModal(v),
  admedit:v=>devAdminEditModal(v),
  admdel:async v=>{if(!await confirmBox('حذف هذا الأدمن؟'))return;run(async()=>{await devDelAdmin(v);await devCat(true);toast('تم الحذف','ok');devBody()})},
  unequipskin:v=>run(()=>unequipSkin(v)),
  skinadd:v=>devSkinAdd(v),
  skinaddall:()=>devSkinAddAll(),
  skinrefresh:()=>devSkins($('#devBody'),true),
  pdel:async v=>{
    const [ty,iid]=v.split('|'),c=S.dev.pcur;if(!c)return;
    const it=itemById(iid);
    const copts='<option value="gems">الجواهر</option>'+S.cur.map(x=>'<option value="'+esc(x.id)+'"'+(it&&it.cur===x.id?' selected':'')+'>'+esc(x.name)+'</option>').join('');
    modal('<h3>حذف «'+esc(it?it.name:iid)+'» من خزانة '+esc(c.username||'اللاعب')+'</h3><p class="muted">إن كان مجهّزاً يرجع الأصلي في اللعبة. تقدر ترجع للاعب ثمنه كما خسره (المبلغ مقترح من سعر المتجر الحالي وتقدر تعدّله):</p>'+
      '<div class="row"><div><label class="f">المبلغ المُرجَع</label><input type="number" id="rfn" min="0" value="'+(it?(it.price||0):0)+'"></div><div><label class="f">العملة</label><select id="rfc">'+copts+'</select></div></div>'+
      '<div class="row" style="margin-top:14px"><button class="btn" id="rfok">حذف وإرجاع الثمن</button><button class="btn bad" id="rfno">حذف بدون إرجاع</button><button class="btn sec" data-close>إلغاء</button></div>',(ov,close)=>{
      const go=refund=>run(async()=>{
        await devPlayerRemoveItem(c.id,ty,iid);
        let back=0;if(refund)back=await devPlayerRefund(c.id,$('#rfc',ov).value,$('#rfn',ov).value,it&&it.name);
        close();c.d=await devPlayerLoad(c.id);if(S.dev.pdraw)S.dev.pdraw();
        toast(back?'تم الحذف وأُرجع '+fmt(back)+' للاعب ✓':'تم حذفه من خزانة اللاعب','ok');
      });
      $('#rfok',ov).onclick=()=>go(true);$('#rfno',ov).onclick=()=>go(false);
    });
  },
  wedit:v=>editWheelModal(v),
  wrestore:v=>restoreWheelModal(v)
};
const ACT_SEL=Object.keys(H).map(k=>'[data-'+k+']').join(',');
document.addEventListener('click',e=>{
  const t=e.target.closest(ACT_SEL);if(!t)return;
  for(const k of Object.keys(H)){if(k in t.dataset){H[k](t.dataset[k],t);return}}
});

/* تحديث دوري للبريد والرصيد */
async function poll(){
  if(!S.me||!S.d||S.view!=='app'||document.hidden)return;
  if(busyN||S.spinning)return;
  try{
    const ro=await api.c('GetUserReadOnlyData',{Keys:['Mailbox']});
    S.ro.mailbox=pj(((ro.Data||{}).Mailbox||{}).Value,[]);
    await freshCore();
    renderTop();renderTabs();
    if(S.tab==='mail'&&!$('#modal-root').children.length)$('#view').innerHTML=viewMail();
  }catch(e){handleErr(e,true)}
}
async function init(){
  try{const c=JSON.parse(localStorage.getItem('cm_site')||'null');if(c){S.site=c;applySite()}}catch(e){}
  if(!window.__CM_NOPOLL)fetchSelfVer().then(v=>{S.ver=v});
  render();
  if(await busy(restoreSession)){render()}
  if(typeof setInterval==='function'&&!window.__CM_NOPOLL)setInterval(poll,CFG.POLL_MS);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});
}

/* واجهة للاختبار فقط */
window.CM={devCur,devPlayer,devAucSync,devPlayerRefund,devPlayerAddCur,postAucStat,devSkinCard,devSkinCardReset,wheelLayHtml,layReady,layChase,wheelForm,encodeLayout,devWheel,editWheelModal,devAuction,devPass,placeBid,aucBoard,devAuctionCreate,devAuctionClose,devAuctionList,viewAuction,hydrateAuction,aucCardHtml,visibleAuctions,devSkinSave,devSkinArch,inStore,devSkins,devSkinLoad,devSkinAdd,unequipSkin,S,CFG,sha256,codeHash,pf,api,doLogin,doRegister,loadPlayer,freshCore,buyItem,equipItem,unequip,claimMail,claimFree,redeemCode,
  allMail,unreadMail,pendingFree,devAddItem,devLoadItems,devUpdateItem,devDeleteItem,devResolve,devSendMail,devListPlayers,devPlayerRow,devDeleteBatch,
  removeBackground,genCode,render,openMail,setMailState,logout,viewStore,viewVault,viewMail,viewFree,viewRedeem,devFindItem,setTitle,itemById,
  devAddCur,devDelCur,devCat,spinWheel,pickSlot,devSaveWheel,devWheelOp,devDeleteWheel,claimPass,buyPremium,passLevel,loadNews,devAddNews,devDelNews,
  devSetVerified,devSaveVerifyCfg,devPublishRoster,loadPublic,visibleWheels,applyReward,rwText,stackHtml,viewPass,viewWheel,wheelSvg,fmtCd,saveData,mountItemForm,rwPicker,devWheelsFresh,viewPlayers,hydratePlayers,hydrateNews,hydrateWheel,sendHelp,devScanHelp,devHelpSet,devLoadDefaults,devSaveDefaults,devReadOrig,devScanDefaults,viewHelp,wheelPreviewHtml,ownedRw,postStat,loadLeaderboard,hydrateLb,viewLb,devHelpReply,devHelpCandidates,devPlayerLoad,devPlayerRemoveItem,devPlayerAddGems,devSaveAdmin,devAdminsFresh,devDelAdmin,adminCheckin,applySite,tabsList,wst,wheelSvgFull,refreshAll,devSetupStats,siteHidden,isAdmin,rwButton,fnv,devSegmentProfiles};
init();
})();
