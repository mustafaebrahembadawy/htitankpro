/* إدارة الأدمن: الواجهة فقط، والحماية الحقيقية في firestore.rules */
import {collection,doc,onSnapshot,writeBatch,updateDoc,serverTimestamp,query,orderBy,limit,getDocs} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {tr,LOCALE} from "./i18n.js";
import {getAuth} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
const SEC={P:'منتظرة',N:'تسجيلات جديدة',R:'الطلبات',B:'البلاغات',A:'منشورة',C:'المحادثات',U:'المستخدمون',S:'الإحصائيات'};
const ACT={view:'يشوف',edit:'يعدل'};
const h=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let subs=[],A={},U={};
const OP={password:'تغيير كلمة المرور',add:'إضافة أدمن',delete:'إزالة الصفة الإدارية',disable:'تعطيل',enable:'تفعيل',permissions:'تعديل الصلاحيات'};
const when=t=>t?.toDate?t.toDate().toLocaleString(LOCALE):'—';
const perms=p=>Object.entries(p||{}).map(([k,v])=>`<span>${SEC[k]||h(k)}</span>: ${Object.keys(ACT).filter(x=>v[x]).map(x=>`<span>${ACT[x]}</span>`).join(' + ')}`).join(' | ')||'—';
const okImg=p=>/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(p||'');
const shrink=async f=>{const i=await createImageBitmap(f),c=document.createElement('canvas'),m=Math.min(i.width,i.height);c.width=c.height=160;c.getContext('2d').drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,160,160);return c.toDataURL('image/jpeg',.8)};
function selfCard(db,me,d){
  const pic=okImg(d.photo)?`<img src="${d.photo}" alt="">`:`<span>${h((d.name||'?')[0])}</span>`;
  document.getElementById('aHome').insertAdjacentHTML('afterend',`<button type="button" id="admMeBtn" aria-label="${h(tr('ملفي'))}">${pic}</button>`);
  document.body.insertAdjacentHTML('beforeend',`<dialog id="admMe"><label class="mepic" title="${h(tr('تغيير الصورة'))}">${pic}<input id="mePic" type="file" accept="image/*" hidden></label><input id="meName" maxlength="40" value="${h(d.name)}"><div class="row"><button class="btn sm" id="meSave">حفظ</button><button class="btn sec sm" id="meClose">إلغاء</button></div></dialog>`);
  document.getElementById('admMeBtn').onclick=()=>document.getElementById('admMe').showModal();
  document.getElementById('meClose').onclick=()=>document.getElementById('admMe').close();
  document.getElementById('mePic').onchange=e=>{const f=e.target.files[0];if(f){const i=document.createElement('img');i.src=URL.createObjectURL(f);i.alt='';const l=e.target.parentElement;l.querySelector('img,span')?.replaceWith(i)}};
  document.getElementById('meSave').onclick=async()=>{try{const f=document.getElementById('mePic').files[0],v={name:document.getElementById('meName').value.trim()||d.name};if(f)v.photo=await shrink(f);await updateDoc(doc(db,'admins',me),v);location.reload()}catch(e){say('تعذر الحفظ')}};
}
const say=t=>{const e=document.getElementById('toast');e.textContent=t;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),2800)};
export function initAdmins(db,me,sup,data){
  subs.forEach(f=>f());subs=[];
  const home=document.getElementById('homeL'),scr=home.parentElement;
  document.getElementById('admNav')?.remove();document.getElementById('admL')?.remove();document.getElementById('admMe')?.remove();document.getElementById('admMeBtn')?.remove();
  home.querySelectorAll('[data-tab]').forEach(b=>b.hidden=!sup&&!data.perms?.[b.dataset.tab]?.view);
  if(!sup){
    selfCard(db,me,data); /* أي تغيير في الصلاحيات يُطبق فورًا */
    /* مقارنة لا تتأثر بترتيب المفاتيح، حتى لا تتكرر إعادة التحميل */
    const sig=d=>JSON.stringify([!!d?.active,Object.entries(d?.perms||{}).map(([k,v])=>[k,Object.keys(v).filter(x=>v[x]).sort()]).sort()]);
    const was=sig(data);
    subs.push(onSnapshot(doc(db,'admins',me),s=>{if(!s.metadata.fromCache&&sig(s.data())!==was)location.reload()}));
    return;
  }
  const nav=document.querySelector('#mod .anav');
  const adminNav=document.createElement('button');
  adminNav.type='button';adminNav.id='admNav';adminNav.className='homebtn admin-nav-btn';adminNav.dataset.tab='X';
  adminNav.innerHTML='<span>'+h(tr('إدارة الأدمن'))+'</span>';
  nav?.append(adminNav);
  scr.insertAdjacentHTML('beforeend',`<div id="admL" hidden>
    <p id="admN" class="admstats"></p>
    <section class="admcard"><h2>إنشاء حساب أدمن</h2><div class="admgrid"><input id="nName" placeholder="الاسم"><input id="nUser" placeholder="اليوزر (إنجليزي)" autocomplete="off"><input id="nPass" type="password" placeholder="الباسورد (8 على الأقل)" autocomplete="new-password"></div><button class="btn" id="admAdd">إنشاء حساب أدمن</button><div id="admReq"></div></section>
    <section class="admcard"><h2>قائمة الأدمن</h2><div class="admbar"><input id="admQ" type="search" placeholder="بحث"><select id="admF"><option value="">الكل</option><option value="1">النشطون</option><option value="0">المعطلون</option></select></div><div id="admList"><div class="empty">جارٍ التحميل</div></div></section>
    <section class="admcard"><div class="admhead"><h2>سجل النشاطات</h2><button class="btn no sm" id="admClear">مسح السجل</button></div><div id="admLog"></div></section></div>`);
  const $=id=>document.getElementById(id);
  let seen={},busy=false;
  const fail=()=>say('تعذر تحميل البيانات');
  const save=async(uid,val,action)=>{
    if(busy)return;busy=true;
    const b=writeBatch(db),ref=doc(db,'admins',uid);
    val?b.set(ref,val):b.delete(ref);
    b.set(doc(collection(db,'adminLog')),{by:me,target:uid,name:val?.name??A[uid]?.name??'',action,before:A[uid]?.perms??null,perms:val?.perms??null,at:serverTimestamp()});
    try{await b.commit();say('تم تنفيذ العملية')}catch(e){say('تعذر تنفيذ العملية')}finally{busy=false}
  };
  const filter=()=>{
    const q=$('admQ').value.trim().toLowerCase(),f=$('admF').value;
    $('admList').querySelectorAll('[data-id]').forEach(c=>{const a=A[c.dataset.id];c.hidden=!(a.name+' '+a.email).toLowerCase().includes(q)||(f!==''&&!!a.active!==(f==='1'))});
  };
  const draw=()=>{
    const all=Object.entries(A),on=all.filter(([,a])=>a.active).length;
    $('admN').innerHTML=`<span>الأدمن</span>: ${all.length} · <span>النشطون</span>: ${on} · <span>المعطلون</span>: ${all.length-on}`;
    $('admList').innerHTML=all.map(([id,a])=>`<article class="post in" data-id="${h(id)}">
      <header class="ahead">${/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(a.photo||'')?`<img class="aphoto" src="${a.photo}" alt="">`:`<span class="aphoto" translate="no">${h(String(a.name||'?').trim().charAt(0))}</span>`}
        <div class="awho" translate="no"><b>${h(a.name)}</b><small>${h(a.username||a.email)}</small></div><span class="astate${a.active?' on':''}">${a.active?'مفعل':'معطل'}</span></header>
      <dl class="ameta"><div><dt>تاريخ الإضافة</dt><dd>${when(a.addedAt)}</dd></div><div><dt>آخر نشاط</dt><dd>${when(seen[id])}</dd></div></dl>
      ${Object.entries(SEC).map(([k,n])=>`<div class="row"><span>${n}</span>${Object.entries(ACT).map(([x,l])=>`<label><input type="checkbox" style="width:auto" data-p="${k}.${x}" ${a.perms?.[k]?.[x]?'checked':''}> <span>${l}</span></label>`).join('')}</div>`).join('')}
      <div class="row"><button class="btn sec sm" data-a="password">تغيير الباسورد</button><button class="btn sm" data-a="permissions">حفظ التغييرات</button><button class="btn sec sm" data-a="${a.active?'disable':'enable'}">${a.active?'تعطيل':'تفعيل'}</button><button class="btn no sm" data-a="delete">حذف الأدمن</button></div></article>`).join('')||'<div class="empty">لا يوجد أدمن بعد</div>';
    filter();
  };
  const wipe=async refs=>{try{for(let i=0;i<refs.length;i+=400){const b=writeBatch(db);refs.slice(i,i+400).forEach(r=>b.delete(r));await b.commit()}say('تم تنفيذ العملية')}catch(e){say('تعذر تنفيذ العملية')}};
  $('admClear').onclick=async()=>{if(confirm(tr('مسح سجل النشاطات بالكامل؟')))wipe((await getDocs(collection(db,'adminLog'))).docs.map(d=>d.ref))};
  $('admLog').onclick=e=>{const id=e.target.closest('[data-log]')?.dataset.log;if(id&&confirm(tr('حذف هذا السجل؟')))wipe([doc(db,'adminLog',id)])};
  $('admQ').oninput=filter;$('admF').onchange=filter;
  const api=async body=>{
    try{const r=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await getAuth().currentUser.getIdToken()},body:JSON.stringify(body)});
      const j=await r.json();if(!r.ok)throw Error(j.error);say('تم تنفيذ العملية');return true}catch(e){say(e.message||'تعذر تنفيذ العملية')}
  };
  $('admAdd').onclick=async()=>{const b=$('admAdd');b.disabled=true;if(await api({action:'add',name:$('nName').value.trim(),username:$('nUser').value.trim(),password:$('nPass').value}))$('nName').value=$('nUser').value=$('nPass').value='';b.disabled=false};
  $('admList').onclick=e=>{
    const act=e.target.closest('[data-a]')?.dataset.a;if(!act)return;
    const card=e.target.closest('[data-id]'),id=card.dataset.id,a=A[id];
    if(act==='password'){const p=prompt('الباسورد الجديد لـ '+a.name);if(p)api({action:act,uid:id,password:p});return}
    if(!confirm(`${tr(OP[act])}: ${a.name}?`))return;
    if(act==='delete')return api({action:act,uid:id});
    if(act!=='permissions')return save(id,{...a,active:act==='enable'},act);
    const p={};
    card.querySelectorAll('[data-p]:checked').forEach(c=>{const [k,x]=c.dataset.p.split('.');(p[k]??={view:true})[x]=true;if(x==='edit')p[k].delete=true});
    save(id,{...a,perms:p},act);
  };
  /* تُقرأ مرة واحدة حتى لا تمسح التحديثات المتكررة اختيارات لم تُحفظ */
  const once=(name,fn)=>getDocs(collection(db,name)).then(s=>{s.forEach(d=>fn(d.id,d.data()));draw()}).catch(()=>{});
  subs.push(onSnapshot(collection(db,'admins'),s=>{A={};s.forEach(d=>A[d.id]=d.data());draw();once('presence',(i,d)=>seen[i]=d.lastSeen)},fail));
  subs.push(onSnapshot(collection(db,'users'),s=>{U={};s.forEach(d=>U[d.id]=d.data())},fail));
  subs.push(onSnapshot(collection(db,'resetRequests'),s=>{$('admReq').innerHTML=s.docs.map(d=>`<p class="sub">طلب نسيان باسورد: <bdi>${h(d.id)}</bdi></p>`).join('')},fail));
  subs.push(onSnapshot(query(collection(db,'adminLog'),orderBy('at','desc'),limit(50)),s=>{$('admLog').innerHTML=s.docs.map(d=>{const l=d.data();return `<div class="logrow"><div class="logtxt"><p><b><span>${OP[l.action]||h(l.action)}</span> · <bdi translate="no">${h(l.name)}</bdi></b></p><p class="sub"><span>المنفذ</span>: ${l.by===me?'<span>المسؤول الأساسي</span>':`<bdi translate="no">${h(U[l.by]?.name||l.by)}</bdi>`} · ${when(l.at)}</p>${l.action==='permissions'?`<p class="sub"><span>قبل</span>: ${perms(l.before)}</p><p class="sub"><span>بعد</span>: ${perms(l.perms)}</p>`:''}</div><button class="btn no sm" data-log="${d.id}">حذف</button></div>`}).join('')||'<div class="empty">لا توجد عمليات</div>'},fail));
}
