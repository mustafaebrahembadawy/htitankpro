import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,signOut,GoogleAuthProvider,signInWithPopup,signInWithRedirect,getRedirectResult,setPersistence,browserLocalPersistence,browserSessionPersistence} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,doc,setDoc,getDoc,getDocs,addDoc,updateDoc,deleteDoc,query,where,orderBy,onSnapshot,serverTimestamp,increment,arrayUnion,arrayRemove,deleteField,writeBatch} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {getStorage,ref as storageRef,uploadBytesResumable,getDownloadURL,deleteObject} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";
import {firebaseConfig} from "./firebase-config.js";
import {LOCALE,tr} from "./i18n.js";
import {initAdmins} from "./admins.js";

const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getFirestore(app),storage=getStorage(app);
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const root=document.documentElement;

/* ---------- الأيقونات (نمط واحد: خطوط رفيعة) ---------- */
const IC={
 user:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
 users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
 chat:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
 logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
 login:'<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l-5-5 5-5M5 12h12" transform="translate(2 0)"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
 edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
 trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
 send:'<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
 back:'<path d="M9 18l6-6-6-6"/>',
 check:'<path d="M20 6L9 17l-5-5"/>',
 x:'<path d="M18 6L6 18M6 6l12 12"/>',
 phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
 whatsapp:'<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-.8.7a3.5 3.5 0 0 1-1.6-1.6l.7-.8-1-2z"/>',
 link:'<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L21 2M16 7l3 3"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 camera:'<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
 inbox:'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1z"/>',
 shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
 briefcase:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
 dollar:'<path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
 wallet:'<path d="M20 12V8H6a2 2 0 0 1 0-4h12v4"/><path d="M4 6v12a2 2 0 0 0 2 2h14v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>',
 bank:'<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M2 10l10-7 10 7z"/>',
 trend:'<path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
 coin:'<circle cx="12" cy="12" r="9"/><path d="M14.5 9a2.5 2.5 0 0 0-2.5-1.5c-1.4 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2A2.7 2.7 0 0 1 9.5 15M12 6v1.5M12 16.5V18"/>'
};
IC.pin='<path d="M12 17v5M9 3h6l-1 7 4 4v3H6v-3l4-4z"/>';
IC.mute='<path d="M13.7 21a2 2 0 0 1-3.4 0M18.6 13A18 18 0 0 1 18 8M6.3 6.3C6 6.8 6 7.4 6 8c0 7-3 9-3 9h14M18 8a6 6 0 0 0-9.3-5M2 2l20 20"/>';
IC.clip='<path d="M21 11l-9 9a6 6 0 0 1-8.5-8.5l9-9a4 4 0 0 1 5.7 5.7l-9 9a2 2 0 0 1-2.9-2.9l8.4-8.4"/>';
IC.mic='<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10a7 7 0 0 1-14 0M12 17v5"/>';
IC['chevron-down']='<path d="M6 9l6 6 6-6"/>';IC['chevron-up']='<path d="M6 15l6-6 6 6"/>';
IC.menu='<path d="M3 6h18M3 12h18M3 18h18"/>';
IC.home='<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>';
IC.flag='<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>';
const ic=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg>`;
document.querySelectorAll('[data-ic]').forEach(e=>e.innerHTML=ic(e.dataset.ic));

/* ---------- المظهر (فاتح / داكن) ---------- */
function setTheme(t){root.dataset.theme=t;try{localStorage.setItem('hti-theme',t)}catch(e){}document.querySelectorAll('[data-theme-btn]').forEach(b=>b.innerHTML=ic(t==='dark'?'sun':'moon'))}
setTheme(root.dataset.theme||'dark');

/* ---------- الأسئلة ---------- */
const SECT=['تكنولوجيا','عقارات','تجارة','صناعة','زراعة','التعليم','الخدمات'];
const Q={
 ent:{title:'بوست رائد أعمال',role:'رائد أعمال',qs:[['اسم المشروع','text'],['موقع المشروع','text'],['حجم المشروع',['صغير','متوسط','كبير']],['عدد سنوات تواجد المشروع في السوق','number'],['المبلغ المطلوب','number'],['ماذا تطلب من المستثمر؟','area']]},
 inv:{title:'بوست مستثمر',role:'مستثمر',qs:[['المنطقة','text'],['المبلغ المتاح للاستثمار','number'],['القطاع',SECT],['التفاصيل','area']]}
};
const ALIAS={'القطاع':'القطاع المفضل','التفاصيل':'ماذا تتوقع من المشروع؟'};

/* ---------- الحالة العامة ---------- */
let me=null,isAdmin=false,busy=false,kind='ent',editId=null,formReady=false;
let curConv=null,roMode=false,CV=null,MSGS=[],PRES=null,presFor=null,forceBottom=false,tyT=0,stT=null,tyTimer=null;
let seenInit=false,hb=null,presOn=false,PD=null,viewUid=null,viewName='';
const subs={},P={},R={},U={},PC={},seenTs={};
let staff=null,replyTo='';
function setReply(t){replyTo=String(t||'').slice(0,80);$('replyText').textContent=replyTo;$('replyBar').hidden=!replyTo}
$('replyX').onclick=()=>setReply('');
let BN={},USNAP=null,RPSNAP=null;

function listen(key,q,cb,err){if(subs[key])subs[key]();subs[key]=onSnapshot(q,cb,e=>{console.error(e);err&&err(e)})}
function unlisten(key){if(subs[key]){subs[key]();delete subs[key]}}
function stopAll(){Object.keys(subs).forEach(unlisten)}
let tt;function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2800)}
function errMsg(e){const c=e&&e.code||'';if(c.includes('invalid-credential')||c.includes('wrong-password')||c.includes('user-not-found'))return'الجيميل أو كلمة المرور غير صحيحة';if(c.includes('email-already'))return'هذا الجيميل مسجل بالفعل';if(c.includes('weak-password'))return'كلمة المرور يجب أن تكون 6 أحرف على الأقل';if(c.includes('invalid-email'))return'الجيميل غير صحيح';if(c.includes('network'))return'تحقق من الاتصال بالإنترنت';if(c.includes('permission'))return'تحقق من قواعد Firestore وStorage وصلاحيات الحساب';if(c.startsWith('storage/'))return'تعذر رفع المرفق: '+c;if(c.includes('unauthorized-domain'))return'أضف رابط الموقع في Authorized domains داخل Firebase';if(c.includes('account-exists-with-different-credential'))return'هذا الجيميل مسجل بطريقة دخول أخرى';if(c.includes('api-key')||c.includes('configuration-not-found')||c.includes('operation-not-allowed'))return'تأكد من إعدادات Firebase وتفعيل طريقة الدخول (Email/Password و Google)';return'حدث خطأ: '+(c||(e&&e.message)||'')}
const time=x=>x.createdAt?.seconds??9e12;
const fmtDT=ts=>ts?.seconds?new Date(ts.seconds*1000).toLocaleString(LOCALE,{weekday:'long',year:'numeric',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'}):'الآن';
const fmtShort=ts=>ts?.seconds?new Date(ts.seconds*1000).toLocaleString(LOCALE,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'';
const fmtTime=ts=>ts?.seconds?new Date(ts.seconds*1000).toLocaleTimeString(LOCALE,{hour:'numeric',minute:'2-digit'}):'';

/* ---------- التنقل (زر الرجوع + السحب للرجوع) ---------- */
let navI=0;
function home(){return me?(me.pending?'complete':me.waiting?'waiting':isAdmin?'mod':'feed'):'login'}
function show(id){$('sheet').classList.remove('on');$('rsheet').classList.remove('on');document.querySelectorAll('.s').forEach(s=>s.classList.toggle('on',s.id===id));const el=$(id);if(el&&id!=='chat'){el.scrollTop=0;el.querySelectorAll('.scr').forEach(x=>x.scrollTop=0)}}
function go(id,data={}){history.pushState({s:id,i:++navI,...data},'');render({s:id,...data})}
function rootTo(id){navI=0;history.replaceState({s:id,i:0},'');render({s:id})}
function back(){const st=history.state;if(st&&st.i>0)history.back();else rootTo(home())}
window.addEventListener('popstate',e=>{const st=e.state||{s:home(),i:0};navI=st.i||0;render(st)});
function stopChat(){closeAtt();closeFwd();setReply('');$('msg').value='';$('msg').style.height='';['conv','msgs','pres'].forEach(unlisten);clearInterval(stT);clearTimeout(tyTimer);curConv=null;CV=null;MSGS=[];PRES=null;presFor=null}
function render(st){
  const id=st.s||'login';
  if(!me&&id!=='login'&&id!=='signup')return show('login');
  if(me&&(id==='login'||id==='signup'))return show(home());
  if(me&&me.pending&&id!=='complete')return show('complete');
  if(me&&me.waiting&&id!=='waiting')return show('waiting');
  if(me&&!me.waiting&&id==='waiting')return show(home());
  if(me&&!me.pending&&id==='complete')return show(home());
  if(isAdmin&&!['mod','chat','userProfile'].includes(id))return show('mod');
  if(!isAdmin&&id==='mod')return show('feed');
  stopChat();
  if(id==='chat'){if(!st.cid)return render({s:'chats'});enterConv(st.cid,isAdmin&&!!st.ro)}
  else if(id==='form'&&!formReady)return render({s:'feed'});
  else if(id==='profile')loadMyProfile();
  else if(id==='userProfile'){if(!st.uid)return render({s:'feed'});loadUserProfile(st.uid,st.name||'')}
  show(id);
}

/* ---------- نوافذ التأكيد والتعديل ---------- */
let dDone=null;
function dialog(msg,fields=[]){
  if(dDone)dDone(null);
  $('dMsg').textContent=msg;
  $('dFields').innerHTML=fields.map(([l,v],i)=>`<label>${l}</label>${String(v).includes('\n')||String(v).length>40?`<textarea id="d${i}" rows="4">${esc(v)}</textarea>`:`<input id="d${i}" value="${esc(v)}">`}`).join('');
  $('dlg').classList.add('on');
  return new Promise(res=>{dDone=ok=>{dDone=null;$('dlg').classList.remove('on');res(ok?fields.map((f,i)=>$('d'+i).value):null)}});
}
const ask=async m=>!!(await dialog(m));
$('dOk').onclick=()=>dDone&&dDone(true);
$('dNo').onclick=()=>dDone&&dDone(false);
$('dlg').onclick=e=>{if(e.target===$('dlg')&&dDone)dDone(false)};
window.addEventListener('popstate',()=>dDone&&dDone(false));

/* ---------- الخلفية المتحركة ---------- */
function buildBg(){
  const bg=$('bg'),small=innerWidth<600,n=small?9:15,sym=['$','%','$'],icons=['coin','wallet','bank','trend','dollar'];
  const r=(a,b)=>a+Math.random()*(b-a);let h='';
  for(let i=0;i<n;i++){
    const d=Math.random(),size=14+d*28,dur=42-d*18,k=i%6;
    let st=`left:${r(3,95)}%;width:${size}px;height:${size}px;font-size:${size}px;animation-duration:${dur}s;animation-delay:-${r(0,45)}s;--dx:${r(-50,50)}px;--r:${r(-30,30)}deg;--o:${(.08+(1-d)*.1).toFixed(3)}`;
    if(size>34)st+=';filter:blur(1.2px)';
    if(k===2){const s=r(4,8);h+=`<span class="fl dot" style="left:${r(3,95)}%;width:${s}px;height:${s}px;animation-duration:${r(26,44)}s;animation-delay:-${r(0,40)}s;--dx:${r(-30,30)}px;--r:0deg;--o:.3"></span>`}
    else if(k===4)h+=`<span class="fl" style="${st};width:30px;height:30px;--o:.35"><span class="coin">$</span></span>`;
    else if(k===0||k===5)h+=`<span class="fl" style="${st}">${sym[i%3]}</span>`;
    else h+=`<span class="fl" style="${st}">${ic(icons[i%5])}</span>`;
  }
  h+='<div class="chartbg"><svg viewBox="0 0 360 100" preserveAspectRatio="none"><path class="f" d="M0 85 L40 68 L80 76 L130 46 L180 56 L240 26 L300 36 L360 8 L360 100 L0 100Z"/><path d="M0 85 L40 68 L80 76 L130 46 L180 56 L240 26 L300 36 L360 8"/></svg></div>';
  bg.innerHTML=h;
}
buildBg();
let t0=performance.now();
function hideSplash(){setTimeout(()=>{const s=$('splash');if(!s)return;s.classList.add('out');setTimeout(()=>s.remove(),700)},Math.max(0,1600-(performance.now()-t0)))}
setTimeout(hideSplash,6000);
let io=null;
function reveal(){
  const els=document.querySelectorAll('.post:not(.in)');
  if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'));return}
  io=io||new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.05});
  els.forEach(e=>io.observe(e));
  setTimeout(()=>document.querySelectorAll('.post').forEach(e=>e.classList.add('in')),1600);
}

/* ---------- الملفات الشخصية (صور/نبذة) ---------- */
function getProfile(uid,force){if(force||!PC[uid])PC[uid]=getDoc(doc(db,'profiles',uid)).then(s=>s.exists()?s.data():null).catch(()=>null);return PC[uid]}
const okImg=s=>/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(s||'');
function paintAv(el,photo){if(okImg(photo)){el.style.backgroundImage=`url("${photo}")`;el.classList.add('has')}else{el.style.backgroundImage='';el.classList.remove('has')}}
function hydrateAv(){document.querySelectorAll('[data-prof]').forEach(el=>{if(el.dataset.done===el.dataset.prof)return;el.dataset.done=el.dataset.prof;getProfile(el.dataset.prof).then(p=>paintAv(el,p&&p.photo))})}
function contactLinks(list){
  return (list||[]).map(c=>{
    const v=String(c.v||'');
    if(c.t==='whatsapp'){const d=v.replace(/\D/g,'');return `<a class="cl" href="https://wa.me/${d}" target="_blank" rel="noopener">${ic('whatsapp')}<span>واتساب: ${esc(v)}</span></a>`}
    if(c.t==='phone'){const d=v.replace(/[^\d+]/g,'');return `<a class="cl" href="tel:${d}">${ic('phone')}<span>${esc(v)}</span></a>`}
    if(/^https?:\/\//i.test(v))return `<a class="cl" href="${esc(v)}" target="_blank" rel="noopener">${ic('link')}<span>${esc(v)}</span></a>`;
    return `<div class="cl">${ic('link')}<span>${esc(v)}</span></div>`;
  }).join('');
}
async function loadMyProfile(){
  const p=await getProfile(me.uid,true);
  PD={photo:p?.photo||'',contacts:(p?.contacts||[]).map(x=>({t:x.t,v:x.v}))};
  $('pName').textContent=me.name;$('pBio').value=p?.bio||'';paintAv($('pAv'),PD.photo);renderContacts();
}
function renderContacts(){
  $('pContacts').innerHTML=PD.contacts.map((c,i)=>`<div class="crow"><select data-ct="${i}"><option value="whatsapp" ${c.t==='whatsapp'?'selected':''}>واتساب</option><option value="phone" ${c.t==='phone'?'selected':''}>رقم الهاتف</option><option value="other" ${c.t==='other'?'selected':''}>أخرى</option></select><input data-cv="${i}" value="${esc(c.v)}" placeholder="الرقم أو الرابط"><button class="iconbtn" data-cdel="${i}" aria-label="حذف">${ic('x')}</button></div>`).join('');
}
$('pContacts').addEventListener('input',e=>{const i=e.target.dataset.cv;if(i!==undefined)PD.contacts[i].v=e.target.value});
$('pContacts').addEventListener('change',e=>{const i=e.target.dataset.ct;if(i!==undefined)PD.contacts[i].t=e.target.value});
$('bAddContact').onclick=()=>{PD.contacts.push({t:'whatsapp',v:''});renderContacts()};
/* الصورة تُحفظ فورًا وتظهر في كل الأماكن */
async function savePhoto(photo){
  try{
    await setDoc(doc(db,'profiles',me.uid),{name:me.name,photo},{merge:true});
    delete PC[me.uid];paintAv($('meAv'),photo);
    document.querySelectorAll(`[data-prof="${me.uid}"]`).forEach(e=>paintAv(e,photo));
    toast(photo?'تم تحديث الصورة':'تم حذف الصورة');
  }catch(e){toast(errMsg(e));const p=await getProfile(me.uid,true);PD.photo=p?.photo||'';paintAv($('pAv'),PD.photo)}
}
$('bPhoto').onclick=()=>$('pFile').click();
$('pFile').onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  const img=new Image,u=URL.createObjectURL(f);
  img.onload=()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),m=Math.min(img.width,img.height);x.drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,256,256);PD.photo=c.toDataURL('image/jpeg',.8);paintAv($('pAv'),PD.photo);URL.revokeObjectURL(u);savePhoto(PD.photo)};
  img.onerror=()=>toast('تعذر قراءة الصورة');img.src=u;e.target.value='';
};
$('bNoPhoto').onclick=async()=>{if(!await ask('هل تريد حذف الصورة؟'))return;PD.photo='';paintAv($('pAv'),'');savePhoto('')};
$('bSaveProfile').onclick=()=>busyBtn($('bSaveProfile'),async()=>{
  const contacts=PD.contacts.map(c=>({t:c.t,v:String(c.v).trim()})).filter(c=>c.v);
  try{await setDoc(doc(db,'profiles',me.uid),{name:me.name,bio:$('pBio').value.trim().slice(0,500),photo:PD.photo,contacts,updatedAt:serverTimestamp()});delete PC[me.uid];document.querySelectorAll(`[data-prof="${me.uid}"]`).forEach(e=>e.dataset.done='');hydrateAv();toast('تم حفظ الملف الشخصي')}
  catch(e){toast(errMsg(e))}
});
async function loadUserProfile(uid,name){
  viewUid=uid;viewName=name;$('uName').textContent=name;$('uBio').textContent='';$('uContacts').innerHTML='';paintAv($('uAv'),'');
  $('bUChat').hidden=uid===me.uid||isAdmin;
  const p=await getProfile(uid,true);if(viewUid!==uid)return;
  if(p?.name)$('uName').textContent=p.name;
  paintAv($('uAv'),p&&p.photo);$('uBio').textContent=p?.bio||'لا توجد نبذة بعد';$('uContacts').innerHTML=contactLinks(p?.contacts);
}
$('bUChat').onclick=()=>startChat(viewUid,viewName);

/* ---------- الدخول والتسجيل ---------- */
/* للتشخيص فقط: الصلاحية الحقيقية تأتي من وثيقة moderators/UID في Firestore */
const MOD_EMAILS=['admin@htitank.com'];
async function boot(user){
  let m=null;
  try{m=await getDoc(doc(db,'moderators',user.uid))}catch(e){console.error('moderators read',e);toast(errMsg(e))}
  const sa=await getDoc(doc(db,'admins',user.uid)).catch(()=>null);
  const sup=!!(m&&m.exists());
  if(!sup&&sa?.exists()&&!sa.data().active){await signOut(auth);toast('تم تعطيل هذا الحساب');return}
  if(!sup&&!sa?.exists()&&user.email?.endsWith('@admin.htitank.app')){await signOut(auth);toast('تم حذف هذا الحساب');return}
  if(sup||sa?.data()?.active){
    const own=await getDoc(doc(db,'users',user.uid)).catch(()=>null);
    staff={uid:user.uid,sup,data:sa?.data(),name:sa?.data()?.name||own?.data()?.name||user.displayName||'HTI Admin'};
    await setMode(true);return
  }
  if(MOD_EMAILS.includes((user.email||'').toLowerCase())){await signOut(auth);toast('حساب المودريتور غير مسجل في moderators. تأكد أن Document ID يساوي الـ UID');return}
  isAdmin=false;document.body.classList.remove('admin');
  const b=await getDoc(doc(db,'banned',user.uid)).catch(()=>null);
  if(b&&b.exists()){await signOut(auth);toast('تم إيقاف هذا الحساب');return}
  let u=null,failed=false;
  try{u=await getDoc(doc(db,'users',user.uid))}catch(e){failed=true}
  if(!failed&&!(u&&u.exists())){
    me={uid:user.uid,name:user.displayName||'',email:(user.email||'').toLowerCase(),pending:true};
    $('cName').value=me.name;$('cPhone').value='';rootTo('complete');return;
  }
  me={uid:user.uid,name:u&&u.exists()?u.data().name:user.email};
  if(u&&u.exists()&&u.data().approved===false){enterWaiting();return}
  startUser();startPresence();rootTo('feed');
}
/* حساب واحد بوضعين: الوضع يغيّر الواجهة فقط، والصلاحية تفرضها firestore.rules */
const GUARD=[['P','edit','#pend [data-ok],#pend [data-no]'],['A','delete','#pubL [data-del]'],['R','edit','#reqL [data-aok],#reqL [data-ano]'],['N','edit','[data-jok]'],['N','delete','[data-jno]'],['U','edit','#usersL [data-eduser],#statsL [data-eduser],[data-rban]'],['U','delete','[data-deluser]'],['B','delete','[data-rclose]'],['C','delete','[data-rdel],[data-wipeu],body.admin #bDelConv']];
const permCss=document.head.appendChild(document.createElement('style'));
async function setMode(admin){
  await stopPresence();stopAll();
  isAdmin=admin;me={uid:staff.uid,name:admin?'ADMINISTRATION':staff.name};
  document.body.classList.toggle('admin',admin);
  document.title='HTI TANK';
  permCss.textContent=staff.sup?'':GUARD.filter(([s,a])=>!staff.data?.perms?.[s]?.[a]).map(g=>g[2]+'{display:none!important}').join('');
  initAdmins(db,staff.uid,staff.sup,staff.data);
  if(admin){startMod();rootTo('mod')}else{startUser();startPresence();rootTo('feed')}
}
/* حساب جديد ينتظر موافقة الإدارة */
function enterWaiting(){
  me.waiting=true;rootTo('waiting');
  listen('self',doc(db,'users',me.uid),s=>{
    if(!me||!me.waiting)return;
    if(!s.exists()){toast('تم رفض طلب التسجيل');logout();return}
    if(s.data().approved!==false){
      unlisten('self');me.waiting=false;
      startUser();startPresence();rootTo('feed');toast('تمت الموافقة على حسابك');
    }
  });
}
onAuthStateChanged(auth,async u=>{
  if(busy)return;
  try{
    if(u)await boot(u);
    else{me=null;isAdmin=false;staff=null;permCss.textContent='';document.body.classList.remove('admin');stopAll();rootTo('login')}
  }catch(e){console.error('auth',e);toast('حدث خطأ: '+(e.message||e));rootTo('login')}
  finally{hideSplash()}
});
async function logout(){await stopPresence();stopAll();await signOut(auth)}
const keep=()=>setPersistence(auth,$('lRem').checked?browserLocalPersistence:browserSessionPersistence);
async function busyBtn(b,fn){
  if(b.disabled)return;
  b.disabled=true;b.classList.add('loading');
  try{await fn()}catch(err){toast(errMsg(err))}finally{b.disabled=false;b.classList.remove('loading')}
}
$('bEye').onclick=()=>{const i=$('lPass'),on=i.type==='password';i.type=on?'text':'password';$('bEye').setAttribute('aria-pressed',on)};
['lEmail','lPass'].forEach(x=>$(x).addEventListener('keydown',e=>{if(e.key==='Enter')$('bLogin').click()}));
$('bLogin').onclick=async()=>{
  let e=$('lEmail').value.trim().toLowerCase();const p=$('lPass').value;if(e&&!e.includes('@'))e+='@admin.htitank.app';
  if(!e||!p)return toast('أدخل الجيميل وكلمة المرور');
  await busyBtn($('bLogin'),async()=>{await keep();await signInWithEmailAndPassword(auth,e,p);$('lPass').value='';toast('تم تسجيل الدخول')});
};
$('bForgot').onclick=async()=>{
  const e=$('lEmail').value.trim().toLowerCase();
  if(!e)return toast('اكتب جيميلك في الخانة أولًا');
  if(!e.includes('@')){try{await setDoc(doc(db,'resetRequests',e),{at:serverTimestamp()})}catch(x){}return toast('تم إبلاغ المسؤول. تواصل معه')}
  try{await sendPasswordResetEmail(auth,e);toast('لو الجيميل مسجل، وصلك رابط إعادة تعيين كلمة المرور')}catch(err){toast(errMsg(err))}
};
$('bSignup').onclick=async()=>{
  const n=$('sName').value.trim(),e=$('sEmail').value.trim().toLowerCase(),ph=$('sPhone').value.trim(),p=$('sPass').value;
  if(!n||!e||!ph||!p)return toast('أكمل كل البيانات');
  busy=true;let c=null;
  try{
    c=await createUserWithEmailAndPassword(auth,e,p);
    await setDoc(doc(db,'users',c.user.uid),{name:n,email:e,phone:ph,approved:false,createdAt:serverTimestamp()});
    ['sName','sEmail','sPhone','sPass'].forEach(i=>$(i).value='');
    busy=false;await boot(c.user);toast('تم إنشاء الحساب');
  }catch(err){busy=false;if(c){await c.user.delete().catch(()=>{});await signOut(auth).catch(()=>{})}toast(errMsg(err))}
};

/* ---------- الدخول بحساب جوجل ---------- */
$('bGoogle').onclick=async()=>{
  const pr=new GoogleAuthProvider();pr.setCustomParameters({prompt:'select_account'});
  await busyBtn($('bGoogle'),async()=>{
  await keep();
  try{await signInWithPopup(auth,pr)}
  catch(err){
    const c=err&&err.code||'';
    if(c.includes('popup-blocked')||c.includes('operation-not-supported'))return signInWithRedirect(auth,pr).catch(e=>toast(errMsg(e)));
    if(c.includes('popup-closed')||c.includes('cancelled-popup'))return;
    toast(errMsg(err));
  }
  });
};
getRedirectResult(auth).catch(err=>toast(errMsg(err)));
$('bComplete').onclick=async()=>{
  if(!me||!me.pending)return;
  const n=$('cName').value.trim(),ph=$('cPhone').value.trim();
  if(!n||!ph)return toast('أكمل كل البيانات');
  try{
    await setDoc(doc(db,'users',me.uid),{name:n,email:me.email,phone:ph,approved:false,createdAt:serverTimestamp()});
    me.name=n;me.pending=false;
    enterWaiting();toast('تم إنشاء الحساب');
  }catch(e){toast(errMsg(e))}
};
$('bCancelC').onclick=logout;

/* ---------- الحضور (متصل / آخر ظهور) ---------- */
function beat(on){if(!me||isAdmin)return;return setDoc(doc(db,'presence',me.uid),{lastSeen:serverTimestamp(),online:on}).catch(()=>{})}
function startPresence(){presOn=true;beat(true);clearInterval(hb);hb=setInterval(()=>{if(!document.hidden)beat(true)},40000)}
async function stopPresence(){clearInterval(hb);if(presOn){presOn=false;await beat(false)}}
document.addEventListener('visibilitychange',()=>{if(presOn)beat(!document.hidden)});
window.addEventListener('pagehide',()=>{if(presOn)beat(false)});
function presText(){
  if(!PRES||!PRES.lastSeen?.seconds)return '';
  const ms=PRES.lastSeen.seconds*1000;
  if(PRES.online!==false&&Date.now()-ms<100000)return 'متصل الآن';
  return 'آخر ظهور: '+new Date(ms).toLocaleString(LOCALE,{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit'});
}

/* ---------- البوستات ---------- */
function card(p,act){
  return `<article class="post"><div class="phead"><button class="av" data-prof="${esc(p.authorId)}" data-name="${esc(p.authorName)}" aria-label="الملف الشخصي">${ic('user')}</button><div><div class="role"><span class="pill">${Q[p.type]?.role||''}</span>${esc(p.authorName)}</div><div class="when">${ic('clock')}<span>${fmtDT(p.createdAt)}</span></div></div></div>${(p.details||[]).map(x=>`<div class="det${/\n/.test(x.v)||String(x.v).length>35?' long':''}"><span>${esc(x.l==='القطاع المفضل'?'القطاع':x.l)}</span><span class="v${['حجم المشروع','القطاع','القطاع المفضل'].includes(x.l)?' choice':''}" dir="auto">${esc(x.v)}</span></div>`).join('')}${p.photo&&String(p.photo).startsWith('data:image/jpeg;base64,')?`<img class="pimg" src="${esc(p.photo)}" alt="">`:''}${act}</article>`;
}
function act(p){
  if(p.authorId!==me.uid)return `<button class="btn" data-chat="${esc(p.id)}">${ic('chat')}<span>مراسلة</span></button>`;
  if(p.reqType)return '<div class="note">طلبك قيد مراجعة الإدارة</div>';
  return `<div class="row"><button class="btn sec sm" data-edit="${esc(p.id)}">${ic('edit')}<span>طلب تعديل</span></button><button class="btn sec sm" data-reqdel="${esc(p.id)}">${ic('trash')}<span>طلب حذف</span></button></div>`;
}
/* ---------- دليل المستخدمين: البحث والمتصلون ---------- */
let DIR=[],ON={};
const norm=t=>String(t||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').trim();
const isOn=u=>{const p=ON[u];return !!p&&p.online!==false&&Date.now()-(p.lastSeen?.seconds||0)*1000<100000};
const person=(u,cls,inner)=>`<button class="${cls}" data-uid="${esc(u.id)}" data-uname="${esc(u.name)}"><span class="av${isOn(u.id)?' on':''}" data-prof="${esc(u.id)}">${ic('user')}</span>${inner}</button>`;
function drawFound(){
  const q=norm($('q').value);
  const a=q?DIR.filter(u=>u.id!==me.uid&&norm(u.name).includes(q)).sort((x,y)=>norm(y.name).startsWith(q)-norm(x.name).startsWith(q)||x.name.localeCompare(y.name,'ar')).slice(0,20):[];
  $('found').innerHTML=a.map(u=>person(u,'item',`<span class="imeta"><b>${esc(u.name)}</b></span>`)).join('')||(q?'<div class="empty">لا يوجد مستخدم بهذا الاسم</div>':'');
  hydrateAv();
}
function drawOnline(){
  const m=new Map();Object.values(P).forEach(p=>{if(p.status==='approved'&&p.authorId!==me.uid&&isOn(p.authorId))m.set(p.authorId,{id:p.authorId,name:p.authorName})});
  const box=$('online');box.hidden=!m.size;
  box.innerHTML=m.size?'<small class="otitle">متصلون الآن</small><div class="orow">'+[...m.values()].map(u=>person(u,'oitem',`<span class="sname">${esc(u.name)}</span>`)).join('')+'</div>':'';
  hydrateAv();
}
$('q').oninput=drawFound;
for(const id of ['found','online'])$(id).addEventListener('click',e=>{const b=e.target.closest('[data-uid]');if(b)go('userProfile',{uid:b.dataset.uid,name:b.dataset.uname})});
let onT;
/* علامات الصح: تم الاستلام / تمت القراءة */
const DL={},RD={};
function markRead(){
  if(!curConv||!CV||roMode||document.hidden||CV.lastFrom===me.uid)return;
  const u=CV.updatedAt?.seconds||0;
  if(u&&u>(RD[curConv]||0)&&(CV.readAt?.[me.uid]?.seconds||0)<u&&(RD[curConv]=u))updateDoc(doc(db,'conversations',curConv),{['readAt.'+me.uid]:serverTimestamp(),['deliveredAt.'+me.uid]:serverTimestamp()}).catch(()=>{});
}
document.addEventListener('visibilitychange',markRead);
function tick(m){
  const o=CV.participants.find(x=>x!==me.uid),t=m.createdAt?.seconds;
  if(!t||m.pending)return `<span class="tick">${ic('clock')}</span>`;
  const read=(CV.readAt?.[o]?.seconds||0)>=t,got=read||(CV.deliveredAt?.[o]?.seconds||0)>=t;
  return `<span class="tick${read?' read':''}" title="${read?'تمت القراءة':got?'تم الاستلام':'تم الإرسال'}"><svg viewBox="0 0 18 12" aria-hidden="true"><path d="M1 6.5 4.5 10 11 2"/>${got?'<path d="M8.5 9 9.5 10 16 2"/>':''}</svg></span>`;
}

function startUser(){
  seenInit=false;
  $('meAv').dataset.prof=me.uid;$('meAv').dataset.done='';hydrateAv();
  setDoc(doc(db,'profiles',me.uid),{name:me.name},{merge:true}).catch(e=>console.error(e));
  listen('dir',collection(db,'profiles'),s=>{DIR=s.docs.map(d=>({id:d.id,name:d.data().name||''})).filter(u=>u.name);drawFound()});
  listen('online',collection(db,'presence'),s=>{ON={};s.docs.forEach(d=>ON[d.id]=d.data({serverTimestamps:'estimate'}));drawOnline();drawFound()});
  clearInterval(onT);onT=setInterval(()=>{if(me&&!isAdmin)drawOnline()},30000);
  listen('ban',doc(db,'banned',me.uid),s=>{if(s.exists()){toast('تم إيقاف هذا الحساب');logout()}});
  listen('feed',query(collection(db,'posts'),where('status','==','approved')),s=>{
    const a=s.docs.map(d=>({id:d.id,...d.data()})).sort((x,y)=>time(y)-time(x));
    a.forEach(p=>P[p.id]=p);
    $('posts').innerHTML=a.length?a.map(p=>card(p,act(p))).join(''):'<div class="empty">لا توجد بوستات بعد. كن أول من ينشر.</div>';
    hydrateAv();reveal();drawOnline();syncHomeProfile();
  });
  CONVS={};CHATS=[];PREFS={pinned:[],muted:[]};
  const cleanPrefList=v=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'&&x.length>0))].slice(0,100):[];
  listen('prefs',doc(db,'chatPrefs',me.uid),s=>{const d=s.data()||{};PREFS={pinned:cleanPrefList(d.pinned),muted:cleanPrefList(d.muted)};drawChats();prefBtns()});
  listen('chats',query(collection(db,'conversations'),where('participants','array-contains',me.uid)),s=>{
    const all=s.docs.map(d=>({id:d.id,...d.data()}));
    CONVS=Object.fromEntries(all.map(c=>[c.id,c]));
    CHATS=all.filter(c=>c.lastMessage&&!(c.hiddenFor||[]).includes(me.uid));
    CHATS.forEach(c=>{
      const o=c.participants.find(x=>x!==me.uid),u=c.updatedAt?.seconds||0;
      if(seenInit&&c.lastFrom&&c.lastFrom!==me.uid&&u>(seenTs[c.id]||0)&&curConv!==c.id&&!has('muted',c.id))toast('رسالة جديدة من '+(c.names?.[o]||''));
      seenTs[c.id]=u;
      if(u&&c.lastFrom!==me.uid&&u>(DL[c.id]||0)&&(c.deliveredAt?.[me.uid]?.seconds||0)<u){DL[c.id]=u;updateDoc(doc(db,'conversations',c.id),{['deliveredAt.'+me.uid]:serverTimestamp()}).catch(()=>{})}
    });
    seenInit=true;drawChats();
  });
}
/* تثبيت وكتم: إعداد خاص بكل مستخدم في chatPrefs/{uid} */
let CONVS={},CHATS=[],PREFS={pinned:[],muted:[]};
const has=(k,id)=>PREFS[k].includes(id);
const flags=id=>(has('pinned',id)?ic('pin','cflag'):'')+(has('muted',id)?ic('mute','cflag'):'');
function syncHomeProfile(){
  if(!me||isAdmin)return;
  const avatar=$('meAv'),homeAvatar=$('homeProfileAvatar');
  if(avatar&&homeAvatar){homeAvatar.style.backgroundImage=avatar.style.backgroundImage||'';homeAvatar.classList.toggle('has',avatar.classList.contains('has'));}
  $('homeProfileName').textContent=me.name||'ملفي الشخصي';
  $('homeProfileFullName').textContent=me.name||'';
  $('homeProfileRole').textContent=tr('عضو HTI TANK');
  $('homeProfilePosts').textContent=String(Object.values(P).filter(p=>p.authorId===me.uid).length);
  $('homeProfileChats').textContent=String(CHATS.length);
  getProfile(me.uid).then(p=>{
    if(!p)return;
    if(p.photo)paintAv(homeAvatar,p.photo);
    $('homeProfileBio').textContent=p.bio||'أضف نبذة تعريفية إلى ملفك الشخصي.';
  });
}
function drawChats(){
  const a=[...CHATS].sort((x,y)=>has('pinned',y.id)-has('pinned',x.id)||(y.updatedAt?.seconds??9e12)-(x.updatedAt?.seconds??9e12));
  const total=a.reduce((t,c)=>t+(has('muted',c.id)?0:c.unread?.[me.uid]||0),0);
  const bd=$('badge');bd.textContent=total>99?'99+':total;bd.hidden=!total;document.title=total?`(${total}) HTI TANK`:'HTI TANK';
    $('chatList').innerHTML=a.length?a.map(c=>{const o=c.participants.find(x=>x!==me.uid),n=c.unread?.[me.uid]||0;return `<button class="item" data-conv="${esc(c.id)}"><div class="av" data-prof="${esc(o)}">${ic('user')}</div><div class="imeta"><b>${esc(c.names?.[o]||'')}${flags(c.id)}</b><small>${esc((c.lastMessage||'').slice(0,40))}</small></div><div class="iside"><span>${fmtShort(c.updatedAt)}</span>${n?`<span class="badge${has('muted',c.id)?' quiet':''}">${n}</span>`:''}</div></button>`}).join(''):'<div class="empty">لا توجد دردشات بعد. اضغط "مراسلة" على أي بوست لتبدأ.</div>';
    const homeChats=$('homeChatList');if(homeChats)homeChats.innerHTML=$('chatList').innerHTML;
    syncHomeProfile();
    hydrateAv();
}
const PREF_BTNS=[['pinned','pin','تثبيت المحادثة','إلغاء التثبيت','تم تثبيت المحادثة','تم إلغاء التثبيت'],['muted','mute','كتم الإشعارات','إلغاء الكتم','تم كتم الإشعارات','تم إلغاء الكتم']].map(([key,icon,on,off,done,undone])=>{
  const b=document.createElement('button');b.type='button';b.className=$('bDelConv').className+' pref';b.innerHTML=ic(icon);b.hidden=true;
  $('bDelConv').before(b);
  b.onclick=async()=>{
    if(!curConv||roMode||b.disabled)return;
    const was=has(key,curConv);b.disabled=true;
    try{await setDoc(doc(db,'chatPrefs',me.uid),{[key]:was?arrayRemove(curConv):arrayUnion(curConv)},{merge:true});toast(was?undone:done)}
    catch(e){toast(errMsg(e))}finally{b.disabled=false}
  };
  return {b,key,on,off};
});
function prefBtns(){
  PREF_BTNS.forEach(({b,key,on,off})=>{
    b.hidden=roMode||!curConv;
    const a=!b.hidden&&has(key,curConv),label=tr(a?off:on);
    b.setAttribute('aria-pressed',a);b.setAttribute('aria-label',label);b.title=label;
  });
}
/* صورة البوست (اختيارية) */
let postImg='';
function setPostImg(v){postImg=v||'';const i=$('fPrev');i.hidden=!postImg;if(postImg)i.src=postImg;else i.removeAttribute('src');$('bPDel').hidden=!postImg}
$('bPImg').onclick=()=>$('fImg').click();
$('bPDel').onclick=()=>setPostImg('');
$('fImg').onchange=e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  const img=new Image,u=URL.createObjectURL(f);
  img.onload=()=>{
    const c=document.createElement('canvas');let max=1000,out;
    do{const k=Math.min(1,max/Math.max(img.width,img.height));c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
      const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
      out=c.toDataURL('image/jpeg',.75);max*=.8}while(out.length>190000&&max>200);
    setPostImg(out);URL.revokeObjectURL(u);
  };
  img.onerror=()=>toast('تعذر قراءة الصورة');img.src=u;
};
function openForm(k,pre,eid){
  setPostImg(eid?P[eid]?.photo:'');
  kind=k;editId=eid||null;formReady=true;
  $('fTitle').textContent=eid?'تعديل البوست':Q[k].title;
  $('fields').innerHTML=Q[k].qs.map((q,i)=>{const t=q[1];const f=Array.isArray(t)?`<select id="f${i}">${t.map(o=>`<option>${o}</option>`).join('')}</select>`:t==='area'?`<textarea id="f${i}" rows="4"></textarea>`:t==='number'?`<input id="f${i}" type="number" min="0" step="any" inputmode="decimal">`:`<input id="f${i}" type="text">`;return `<label>${q[0]}</label>${f}`}).join('');
  if(pre)Q[k].qs.forEach((q,i)=>{const d=pre.find(x=>x.l===q[0])||pre.find(x=>x.l===ALIAS[q[0]]);if(d)$('f'+i).value=d.v});
  go('form');
}
$('bSubmit').onclick=()=>busyBtn($('bSubmit'),async()=>{
  const details=Q[kind].qs.map((q,i)=>({l:q[0],v:$('f'+i).value.replace(/^\s*\n/,'').trimEnd()}));
  if(details.some(x=>!x.v.trim()))return toast('أجب عن كل الأسئلة أولًا');
  if(editId){try{await updateDoc(doc(db,'posts',editId),{reqType:'edit',request:{details,photo:postImg}});editId=null;back();toast('أُرسل طلب التعديل للإدارة')}catch(e){toast(errMsg(e))}return}
  try{await addDoc(collection(db,'posts'),{reqType:'',type:kind,authorId:me.uid,authorName:me.name,details,photo:postImg,status:'pending',createdAt:serverTimestamp()});back();toast('أُرسل بوستك للمراجعة')}
  catch(e){toast(errMsg(e))}
});
async function reqDelete(id){
  if(!await ask('هل تريد إرسال طلب حذف هذا البوست للإدارة؟'))return;
  try{await updateDoc(doc(db,'posts',id),{reqType:'delete',request:null});toast('أُرسل طلب الحذف للإدارة')}catch(e){toast(errMsg(e))}
}

/* ---------- الدردشة ---------- */
async function startChat(o,name){
  if(!o||o===me.uid)return;
  const cid=[me.uid,o].sort().join('_');
  const old=CONVS[cid];
  try{
    if(!old)await setDoc(doc(db,'conversations',cid),{participants:[me.uid,o],names:{[me.uid]:me.name,[o]:name}},{merge:true});
    else if(old.names?.[me.uid]!==me.name)await updateDoc(doc(db,'conversations',cid),{['names.'+me.uid]:me.name});
    go('chat',{cid});
  }
  catch(e){toast(errMsg(e))}
}
function enterConv(cid,ro){
  curConv=cid;roMode=ro;CV=null;MSGS=[];PRES=null;presFor=null;forceBottom=true;
  $('sendRow').hidden=ro;$('bReport').hidden=ro;$('bDelConv').hidden=false;$('bDelConv').setAttribute('aria-label',ro?'حذف المحادثة نهائيًا':'حذف المحادثة');$('msgs').innerHTML='';$('chatName').textContent='';$('chatStatus').textContent='';
  prefBtns();
  const a=$('cAv');a.dataset.prof='';a.dataset.done='';paintAv(a,'');
  /* محادثة محذوفة: الأدمن يصله مستند غير موجود، والمستخدم العادي ترفضه القواعد (permission-denied) */
  const gone=()=>{if(curConv!==cid)return;['conv','msgs','pres'].forEach(unlisten);curConv=null;CV=null;toast('المحادثة غير متاحة');back()};
  listen('conv',doc(db,'conversations',cid),s=>{
    if(!s.exists()){if(!s.metadata.fromCache)gone();return}
    CV={id:cid,...s.data()};
    if(!ro){
      const o=CV.participants.find(x=>x!==me.uid);
      if(presFor!==o){presFor=o;listen('pres',doc(db,'presence',o),ps=>{PRES=ps.exists()?ps.data():null;headerUpdate()})}
      if((CV.unread?.[me.uid]||0)>0)updateDoc(doc(db,'conversations',cid),{['unread.'+me.uid]:0}).catch(()=>{});
    }
    headerUpdate();renderMsgs();markRead();
  },e=>{if(e.code==='permission-denied')gone()});
  if(subs.msgs)subs.msgs();subs.msgs=onSnapshot(query(collection(db,'conversations',cid,'messages'),orderBy('createdAt')),{includeMetadataChanges:true},s=>{MSGS=s.docs.map(d=>({id:d.id,...d.data(),pending:d.metadata.hasPendingWrites}));renderMsgs();hydrateStorageAttachments()});
  stT=setInterval(headerUpdate,20000);
}
function headerUpdate(){
  if(!CV)return;
  const st=$('chatStatus');
  if(roMode){$('chatName').textContent=Object.values(CV.names||{}).join(' ⇄ ');st.textContent='عرض الإدارة (قراءة فقط)';st.className='';return}
  const o=CV.participants.find(x=>x!==me.uid);
  $('chatName').textContent=CV.names?.[o]||'';
  const a=$('cAv');if(a.dataset.prof!==o){a.dataset.prof=o;a.dataset.done='';a.classList.remove('has');a.style.backgroundImage='';hydrateAv()}
  const typing=(CV.typing?.[o]||0)>Date.now()-5000;
  clearTimeout(tyTimer);
  if(typing){st.innerHTML='يكتب الآن<span class="dots"><i></i><i></i><i></i></span>';st.className='live';tyTimer=setTimeout(headerUpdate,5200)}
  else{const t=presText();st.textContent=t;st.className=t==='متصل الآن'?'live':''}
}
function renderMsgs(){
  if(!CV)return;
  const clr=roMode?0:(CV.clearedAt?.[me.uid]?.seconds||0);
  const list=MSGS.filter(m=>roMode||!m.createdAt||m.createdAt.seconds>clr);
  const box=$('msgs'),near=box.scrollHeight-box.scrollTop-box.clientHeight<90;
  const audios=[...box.querySelectorAll('audio[data-au]')];
  box.innerHTML=list.map(m=>{
    const side=roMode?m.from===CV.participants[0]:m.from===me.uid,mine=!roMode&&m.from===me.uid;
    return `<div class="msg ${side?'me':'them'}"><div class="bubble">${m.forwarded?'<span class="fwd">↪ <i>معاد توجيهها</i></span>':''}${m.reply?`<span class="quote">${esc(m.reply)}</span>`:''}${m.att?attHtml(m):esc(m.text)}<span class="bt">${fmtTime(m.createdAt)}${m.edited?' · معدّلة':''}${mine?tick(m):''}</span></div>${reacts(m)}${roMode?'':`<div class="mmeta"><button data-mreply="${esc(m.id)}" aria-label="رد">↩</button><button data-mpick="${esc(m.id)}" aria-label="تفاعل">☺</button>${m.pending?'':`<button data-mfwd="${esc(m.id)}" aria-label="إعادة توجيه">↪</button>`}`}${mine?`${m.forwarded||m.att?'':`<button data-medit="${esc(m.id)}" aria-label="تعديل">${ic('edit')}</button>`}<button data-mdel="${esc(m.id)}" aria-label="حذف">${ic('trash')}</button>`:''}${roMode?'':'</div>'}</div>`;
  }).join('')||'<div class="empty">ابدأ المحادثة بإرسال رسالة</div>';
  audios.forEach(x=>{const n=box.querySelector(`audio[data-au="${CSS.escape(x.dataset.au)}"]`);if(n)n.replaceWith(x)});
  if(near||forceBottom){box.scrollTop=box.scrollHeight;forceBottom=false}
}
async function send(){
  const v=$('msg').value.trim();if(!v||!curConv||!CV)return;
  const o=CV.participants.find(x=>x!==me.uid);$('msg').value='';$('msg').style.height='';forceBottom=true;
  const reply=replyTo,cid=curConv;setReply('');let sent=false;
  try{
    await addDoc(collection(db,'conversations',curConv,'messages'),{text:v,from:me.uid,createdAt:serverTimestamp(),...(reply&&{reply})});
    sent=true;
    await updateDoc(doc(db,'conversations',curConv),{lastMessage:v,lastFrom:me.uid,updatedAt:serverTimestamp(),hiddenFor:[],['unread.'+o]:increment(1),['typing.'+me.uid]:0});
  }catch(e){toast(errMsg(e));if(!sent&&curConv===cid){$('msg').value=v;setReply(reply)}}
}
$('bSend').onclick=send;
$('msg').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send()}};
$('msg').oninput=()=>{const n=Date.now();if(curConv&&n-tyT>2500){tyT=n;updateDoc(doc(db,'conversations',curConv),{['typing.'+me.uid]:n}).catch(()=>{})}};
async function editMsg(id){
  const m=MSGS.find(x=>x.id===id);if(!m)return;
  const r=await dialog('تعديل الرسالة',[['الرسالة',m.text]]);if(!r)return;const t=r[0];
  if(!t.trim())return toast('الرسالة لا يمكن أن تكون فارغة');
  try{await updateDoc(doc(db,'conversations',curConv,'messages',id),{text:t.trim(),edited:true})}catch(e){toast(errMsg(e))}
}
async function delMsg(id){
  if(!await ask('حذف هذه الرسالة؟'))return;
  try{await deleteDoc(doc(db,'conversations',curConv,'messages',id))}catch(e){toast(errMsg(e))}
}
/* المرفقات والرسائل الصوتية: تُحفظ داخل مستند الرسالة (بدون Firebase Storage) */
const LIMIT={img:205000,audio:700000},FILE_MAX=10*1024*1024,REC_MAX=60;
const FILE_TYPES={pdf:'application/pdf',txt:'text/plain',doc:'application/msword',xls:'application/vnd.ms-excel',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'};
const safeData=m=>typeof m.data==='string'&&/^data:[\w.+\/-]+(;codecs=[\w.,-]+)?;base64,[A-Za-z0-9+\/=]*$/.test(m.data);
function attHtml(m){
  if(m.att?.storagePath){
    const n=esc(m.att.name||'مرفق');
    if(m.att.kind==='img')return `<a data-storage-link="${esc(m.id)}" target="_blank" rel="noopener"><img class="aimg" data-storage-media="${esc(m.id)}" alt="${n}" loading="lazy"></a>`;
    if(m.att.kind==='audio')return `<audio controls preload="none" data-storage-media="${esc(m.id)}"></audio>`;
    return `<a class="afile" data-storage-link="${esc(m.id)}" target="_blank" rel="noopener">${ic('clip')}<span class="sname">${n}</span></a>`;
  }
  if(!safeData(m))return esc(m.text);
  const d=esc(m.data),n=esc(m.att.name||'');
  if(m.att.kind==='img'&&m.data.startsWith('data:image/jpeg;'))return `<a href="${d}" download="${n||'image.jpg'}"><img class="aimg" src="${d}" alt="صورة" loading="lazy"></a>`;
  if(m.att.kind==='audio'&&m.data.startsWith('data:audio/'))return `<audio controls preload="metadata" data-au="${esc(m.id)}" src="${d}"></audio>`;
  return `<a class="afile" href="${d}" download="${n}">${ic('clip')}<span class="sname">${n}</span></a>`;
}
const storageUrlCache=new Map();
async function hydrateStorageAttachments(){
  if(!curConv)return;
  const activeCid=curConv;
  for(const m of MSGS){
    const path=m.att?.storagePath;if(!path||storageUrlCache.has(path))continue;
    try{
      const url=await getDownloadURL(storageRef(storage,path));storageUrlCache.set(path,url);
      if(curConv!==activeCid)return;
      const root=$('msgs'),media=root.querySelector(`[data-storage-media="${CSS.escape(m.id)}"]`),link=root.querySelector(`[data-storage-link="${CSS.escape(m.id)}"]`);
      if(media){if(media.tagName==='IMG')media.src=url;else media.src=url}
      if(link)link.href=url;
    }catch(e){const root=$('msgs'),el=root.querySelector(`[data-storage-media="${CSS.escape(m.id)}"], [data-storage-link="${CSS.escape(m.id)}"]`);if(el)el.textContent=tr('تعذر تحميل المرفق')}
  }
}

const asheet=document.createElement('div');asheet.className='sheet';
document.querySelector('.app').append(asheet);
let rec=null,attSeq=0,attBusy=false;
function stopRec(){if(!rec)return;const r=rec;rec=null;clearInterval(r.timer);r.mr.onstop=null;if(r.mr.state!=='inactive')r.mr.stop();r.stream.getTracks().forEach(t=>t.stop())}
function closeAtt(){attSeq++;stopRec();asheet.classList.remove('on');asheet.innerHTML=''}
asheet.onclick=e=>{if(e.target===asheet&&!attBusy&&!rec)closeAtt()};
const readURL=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
async function shrink(file){
  const url=URL.createObjectURL(file);
  try{
    const img=new Image();img.src=url;await img.decode();
    const c=document.createElement('canvas'),g=c.getContext('2d');
    for(let side=1280;side>=320;side=Math.round(side*.75)){
      const k=Math.min(1,side/Math.max(img.width,img.height));
      c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k));
      g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);
      for(const q of [.8,.6,.45]){const d=c.toDataURL('image/jpeg',q);if(d.length<=LIMIT.img)return d}
    }
    throw new Error('big');
  }finally{URL.revokeObjectURL(url)}
}
function dataUrlBlob(data){const [head,b64]=String(data).split(',');const type=/data:([^;]+)/.exec(head||'')?.[1]||'application/octet-stream';const raw=atob(b64||'');const bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return new Blob([bytes],{type})}
function previewAtt(cid,att,data,label){
  const ref=doc(collection(db,'conversations',cid,'messages'));
  asheet.innerHTML=`<div><h2>${tr('معاينة')}</h2><div class="aprev">${attHtml({id:'prev',text:label,att,data})}</div><div class="upload-progress" hidden><progress max="100" value="0"></progress><span>0%</span></div><button type="button" class="btn">إرسال</button><button type="button" class="btn sec">إلغاء</button></div>`;
  asheet.classList.add('on');
  const [ok,no]=asheet.querySelectorAll('.btn'),progress=asheet.querySelector('.upload-progress'),bar=progress.querySelector('progress'),pct=progress.querySelector('span');
  let task=null,uploadedPath='',cancelled=false;
  no.onclick=()=>{cancelled=true;if(task)task.cancel();closeAtt()};
  const upload=()=>new Promise((resolve,reject)=>{
    const blob=dataUrlBlob(data),uid=me.uid,msgId=ref.id,fileName=(att.name||'attachment').replace(/[^\w.\-؀-ۿ]/g,'_').slice(0,90)||'attachment';
    const path=`conversations/${cid}/${uid}/${msgId}/${fileName}`;uploadedPath=path;
    const safeType=(blob.type||'application/octet-stream').split(';')[0];
    task=uploadBytesResumable(storageRef(storage,path),blob,{contentType:safeType,customMetadata:{ownerUid:uid,conversationId:cid,messageId:msgId}});
    task.on('state_changed',s=>{progress.hidden=false;bar.value=s.totalBytes?100*s.bytesTransferred/s.totalBytes:0;pct.textContent=Math.round(bar.value)+'%';},reject,()=>resolve({path,size:blob.size,type:safeType}));
  });
  ok.onclick=async()=>{
    const c=CONVS[cid]||(curConv===cid&&CV);if(!c||attBusy||cancelled)return;
    attBusy=true;ok.disabled=no.disabled=true;ok.classList.add('loading');ok.textContent=tr('جارٍ الرفع');
    try{
      const meta=await upload();if(cancelled)return;
      const other=c.participants.find(x=>x!==me.uid);
      const messageAtt={kind:att.kind,name:att.name||'',contentType:meta.type,size:meta.size,storagePath:meta.path};
      const b=writeBatch(db);
      b.set(ref,{text:label,from:me.uid,createdAt:serverTimestamp(),att:messageAtt});
      b.update(doc(db,'conversations',cid),{lastMessage:label,lastFrom:me.uid,updatedAt:serverTimestamp(),hiddenFor:[],['unread.'+other]:increment(1)});
      await b.commit();storageUrlCache.delete(meta.path);closeAtt();
    }catch(e){
      if(uploadedPath)try{await deleteObject(storageRef(storage,uploadedPath))}catch(_){}
      toast(e?.code==='storage/unauthorized'?'لا تسمح قواعد Storage برفع هذا المرفق':errMsg(e));
      ok.textContent=tr('إعادة المحاولة');ok.disabled=no.disabled=false;ok.classList.remove('loading');
    }finally{attBusy=false;task=null}
  };
}

async function pickFile(file){
  const cid=curConv,seq=++attSeq;if(!file||!cid||roMode)return;
  const name=file.name.slice(-80);
  try{
    if(['image/jpeg','image/png','image/webp'].includes(file.type)){
      if(file.size>10*1024*1024)return toast('اختر صورة أقل من 10 ميجا');
      const data=await shrink(file);
      if(seq===attSeq)previewAtt(cid,{kind:'img',name:name.replace(/\.\w+$/,'')+'.jpg'},data,'📷 صورة');
      return;
    }
    const type=FILE_TYPES[name.split('.').pop().toLowerCase()];
    if(!type)return toast('نوع الملف غير مدعوم');
    if(file.size>FILE_MAX)return toast('الملف أكبر من 10 ميجابايت');
    const data=await readURL(new Blob([file],{type}));
    if(seq===attSeq)previewAtt(cid,{kind:'file',name},data,'📎 '+name);
  }catch(e){toast('تعذر قراءة الملف')}
}
async function record(){
  const cid=curConv,seq=++attSeq;if(!cid||roMode||rec)return;
  if(!navigator.mediaDevices||!window.MediaRecorder)return toast('المتصفح لا يدعم التسجيل');
  let stream;
  try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}
  catch(e){return toast(e.name==='NotAllowedError'?'تم رفض إذن الميكروفون. فعّله من إعدادات المتصفح':'تعذر الوصول إلى الميكروفون')}
  if(seq!==attSeq||rec)return stream.getTracks().forEach(t=>t.stop());
  let mr;
  try{mr=new MediaRecorder(stream,{audioBitsPerSecond:32000})}
  catch(e){stream.getTracks().forEach(t=>t.stop());return toast('المتصفح لا يدعم التسجيل')}
  const parts=[];let s=0;
  asheet.innerHTML='<div><h2>جارٍ التسجيل</h2><div class="rtime">0:00</div><button type="button" class="btn">إيقاف ومعاينة</button><button type="button" class="btn sec">إلغاء</button></div>';
  asheet.classList.add('on');
  const [ok,no]=asheet.querySelectorAll('.btn');
  mr.ondataavailable=e=>parts.push(e.data);
  mr.onstop=async()=>{
    stopRec();
    const data=await readURL(new Blob(parts,{type:mr.mimeType||'audio/webm'}));
    if(seq!==attSeq)return;
    if(data.length>LIMIT.audio||!safeData({data})){closeAtt();return toast('تعذر حفظ التسجيل، سجّل مقطعًا أقصر')}
    previewAtt(cid,{kind:'audio',name:''},data,'🎤 رسالة صوتية');
  };
  const end=()=>{if(mr.state!=='inactive')mr.stop()};
  rec={mr,stream,timer:setInterval(()=>{s++;const t=asheet.querySelector('.rtime');if(t)t.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;if(s>=REC_MAX)end()},1000)};
  ok.onclick=end;no.onclick=closeAtt;mr.start();
}
const fileIn=document.createElement('input');fileIn.type='file';fileIn.hidden=true;
fileIn.accept='image/jpeg,image/png,image/webp,'+Object.keys(FILE_TYPES).map(x=>'.'+x).join(',');
fileIn.onchange=()=>{const f=fileIn.files[0];fileIn.value='';pickFile(f)};
for(const [icon,label,fn] of [['clip','إرفاق ملف',()=>fileIn.click()],['mic','تسجيل صوتي',record]]){
  const b=document.createElement('button');b.type='button';b.className='iconbtn';b.innerHTML=ic(icon);b.setAttribute('aria-label',label);b.onclick=fn;$('msg').before(b);
}
$('sendRow').append(fileIn);

/* إعادة التوجيه: نسخ المحتوى إلى محادثة أخرى دون كشف هوية المرسل الأصلي */
const fsheet=document.createElement('div');fsheet.className='sheet';
document.querySelector('.app').append(fsheet);
let fwdBusy=false;
const closeFwd=()=>fsheet.classList.remove('on');
fsheet.onclick=e=>{if(e.target===fsheet&&!fwdBusy)closeFwd()};
const chatName=c=>c.names?.[c.participants.find(x=>x!==me.uid)]||'';
function openFwd(mid){
  const src=MSGS.find(m=>m.id===mid),text=src?.text;if(!text||fwdBusy)return;
  const extra=src.att?.storagePath?{storageAtt:src.att}:(src.att?{att:src.att,...(src.data?{data:src.data}:{})}:{});
  const prev=`<div class="fprev">${esc(text)}</div>`;
  const pick=()=>{
    fsheet.innerHTML=`<div><h2>توجيه إلى</h2>${prev}<input type="search" placeholder="ابحث في محادثاتك" aria-label="بحث"><div class="flist">${CHATS.map(c=>`<button type="button" class="item" data-to="${esc(c.id)}"><div class="imeta"><b>${esc(chatName(c))}</b></div></button>`).join('')}</div><div class="empty" hidden>لا توجد نتائج</div><button type="button" class="btn sec">إلغاء</button></div>`;
    const items=[...fsheet.querySelectorAll('[data-to]')],none=fsheet.querySelector('.empty');
    none.hidden=!!items.length;
    fsheet.querySelector('input').oninput=e=>{
      const q=e.target.value.trim().toLowerCase();let n=0;
      items.forEach(b=>{const hit=b.textContent.toLowerCase().includes(q);b.style.display=hit?'':'none';n+=hit});
      none.hidden=!!n;
    };
    items.forEach(b=>b.onclick=()=>confirmTo(b.dataset.to));
    fsheet.querySelector('.btn.sec').onclick=closeFwd;
  };
  const confirmTo=cid=>{
    const c=CONVS[cid];if(!c)return;
    /* معرّف واحد لكل تأكيد، والرسالة وتحديث المحادثة يُكتبان معًا */
    const forwardId=`fwd_${me.uid}_${curConv}_${mid}`.replace(/[^A-Za-z0-9_-]/g,'_').slice(0,140);
    const ref=doc(db,'conversations',cid,'messages',forwardId);
    fsheet.innerHTML=`<div><h2>تأكيد</h2><div class="fprev"><b>${esc(chatName(c))}</b></div>${prev}<p class="sub">ستُرسل الرسالة دون إظهار هوية مرسلها الأصلي.</p><button type="button" class="btn">إرسال</button><button type="button" class="btn sec">رجوع</button></div>`;
    const [ok,no]=fsheet.querySelectorAll('.btn');
    no.onclick=pick;
    ok.onclick=async()=>{
      if(fwdBusy)return;fwdBusy=true;ok.disabled=no.disabled=true;ok.classList.add('loading');
      try{
        const b=writeBatch(db),o=c.participants.find(x=>x!==me.uid);
        const payload={text,from:me.uid,createdAt:serverTimestamp(),forwarded:true};
        if(extra.storageAtt){
          const sourceUrl=await getDownloadURL(storageRef(storage,extra.storageAtt.storagePath));
          const response=await fetch(sourceUrl);if(!response.ok)throw new Error('تعذر قراءة المرفق الأصلي');
          const blob=await response.blob(),name=(extra.storageAtt.name||'attachment').replace(/[^\w.\-\u0600-\u06FF]/g,'_').slice(0,90)||'attachment';
          const path=`conversations/${cid}/${me.uid}/${ref.id}/${name}`;
          const task=uploadBytesResumable(storageRef(storage,path),blob,{contentType:(blob.type||extra.storageAtt.contentType||'application/octet-stream').split(';')[0],customMetadata:{ownerUid:me.uid,conversationId:cid,messageId:ref.id}});
          await new Promise((resolve,reject)=>task.on('state_changed',()=>{},reject,resolve));
          payload.att={kind:extra.storageAtt.kind,name,contentType:(blob.type||extra.storageAtt.contentType||'application/octet-stream').split(';')[0],size:blob.size,storagePath:path};
        }else if(extra.att){payload.att=extra.att;if(extra.data)payload.data=extra.data}
        b.set(ref,payload);
        b.update(doc(db,'conversations',cid),{lastMessage:text,lastFrom:me.uid,updatedAt:serverTimestamp(),hiddenFor:[],['unread.'+o]:increment(1)});
        await b.commit();closeFwd();toast('تمت إعادة التوجيه');
      }catch(e){toast(errMsg(e));ok.disabled=no.disabled=false;ok.classList.remove('loading')}
      finally{fwdBusy=false}
    };
  };
  pick();fsheet.classList.add('on');
}
const EMOJI=['👍','❤️','😂','😮','😢'];
let picking=null,reacting=false;
function reacts(m){
  const r=m.reactions||{},btn=(e,label,on)=>`<button type="button" data-mr="${esc(m.id)}" data-e="${e}" aria-pressed="${on}"${roMode?' disabled':''}>${label}</button>`;
  const chips=EMOJI.map(e=>{const n=Object.values(r).filter(x=>x===e).length;return n?btn(e,e+' '+n,r[me.uid]===e):''}).join('');
  const pick=!roMode&&picking===m.id?`<div class="reacts pick">${EMOJI.map(e=>btn(e,e,r[me.uid]===e)).join('')}</div>`:'';
  return (chips?`<div class="reacts">${chips}</div>`:'')+pick;
}
$('msgs').addEventListener('click',async ev=>{
  const p=ev.target.closest('[data-mpick]');
  if(p){picking=picking===p.dataset.mpick?null:p.dataset.mpick;return renderMsgs()}
  const f=ev.target.closest('[data-mfwd]');
  if(f){if(!roMode)openFwd(f.dataset.mfwd);return}
  const b=ev.target.closest('[data-mr]');if(!b||roMode||reacting||!curConv)return;
  const id=b.dataset.mr,e=b.dataset.e,old=MSGS.find(m=>m.id===id)?.reactions?.[me.uid];
  picking=null;reacting=true;renderMsgs();
  try{await updateDoc(doc(db,'conversations',curConv,'messages',id),{['reactions.'+me.uid]:old===e?deleteField():e})}
  catch(x){toast(errMsg(x))}finally{reacting=false}
});
async function adminDelConv(){
  const cid=curConv;if(!cid||!await ask('حذف هذه المحادثة نهائيًا من عند الطرفين؟ لا يمكن التراجع.'))return;
  ['conv','msgs','pres'].forEach(unlisten);
  try{
    await wipeConv(cid);
    toast('تم حذف المحادثة');back();
  }catch(e){toast(errMsg(e));enterConv(cid,true)}
}
$('bDelConv').onclick=async()=>{
  if(roMode&&isAdmin)return adminDelConv();
  if(!curConv||!await ask('حذف هذه المحادثة من عندك؟ لن تظهر لك الرسائل السابقة.'))return;
  try{await updateDoc(doc(db,'conversations',curConv),{hiddenFor:arrayUnion(me.uid),['clearedAt.'+me.uid]:serverTimestamp(),['unread.'+me.uid]:0});toast('تم حذف المحادثة');back()}
  catch(e){toast(errMsg(e))}
};

/* ---------- الإدارة ---------- */
function startMod(){
  listen('pend',query(collection(db,'posts'),where('status','==','pending')),s=>{
    const a=s.docs.map(d=>({id:d.id,...d.data()})).sort((x,y)=>time(y)-time(x));
    setCnt('P',a.length);$('pend').innerHTML=a.length?a.map(p=>card(p,`<div class="row"><button class="btn ok sm" data-ok="${esc(p.id)}">${ic('check')}<span>قبول</span></button><button class="btn no sm" data-no="${esc(p.id)}">${ic('x')}<span>رفض</span></button></div>`)).join(''):'<div class="empty">لا توجد بوستات منتظرة</div>';
    hydrateAv();reveal();
  });
  listen('reqs',query(collection(db,'posts'),where('reqType','in',['edit','delete'])),s=>{
    const a=s.docs.map(d=>({id:d.id,...d.data()})).sort((x,y)=>time(y)-time(x));
    a.forEach(p=>R[p.id]=p);
    setCnt('R',a.length);$('reqL').innerHTML=a.length?a.map(p=>{const del=p.reqType==='delete';const shown=del?p:{...p,details:p.request?.details||p.details,photo:p.request?.photo??p.photo};return `<div class="note ${del?'no':''}">${del?'طلب حذف البوست':'طلب تعديل: هذه هي البيانات الجديدة'}</div>`+card(shown,`<div class="row"><button class="btn ok sm" data-aok="${esc(p.id)}">${ic('check')}<span>موافقة</span></button><button class="btn no sm" data-ano="${esc(p.id)}">${ic('x')}<span>رفض</span></button></div>`)}).join(''):'<div class="empty">لا توجد طلبات</div>';
    hydrateAv();reveal();
  });
  listen('pub',query(collection(db,'posts'),where('status','==','approved')),s=>{
    const a=s.docs.map(d=>({id:d.id,...d.data()})).sort((x,y)=>time(y)-time(x));
    setCnt('A',a.length);$('pubL').innerHTML=a.length?a.map(p=>card(p,`<button class="btn no" data-del="${esc(p.id)}">${ic('trash')}<span>حذف البوست</span></button>`)).join(''):'<div class="empty">لا توجد بوستات منشورة</div>';
    hydrateAv();reveal();
  });
  listen('allchats',collection(db,'conversations'),s=>{
    const a=s.docs.map(d=>({id:d.id,...d.data()})).filter(c=>c.lastMessage).sort((x,y)=>(y.updatedAt?.seconds??9e12)-(x.updatedAt?.seconds??9e12));
    setCnt('C',a.length);$('chatsAll').innerHTML=a.length?a.map(c=>`<button class="item" data-roconv="${esc(c.id)}"><div class="av">${ic('chat')}</div><div class="imeta"><b>${esc(Object.values(c.names||{}).join(' ⇄ '))}</b><small>${esc((c.lastMessage||'').slice(0,40))}</small></div><div class="iside"><span>${fmtShort(c.updatedAt)}</span></div></button>`).join(''):'<div class="empty">لا توجد محادثات</div>';
  });
  const drawUsers=s=>{USNAP=s;
    const a=s.docs.map(d=>({id:d.id,...d.data()})).sort((x,y)=>time(y)-time(x));
    a.forEach(u=>U[u.id]=u);
    const w=a.filter(u=>u.approved===false);
    setCnt('N',w.length);
    $('joinL').innerHTML=w.length?w.map(u=>`<article class="post in"><div class="phead"><button class="av" data-prof="${esc(u.id)}" data-name="${esc(u.name)}" aria-label="الملف الشخصي">${ic('user')}</button><div><div class="role">${esc(u.name)}</div><div class="when">${ic('clock')}<span>${fmtDT(u.createdAt)}</span></div></div></div><div class="det"><span>الجيميل</span><span>${esc(u.email)}</span></div><div class="det"><span>الهاتف</span><span>${esc(u.phone)}</span></div><div class="row"><button class="btn ok sm" data-jok="${esc(u.id)}">${ic('check')}<span>قبول</span></button><button class="btn no sm" data-jno="${esc(u.id)}">${ic('x')}<span>رفض</span></button></div></article>`).join(''):'<div class="empty">لا توجد طلبات تسجيل</div>';
    $('statsL').innerHTML=`<div class="stats"><div class="count"><b>${a.length}</b><span>عدد المستخدمين</span></div>${a.length?`<table><thead><tr><th>الاسم</th><th>رقم الهاتف</th><th>البريد الإلكتروني</th><th>إجراءات</th></tr></thead><tbody>${a.map(u=>`<tr><td class="u">${esc(u.name)}</td><td class="u" dir="ltr">${esc(u.phone)}</td><td class="u" dir="ltr">${esc(u.email)}</td><td><button class="iconbtn" data-eduser="${esc(u.id)}" aria-label="تعديل">${ic('edit')}</button><button class="iconbtn del" data-deluser="${esc(u.id)}" aria-label="حذف">${ic('trash')}</button></td></tr>`).join('')}</tbody></table>`:'<div class="empty">لا يوجد مستخدمون</div>'}</div>`;
    setCnt('U',a.length);$('usersL').innerHTML=a.length?a.map(u=>`<article class="post in"><div class="phead"><button class="av" data-prof="${esc(u.id)}" data-name="${esc(u.name)}" aria-label="الملف الشخصي">${ic('user')}</button><div class="role">${esc(u.name)}</div></div><div class="det"><span>الجيميل</span><span>${esc(u.email)}</span></div><div class="det"><span>الهاتف</span><span>${esc(u.phone)}</span></div><div class="row"><button class="btn sec sm" data-eduser="${esc(u.id)}">${ic('edit')}<span>تعديل</span></button><button class="btn sec sm" data-resetuser="${esc(u.id)}">${ic('key')}<span>رابط كلمة المرور</span></button></div>${BN[u.id]?'<div class="note no">هذا المستخدم محظور</div>':''}<div class="row" style="flex-wrap:wrap;margin-top:10px"><button class="btn sec sm" data-rban="${esc(u.id)}">${ic('shield')}<span>${BN[u.id]?'فك الحظر':'حظر'}</span></button><button class="btn sec sm" data-wipeu="${esc(u.id)}">${ic('inbox')}<span>حذف كل دردشاته</span></button></div><button class="btn no" data-deluser="${esc(u.id)}">${ic('trash')}<span>حذف المستخدم</span></button></article>`).join(''):'<div class="empty">لا يوجد مستخدمون</div>';
    hydrateAv();
  };
  const drawReps=s=>{
    RPSNAP=s;
    const a=s.docs.map(d=>({id:d.id,...d.data()})).sort((x,y)=>time(y)-time(x));
    setCnt('B',a.length);
    $('repL').innerHTML=a.length?a.map(r=>{
      const b=BN[r.targetId];
      return `<article class="post in"><div class="phead"><button class="av" data-prof="${esc(r.targetId)}" data-name="${esc(r.targetName)}" aria-label="الملف الشخصي">${ic('user')}</button><div><div class="role"><span class="pill">بلاغ</span>${esc(r.targetName)}</div><div class="when">${ic('clock')}<span>${fmtDT(r.createdAt)}</span></div></div></div><div class="det"><span>المُبلِّغ</span><span>${esc(r.reporterName)}</span></div><div class="det"><span>السبب</span><span>${esc(r.reason)}</span></div>${r.details?`<div class="det"><span>التفاصيل</span><span>${esc(r.details)}</span></div>`:''}${(r.snapshot||[]).length?`<div class="note" style="margin-top:12px">آخر الرسائل وقت البلاغ</div>`+r.snapshot.map(m=>`<div class="det"><span>${m.from===r.targetId?'المُبلَّغ عنه':'المُبلِّغ'}</span><span>${esc(m.text)}</span></div>`).join(''):''}${b?'<div class="note no">هذا المستخدم محظور</div>':''}<div class="row" style="flex-wrap:wrap;margin-top:12px"><button class="btn sec sm" data-rview="${esc(r.convId)}">${ic('chat')}<span>عرض المحادثة</span></button><button class="btn no sm" data-rdel="${esc(r.convId)}">${ic('trash')}<span>حذف المحادثة</span></button><button class="btn sec sm" data-rban="${esc(r.targetId)}">${ic('shield')}<span>${b?'فك الحظر':'حظر'}</span></button><button class="btn sec sm" data-wipeu="${esc(r.targetId)}">${ic('inbox')}<span>حذف كل دردشاته</span></button><button class="btn no sm" data-deluser="${esc(r.targetId)}">${ic('trash')}<span>حذف المستخدم</span></button><button class="btn sec sm" data-rclose="${esc(r.id)}">${ic('check')}<span>إغلاق البلاغ</span></button></div></article>`;
    }).join(''):'<div class="empty">لا توجد بلاغات</div>';
    hydrateAv();
  };
  listen('users',collection(db,'users'),drawUsers);
  listen('banned',collection(db,'banned'),s=>{BN={};s.docs.forEach(d=>BN[d.id]=1);if(USNAP)drawUsers(USNAP);if(RPSNAP)drawReps(RPSNAP)});
  listen('reps',query(collection(db,'reports'),where('status','==','open')),drawReps);
  tab('H');
}
function setCnt(k,n){
  document.querySelectorAll(`#mod [data-c="${k}"]`).forEach(e=>{e.textContent=n>99?'99+':n;e.hidden=!n});
}
function tab(k){
  const M={H:'homeL',P:'pend',N:'joinL',R:'reqL',B:'repL',A:'pubL',C:'chatsAll',S:'statsL',U:'usersL',X:'admL'};
  Object.entries(M).forEach(([x,d])=>{if($(d))$(d).hidden=k!==x});
  document.querySelector('#mod .scr').classList.toggle('home',k==='H');
  document.querySelectorAll('#homeL [data-tab]').forEach(b=>b.classList.remove('on'));
  const cur=document.querySelector(`#homeL [data-tab="${k}"]`);
  $('aHome').classList.toggle('on',k==='H');
  typeCur(cur?cur.querySelector('span').textContent:'');
}
let TT=0;
function typeCur(txt){
  const row=document.querySelector('.acurrow'),el=$('aCur');
  clearInterval(TT);
  if(!txt){el.innerHTML='';row.classList.remove('sub');return}
  const was=row.classList.contains('sub');
  row.classList.add('sub');
  el.innerHTML='<span class="typing"></span>';
  const sp=el.firstChild;let i=0;
  setTimeout(()=>{
    TT=setInterval(()=>{
      sp.textContent=txt.slice(0,++i);
      if(i>=txt.length){clearInterval(TT);setTimeout(()=>sp.classList.remove('typing'),900)}
    },55);
  },was?0:450);
}
async function decide(id,status){try{await updateDoc(doc(db,'posts',id),{status});toast(status==='approved'?'تم نشر البوست':'تم رفض البوست')}catch(e){toast(errMsg(e))}}
async function delPost(id){if(!await ask('هل تريد حذف هذا البوست نهائيًا؟'))return;try{await deleteDoc(doc(db,'posts',id));toast('تم حذف البوست')}catch(e){toast(errMsg(e))}}
async function decideReq(id,ok){
  const p=R[id];if(!p)return;
  try{
    if(!ok)await updateDoc(doc(db,'posts',id),{reqType:'',request:null});
    else if(p.reqType==='delete')await deleteDoc(doc(db,'posts',id));
    else await updateDoc(doc(db,'posts',id),{details:p.request.details,photo:p.request.photo??p.photo??'',reqType:'',request:null});
    toast(ok?'تمت الموافقة':'تم رفض الطلب');
  }catch(e){toast(errMsg(e))}
}
async function delUser(id){
  const u=U[id];if(!u)return;
  if(!await ask('سيتم حذف المستخدم "'+u.name+'" وكل بوستاته ومنعه من استخدام الموقع. هل أنت متأكد؟'))return;
  try{
    const ps=await getDocs(query(collection(db,'posts'),where('authorId','==',id)));
    await Promise.all(ps.docs.map(d=>deleteDoc(d.ref)));
    await setDoc(doc(db,'banned',id),{name:u.name,email:u.email,createdAt:serverTimestamp()});
    await Promise.all([deleteDoc(doc(db,'profiles',id)),deleteDoc(doc(db,'presence',id)),deleteDoc(doc(db,'users',id))]);
    toast('تم حذف المستخدم');
  }catch(e){toast(errMsg(e))}
}
async function joinOk(id){try{await updateDoc(doc(db,'users',id),{approved:true});toast('تم قبول المستخدم')}catch(e){toast(errMsg(e))}}
async function joinNo(id){
  if(!await ask('هل تريد رفض هذا الطلب وحذف الحساب؟'))return;
  try{await Promise.all([deleteDoc(doc(db,'profiles',id)).catch(()=>{}),deleteDoc(doc(db,'presence',id)).catch(()=>{})]);await deleteDoc(doc(db,'users',id));toast('تم رفض المستخدم')}catch(e){toast(errMsg(e))}
}
async function edUser(id){
  const u=U[id];if(!u)return;
  const r=await dialog('تعديل بيانات المستخدم',[['الاسم الكامل',u.name||''],['رقم الهاتف',u.phone||'']]);if(!r)return;
  const [n,p]=r;
  if(!n.trim()||!p.trim())return toast('الاسم والهاتف مطلوبان');
  try{await updateDoc(doc(db,'users',id),{name:n.trim(),phone:p.trim()});toast('تم تعديل بيانات المستخدم')}catch(e){toast(errMsg(e))}
}
async function resetUser(id){
  const u=U[id];if(!u)return;
  if(!await ask('إرسال رابط إعادة تعيين كلمة المرور إلى '+u.email+'؟'))return;
  try{await sendPasswordResetEmail(auth,u.email);toast('تم إرسال الرابط للمستخدم')}catch(e){toast(errMsg(e))}
}

/* ---------- البلاغات والحظر وحذف الدردشات ---------- */
$('bReport').onclick=()=>{if(!curConv||!CV||roMode)return;$('rDetails').value='';$('rsheet').classList.add('on')};
$('rsheet').onclick=e=>{if(e.target===$('rsheet'))$('rsheet').classList.remove('on')};
document.addEventListener('click',e=>{const m=$('menu');m.hidden=e.target.closest('#bMenu')?!m.hidden:true});
$('bSendReport').onclick=async()=>{
  if(!curConv||!CV)return;
  const o=CV.participants.find(x=>x!==me.uid),rid=curConv+'_'+me.uid,btn=$('bSendReport');
  btn.disabled=true;
  try{
    const ex=await getDoc(doc(db,'reports',rid));
    if(ex.exists()){$('rsheet').classList.remove('on');toast('سبق أن أبلغت عن هذه المحادثة');return}
    const snap=MSGS.slice(-10).map(m=>({from:m.from,text:String(m.text||'').slice(0,500)}));
    await setDoc(doc(db,'reports',rid),{reporterId:me.uid,reporterName:me.name,targetId:o,targetName:CV.names?.[o]||'',convId:curConv,reason:$('rReason').value,details:$('rDetails').value.trim().slice(0,500),snapshot:snap,status:'open',createdAt:serverTimestamp()});
    $('rsheet').classList.remove('on');toast('تم إرسال البلاغ للإدارة');
  }catch(e){toast(errMsg(e))}
  finally{btn.disabled=false}
};
async function wipeConv(cid){
  const ms=await getDocs(collection(db,'conversations',cid,'messages'));
  for(let i=0;i<ms.docs.length;i+=40)await Promise.all(ms.docs.slice(i,i+40).map(d=>deleteDoc(d.ref)));
  await deleteDoc(doc(db,'conversations',cid));
}
async function delConvById(cid){
  if(!await ask('حذف هذه المحادثة نهائيًا من عند الطرفين؟ لا يمكن التراجع.'))return;
  try{await wipeConv(cid);toast('تم حذف المحادثة')}catch(e){toast(errMsg(e))}
}
async function wipeUserChats(uid){
  const u=U[uid];
  if(!await ask('حذف كل دردشات '+(u?u.name:'هذا المستخدم')+' نهائيًا من عند كل الأطراف؟'))return;
  try{
    const cs=await getDocs(query(collection(db,'conversations'),where('participants','array-contains',uid)));
    for(const c of cs.docs)await wipeConv(c.id);
    toast('تم حذف '+cs.size+' محادثة');
  }catch(e){toast(errMsg(e))}
}
async function toggleBan(uid){
  const u=U[uid]||{};
  try{
    if(BN[uid]){await deleteDoc(doc(db,'banned',uid));toast('تم فك الحظر');return}
    if(!await ask('حظر '+(u.name||'هذا المستخدم')+'؟ سيتم إخراجه ومنعه من الدخول.'))return;
    await setDoc(doc(db,'banned',uid),{name:u.name||'',email:u.email||'',createdAt:serverTimestamp()});
    toast('تم حظر المستخدم');
  }catch(e){toast(errMsg(e))}
}
async function closeReport(id){try{await deleteDoc(doc(db,'reports',id));toast('تم إغلاق البلاغ')}catch(e){toast(errMsg(e))}}

/* ---------- الضغطات ---------- */
$('sheet').onclick=e=>{if(e.target===$('sheet'))$('sheet').classList.remove('on')};
$('bNew').onclick=()=>$('sheet').classList.add('on');
document.addEventListener('click',async e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(t.id==='homeProfileToggle'){
    const workspace=$('homeWorkspace'),details=$('homeProfileDetails');
    const expanded=!workspace.classList.contains('profile-expanded');
    workspace.classList.toggle('profile-expanded',expanded);details.hidden=!expanded;
    t.setAttribute('aria-expanded',String(expanded));t.setAttribute('aria-label',expanded?'تصغير بيانات الملف الشخصي':'توسيع بيانات الملف الشخصي');
    const chevron=t.querySelector('.home-profile-chevron');if(chevron)chevron.innerHTML=ic(expanded?'chevron-up':'chevron-down');
    syncHomeProfile();return;
  }
  if(d.go){go(d.go);return}
  if('back' in d){back();return}
  if('out' in d){await logout();return}
  if('themeBtn' in d){setTheme(root.dataset.theme==='dark'?'light':'dark');return}
  if(d.kind){$('sheet').classList.remove('on');openForm(d.kind);return}
  if(d.tab){if(t.classList.contains('tile')&&d.tab!=='H'){t.classList.add('on');setTimeout(()=>tab(d.tab),250)}else tab(d.tab);return}
  if(d.prof){if(d.prof===me.uid&&!isAdmin)go('profile');else go('userProfile',{uid:d.prof,name:d.name||''});return}
  if(d.chat){const p=P[d.chat];if(p)busyBtn(t,()=>startChat(p.authorId,p.authorName));return}
  if(d.conv){go('chat',{cid:d.conv});return}
  if(d.roconv){go('chat',{cid:d.roconv,ro:true});return}
  if(d.mreply){const m=MSGS.find(x=>x.id===d.mreply);if(m){setReply(m.text);$('msg').focus()}return}
  if(d.medit){editMsg(d.medit);return}
  if(d.mdel){delMsg(d.mdel);return}
  if(d.cdel!==undefined){const c=PD.contacts[+d.cdel];if(!c.v.trim()||await ask('حذف وسيلة التواصل؟')){PD.contacts.splice(PD.contacts.indexOf(c),1);renderContacts();$('pContacts').dispatchEvent(new Event('input',{bubbles:true}))}return}
  if(d.edit){const p=P[d.edit];if(p)openForm(p.type,p.details,d.edit);return}
  if(d.reqdel){reqDelete(d.reqdel);return}
  if(d.ok){decide(d.ok,'approved');return}
  if(d.no){decide(d.no,'rejected');return}
  if(d.del){delPost(d.del);return}
  if(d.aok){decideReq(d.aok,true);return}
  if(d.ano){decideReq(d.ano,false);return}
  if(d.rview){go('chat',{cid:d.rview,ro:true});return}
  if(d.rdel){delConvById(d.rdel);return}
  if(d.rban){toggleBan(d.rban);return}
  if(d.wipeu){wipeUserChats(d.wipeu);return}
  if(d.rclose){closeReport(d.rclose);return}
  if(d.jok){joinOk(d.jok);return}
  if(d.jno){joinNo(d.jno);return}
  if(d.eduser){edUser(d.eduser);return}
  if(d.resetuser){resetUser(d.resetuser);return}
  if(d.deluser){delUser(d.deluser);return}
});
history.replaceState({s:'login',i:0},'');
