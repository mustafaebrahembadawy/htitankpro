/* إضافات الواجهة: لا تغيّر البيانات ولا الخلفية */
const $=id=>document.getElementById(id);
const el=(tag,props)=>Object.assign(document.createElement(tag),props);
const watch=(node,fn)=>{new MutationObserver(fn).observe(node,{childList:true});fn()};
let saved=[];try{saved=JSON.parse(localStorage.getItem('hti-saved'))||[]}catch(e){}
let type='';

/* الرئيسية: فلترة، حفظ، مشاركة، عرض المزيد، فواصل الآلاف */
const posts=$('posts'),bar=el('div',{className:'filters'}),none=el('div',{className:'empty',textContent:'لا توجد نتائج',hidden:true});
const TYPES=[['','الكل'],['رائد|Entrepreneur','رائد أعمال'],['مستثمر|Investor','مستثمر'],['saved','المحفوظة']];
TYPES.forEach(([v,t])=>{
  const b=el('button',{type:'button',textContent:t,className:v?'':'on'});
  b.onclick=()=>{type=v;[...bar.children].forEach(x=>x.classList.toggle('on',x===b));filter()};
  bar.append(b);
});
posts.before(bar);posts.after(none);
const key=p=>(p.querySelector('[data-prof]')?.dataset.prof||'')+'|'+(p.querySelector('[data-chat],[data-edit]')?.dataset.chat||p.querySelector('[data-edit]')?.dataset.edit||'');
function filter(){
  const all=[...posts.querySelectorAll('article.post')];
  all.forEach(p=>p.hidden=type==='saved'?!saved.includes(key(p)):!!type&&!new RegExp(type).test(p.querySelector('.pill')?.textContent));
  none.hidden=!all.length||all.some(p=>!p.hidden);
}
function decorate(){
  posts.querySelectorAll('article.post:not([data-x])').forEach(p=>{
    p.dataset.x=1;
    p.querySelectorAll('.det').forEach(d=>{
      const v=d.querySelector('.v');if(!v)return;
      const s=v.textContent.trim();
      if(/المبلغ|Amount/.test(d.textContent)&&/^\d{4,}$/.test(s))v.textContent=Number(s).toLocaleString('en-US');
      if(s.length>220){
        v.classList.add('clamp');
        const m=el('button',{type:'button',className:'more',textContent:'عرض المزيد'});
        m.onclick=()=>{m.textContent=v.classList.toggle('clamp')?'عرض المزيد':'عرض أقل'};
        d.append(m);
      }
    });
    const text=[...p.querySelectorAll('.det')].map(d=>d.innerText).join('\n');
    const row=el('div',{className:'tools'});
    const save=el('button',{type:'button',textContent:saved.includes(key(p))?'محفوظ':'حفظ'});
    save.onclick=()=>{
      const k=key(p);saved=saved.includes(k)?saved.filter(x=>x!==k):[...saved,k];
      try{localStorage.setItem('hti-saved',JSON.stringify(saved))}catch(e){}
      save.textContent=saved.includes(k)?'محفوظ':'حفظ';filter();
    };
    const share=el('button',{type:'button',textContent:'مشاركة'});
    share.onclick=async()=>{try{
      if(navigator.share)await navigator.share({title:'HTI TANK',text});
      else{await navigator.clipboard.writeText(text);share.textContent='تم النسخ'}
    }catch(e){}};
    row.append(save,share);p.append(row);
  });
  filter();
}
watch(posts,decorate);

/* بحث في الدردشات وقوائم الإدارة */
for(const id of ['chatList','usersL','pubL']){
  const list=$(id),q=el('input',{type:'search',placeholder:'بحث',className:'lsearch'});
  const run=()=>list.querySelectorAll(':scope>*:not(.empty)').forEach(c=>c.hidden=!c.textContent.toLowerCase().includes(q.value.trim().toLowerCase()));
  q.oninput=run;
  if(id==='chatList'){list.before(q);watch(list,run)}
  else{ /* تبقى الخانة ظاهرة مع قسمها فقط */
    list.before(q);const sync=()=>q.hidden=list.hidden;
    new MutationObserver(sync).observe(list,{attributes:true});sync();watch(list,run);
  }
}

/* الكل / غير المقروءة */
const cf=el('div',{className:'filters'});
['الكل','غير المقروءة'].forEach((t,i)=>{const b=el('button',{type:'button',textContent:t,className:i?'':'on'});b.onclick=()=>{[...cf.children].forEach(x=>x.classList.toggle('on',x===b));$('chatList').classList.toggle('unread',!!i)};cf.append(b)});
$('chatList').before(cf);

/* عداد الأحرف وتمدد صناديق الكتابة */
document.addEventListener('input',e=>{
  const t=e.target;if(t.tagName!=='TEXTAREA')return;
  t.style.height='auto';t.style.height=t.scrollHeight+2+'px';
  if(t.maxLength>0){
    let c=t.nextElementSibling;
    if(!c?.classList.contains('counter')){c=el('small',{className:'counter'});t.after(c)}
    c.textContent=t.value.length+' / '+t.maxLength;
  }
});

/* زر النزول لأحدث رسالة */
const msgs=$('msgs'),down=el('button',{type:'button',className:'todown',textContent:'↓',hidden:true});
down.setAttribute('aria-label','أحدث رسالة');
down.onclick=()=>msgs.scrollTo({top:msgs.scrollHeight,behavior:'smooth'});
msgs.after(down);
msgs.addEventListener('scroll',()=>down.hidden=msgs.scrollHeight-msgs.scrollTop-msgs.clientHeight<200);

/* نسخ رسالة: نقر مزدوج، أو ضغط مطول على أندرويد */
const say=t=>{const e=$('toast');e.textContent=t;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),2500)};
async function copyMsg(e){
  const b=e.target.closest('.bubble');if(!b)return;
  e.preventDefault();
  const c=b.cloneNode(true);c.querySelectorAll('.bt,.quote').forEach(x=>x.remove());
  try{await navigator.clipboard.writeText(c.textContent);say('تم النسخ')}catch(x){}
}
msgs.addEventListener('dblclick',copyMsg);msgs.addEventListener('contextmenu',copyMsg);

/* بحث داخل الرسائل المعروضة */
const mq=el('input',{type:'search',placeholder:'بحث في الرسائل',className:'lsearch'});
msgs.before(mq);
const findMsg=()=>msgs.querySelectorAll('.msg').forEach(m=>m.hidden=!m.querySelector('.bubble')?.textContent.toLowerCase().includes(mq.value.trim().toLowerCase()));
mq.oninput=findMsg;watch(msgs,findMsg);
new MutationObserver(()=>{mq.value='';findMsg()}).observe($('chatName'),{childList:true});

/* إنشاء البوست: مسودة محفوظة على الجهاز وتحقق من الأرقام */
const fields=$('fields'),dkey=()=>'hti-draft-'+$('fTitle').textContent;
const inputs=()=>[...fields.querySelectorAll('input,textarea,select')];
watch(fields,()=>{
  const all=inputs();all.forEach(i=>{if(i.tagName==='TEXTAREA')i.maxLength=1000});
  if(all.some(i=>i.tagName!=='SELECT'&&i.value))return; /* تعديل بوست موجود */
  try{const d=JSON.parse(localStorage.getItem(dkey()));if(d)all.forEach((i,n)=>{if(d[n])i.value=d[n]})}catch(e){}
});
fields.addEventListener('input',()=>{try{localStorage.setItem(dkey(),JSON.stringify(inputs().map(i=>i.value)))}catch(e){}});
$('bSubmit').addEventListener('click',e=>{
  const bad=inputs().find(i=>i.type==='number'&&i.value&&(Number(i.value)<0||(/سنوات|Years/.test(i.previousElementSibling?.textContent)&&(!Number.isInteger(Number(i.value))||Number(i.value)>200))));
  if(bad){e.stopImmediatePropagation();say('راجع الأرقام المكتوبة');bad.focus()}
},true);

/* فحص الصور قبل الرفع */
for(const id of ['fImg','pFile'])$(id).addEventListener('change',e=>{
  const f=e.target.files[0];
  if(f&&(!f.type.startsWith('image/')||f.size>10*1024*1024)){e.stopImmediatePropagation();e.target.value='';say('اختر صورة أقل من 10 ميجا')}
},true);

/* تنبيه قبل الخروج من الملف الشخصي بدون حفظ */
let dirty=false;
$('profile').addEventListener('input',()=>dirty=true);
$('profile').querySelector('[data-back]').addEventListener('click',e=>{
  if(!dirty)return;
  if(confirm('لديك تعديلات لم تُحفظ. هل تريد الخروج؟'))dirty=false;else e.stopImmediatePropagation();
},true);
addEventListener('beforeunload',e=>{if(dirty)e.preventDefault()});

/* بعد نجاح الإرسال أو الحفظ */
new MutationObserver(()=>{
  const t=$('toast').textContent;
  if(/للمراجعة|for review/.test(t))try{localStorage.removeItem(dkey())}catch(e){}
  if(/تم حفظ الملف|Profile saved/.test(t))dirty=false;
}).observe($('toast'),{childList:true});

/* تقسيمة صفحة المستخدم */
document.querySelector('#feed .home-feed-column').prepend(document.querySelector('#feed .top'));
const msgFirst=()=>posts.querySelectorAll('article.post').forEach(p=>{const m=p.querySelector(':scope [data-chat]'),t=p.querySelector('.tools');if(m&&t&&m.parentElement!==t)t.prepend(m)});
watch(posts,msgFirst);
const nav=el('nav',{className:'bnav'});
[['home','الرئيسية',()=>$('feed').scrollTo({top:0,behavior:'smooth'})],['search','بحث','#feed .fbar [data-go=search]'],['plus','بوست جديد','#bNew'],['chat','الدردشات','#feed .fbar [data-go=chats]'],['user','ملفي','#feed [data-go=profile].mecircle']].forEach(([ic,t,a])=>{
  const P={home:'<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',plus:'<path d="M12 5v14M5 12h14"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>'};
  const b=el('button',{type:'button',className:'n-'+ic,innerHTML:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[ic]}</svg>`});
  b.setAttribute('aria-label',t);
  b.onclick=typeof a==='function'?a:()=>document.querySelector(a).click();
  nav.append(b);
});
$('feed').append(nav);
