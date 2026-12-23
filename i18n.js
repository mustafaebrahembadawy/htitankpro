/* تبديل اللغة: العربية هي الأصل، ونترجم الواجهة فقط (وليس ما يكتبه المستخدمون) */
export let LANG='ar';try{LANG=localStorage.getItem('hti-lang')||'ar'}catch(e){}
export const LOCALE=LANG==='en'?'en-GB':'ar-EG';
const T=`جارٍ الرفع|Uploading
تعذر تحميل المرفق|Could not load attachment
ستُرسل الرسالة دون إظهار هوية مرسلها الأصلي.|The message will be forwarded without revealing the original sender.
تحقق من قواعد Firestore وStorage وصلاحيات الحساب|Check Firestore and Storage rules and account permissions
الملف أكبر من 10 ميجابايت|File is larger than 10 MB
إزالة الصفة الإدارية|Remove admin role
تعديل الصلاحيات|Edit permissions
النشطون|Active
المعطلون|Disabled
الأدمن|Admins
مفعل|Active
معطل|Disabled
تاريخ الإضافة|Added
آخر نشاط|Last activity
المنفذ|By
قبل|Before
بعد|After
جارٍ التحميل|Loading
لا يوجد أدمن بعد|No admins yet
لا توجد عمليات|No activity yet
تم تنفيذ العملية|Done
تعذر تنفيذ العملية|Action failed
تعذر تحميل البيانات|Could not load data
غير المقروءة|Unread
رد|Reply
صورة|Image
معاينة|Preview
إعادة المحاولة|Retry
إرفاق ملف|Attach file
تسجيل صوتي|Record voice
نوع الملف غير مدعوم|Unsupported file type
تعذر قراءة الملف|Could not read the file
المتصفح لا يدعم التسجيل|Recording is not supported in this browser
تم رفض إذن الميكروفون. فعّله من إعدادات المتصفح|Microphone permission denied. Enable it in browser settings
تعذر الوصول إلى الميكروفون|Could not access the microphone
جارٍ التسجيل|Recording
إيقاف ومعاينة|Stop and preview
تعذر حفظ التسجيل، سجّل مقطعًا أقصر|Could not save, record a shorter clip
إعادة توجيه|Forward
معاد توجيهها|Forwarded
توجيه إلى|Forward to
ابحث في محادثاتك|Search your chats
تمت إعادة التوجيه|Message forwarded
تفاعل|React
حذف وسيلة التواصل؟|Remove this contact method?
هل تريد حذف الصورة؟|Remove your photo?
بحث في الرسائل|Search messages
راجع الأرقام المكتوبة|Check the numbers you entered
اختر صورة أقل من 10 ميجا|Choose an image under 10 MB
لديك تعديلات لم تُحفظ. هل تريد الخروج؟|You have unsaved changes. Leave anyway?
الكل|All
تثبيت المحادثة|Pin chat
إلغاء التثبيت|Unpin
تم تثبيت المحادثة|Chat pinned
تم إلغاء التثبيت|Chat unpinned
كتم الإشعارات|Mute
إلغاء الكتم|Unmute
تم كتم الإشعارات|Notifications muted
تم إلغاء الكتم|Notifications unmuted
المحفوظة|Saved
حفظ|Save
محفوظ|Saved
مشاركة|Share
تم النسخ|Copied
عرض المزيد|Show more
عرض أقل|Show less
لا توجد نتائج|No results
أحدث رسالة|Latest message
تذكرني|Remember me
إظهار كلمة المرور|Show password
تم تسجيل الدخول|Logged in
إدارة الأدمن|Admin management
المسؤول الأساسي|Main admin
حذف الأدمن|Delete admin
تغيير الباسورد|Change password
يعدل|Edit
يشوف|View
عرض الكل|View all
عضو HTI TANK|HTI TANK member
ملفي|Me
بوست جديد|New post
إنشاء حساب أدمن|Create admin account
اليوزر (إنجليزي)|Username (English)
الباسورد (8 على الأقل)|Password (min 8)
قائمة الأدمن|Admin list
مسح السجل|Clear log
مسح سجل النشاطات بالكامل؟|Clear the whole activity log?
حذف هذا السجل؟|Delete this entry?
إضافة أدمن|Add admin
تعطيل|Disable
تفعيل|Enable
سجل النشاطات|Activity log
الإيميل|Email
كلمة المرور|Password
دخول|Log in
الدخول بحساب جوجل|Sign in with Google
إنشاء حساب|Create account
نسيت كلمة المرور؟|Forgot password?
رجوع|Back
بياناتك تظهر للإدارة فقط|Your details are visible to admins only
الاسم الكامل|Full name
الجيميل|Gmail
رقم الهاتف|Phone number
كلمة المرور (6 أحرف على الأقل)|Password (at least 6 characters)
إنشاء الحساب|Create account
أكمل بياناتك|Complete your details
خطوة أخيرة. بياناتك تظهر للإدارة فقط|Last step. Only admins see your details
إتمام التسجيل|Finish sign-up
إلغاء وتسجيل الخروج|Cancel and log out
نشر بوست|New post
أجب عن الأسئلة وسيتحول ردك إلى بوست|Answer the questions and your reply becomes a post
إرسال للمراجعة|Send for review
الدردشات|Chats
اكتب رسالة|Write a message
ملفي الشخصي|My profile
تغيير الصورة|Change photo
نبذة تعريفية|About you
عرّف بنفسك أو بمشروعك|Introduce yourself or your project
وسائل التواصل|Contact methods
إضافة وسيلة تواصل|Add contact method
حفظ التغييرات|Save changes
وسائل التواصل التي تضيفها تظهر في ملفك لمن يفتحه.|Contact methods you add are visible to anyone who opens your profile.
مراسلة|Message
منتظرة|Pending
الطلبات|Requests
البلاغات|Reports
منشورة|Published
المحادثات|Conversations
المستخدمون|Users
هذا البوست لمن؟|Who is this post for?
اختر نوع البوست|Choose the post type
رائد أعمال|Entrepreneur
مستثمر|Investor
إبلاغ عن هذا المستخدم|Report this user
يصل البلاغ للإدارة فقط|Only admins receive the report
سبب البلاغ|Reason
إساءة أو تحرش|Abuse or harassment
احتيال أو نصب|Fraud or scam
رسائل مزعجة (سبام)|Spam
أخرى|Other
تفاصيل (اختياري)|Details (optional)
إرسال البلاغ|Send report
تبديل المظهر|Toggle theme
الملف الشخصي|Profile
تسجيل الخروج|Log out
إبلاغ|Report
حذف المحادثة|Delete conversation
حذف المحادثة نهائيًا|Delete conversation permanently
إرسال|Send
تكنولوجيا|Technology
عقارات|Real estate
تجارة|Trade
صناعة|Industry
زراعة|Agriculture
بوست رائد أعمال|Entrepreneur post
بوست مستثمر|Investor post
اسم المشروع|Project name
موقع المشروع|Project location
حجم المشروع|Project size
صغير|Small
متوسط|Medium
كبير|Large
عدد سنوات تواجد المشروع في السوق|Years in the market
المبلغ المطلوب|Amount needed
ماذا تطلب من المستثمر؟|What do you ask of the investor?
المنطقة|Area
المبلغ المتاح للاستثمار|Amount available to invest
القطاع|Sector
الإحصائيات|Statistics
تم تحديث الصورة|Photo updated
تم حذف الصورة|Photo removed
القائمة|Menu
صورة (اختياري)|Photo (optional)
إضافة صورة|Add photo
تسجيلات جديدة|New sign-ups
حسابك قيد المراجعة|Your account is under review
ستتمكن من استخدام الموقع بعد موافقة الإدارة|You can use the site once an admin approves you
تم رفض طلب التسجيل|Your sign-up was rejected
تمت الموافقة على حسابك|Your account was approved
تم قبول المستخدم|User accepted
هل تريد رفض هذا الطلب وحذف الحساب؟|Reject this request and delete the account?
تم رفض المستخدم|User rejected
لا توجد طلبات تسجيل|No sign-up requests
حساب المودريتور غير مسجل في moderators. تأكد أن Document ID يساوي الـ UID|Moderator account is not listed in moderators. The Document ID must equal the UID
بحث|Search
البحث عن مستخدم|Find a user
اكتب اسم المستخدم|Type a user name
لا يوجد مستخدم بهذا الاسم|No user with this name
متصلون الآن|Online now
حذف الصورة|Remove photo
تم الإرسال|Sent
تم الاستلام|Delivered
تمت القراءة|Read
الرئيسية|Home
عدد المستخدمين|Number of users
الاسم|Name
البريد الإلكتروني|Email
إجراءات|Actions
تأكيد|Confirm
إلغاء|Cancel
تعديل الرسالة|Edit message
الرسالة|Message
تعديل بيانات المستخدم|Edit user details
التعليم|Education
الخدمات|Services
التفاصيل|Details
ماذا تتوقع من المشروع؟|What do you expect from the project?
تعديل البوست|Edit post
الآن|Now
واتساب|WhatsApp
الرقم أو الرابط|Number or link
حذف|Delete
تعديل|Edit
تعذر قراءة الصورة|Could not read the image
تم حفظ الملف الشخصي|Profile saved
لا توجد نبذة بعد|No bio yet
تم إيقاف هذا الحساب|This account has been suspended
أدخل الجيميل وكلمة المرور|Enter your email and password
اكتب جيميلك في الخانة أولًا|Type your email in the field first
لو الجيميل مسجل، وصلك رابط إعادة تعيين كلمة المرور|If the email is registered, a reset link has been sent
أكمل كل البيانات|Fill in all the fields
تم إنشاء الحساب|Account created
متصل الآن|Online now
يكتب الآن|Typing
معدّلة|edited
طلبك قيد مراجعة الإدارة|Your request is under admin review
طلب تعديل|Request edit
طلب حذف|Request delete
لا توجد بوستات بعد. كن أول من ينشر.|No posts yet. Be the first to post.
لا توجد دردشات بعد. اضغط "مراسلة" على أي بوست لتبدأ.|No chats yet. Tap "Message" on any post to start.
أجب عن كل الأسئلة أولًا|Answer all the questions first
أُرسل طلب التعديل للإدارة|Edit request sent to admins
أُرسل بوستك للمراجعة|Your post was sent for review
هل تريد إرسال طلب حذف هذا البوست للإدارة؟|Send a request to delete this post?
أُرسل طلب الحذف للإدارة|Delete request sent to admins
المحادثة غير متاحة|Conversation unavailable
عرض الإدارة (قراءة فقط)|Admin view (read only)
ابدأ المحادثة بإرسال رسالة|Send a message to start the conversation
الرسالة لا يمكن أن تكون فارغة|The message cannot be empty
حذف هذه الرسالة؟|Delete this message?
حذف هذه المحادثة نهائيًا من عند الطرفين؟ لا يمكن التراجع.|Delete this conversation for both sides? This cannot be undone.
تم حذف المحادثة|Conversation deleted
حذف هذه المحادثة من عندك؟ لن تظهر لك الرسائل السابقة.|Delete this conversation for you? Earlier messages will be hidden.
قبول|Accept
رفض|Reject
لا توجد بوستات منتظرة|No pending posts
طلب حذف البوست|Post deletion request
طلب تعديل: هذه هي البيانات الجديدة|Edit request: this is the new data
موافقة|Approve
لا توجد طلبات|No requests
حذف البوست|Delete post
لا توجد بوستات منشورة|No published posts
لا توجد محادثات|No conversations
الهاتف|Phone
رابط كلمة المرور|Password link
هذا المستخدم محظور|This user is banned
فك الحظر|Unban
حظر|Ban
حذف كل دردشاته|Delete all their chats
حذف المستخدم|Delete user
لا يوجد مستخدمون|No users
بلاغ|Report
المُبلِّغ|Reporter
المُبلَّغ عنه|Reported user
السبب|Reason
آخر الرسائل وقت البلاغ|Latest messages at report time
عرض المحادثة|View conversation
إغلاق البلاغ|Close report
لا توجد بلاغات|No reports
تم نشر البوست|Post published
تم رفض البوست|Post rejected
هل تريد حذف هذا البوست نهائيًا؟|Delete this post permanently?
تم حذف البوست|Post deleted
تمت الموافقة|Approved
تم رفض الطلب|Request rejected
تم حذف المستخدم|User deleted
الاسم والهاتف مطلوبان|Name and phone are required
تم تعديل بيانات المستخدم|User details updated
تم إرسال الرابط للمستخدم|Link sent to the user
سبق أن أبلغت عن هذه المحادثة|You already reported this conversation
تم إرسال البلاغ للإدارة|Report sent to admins
تم فك الحظر|User unbanned
تم حظر المستخدم|User banned
تم إغلاق البلاغ|Report closed
الجيميل أو كلمة المرور غير صحيحة|Wrong email or password
هذا الجيميل مسجل بالفعل|This email is already registered
كلمة المرور يجب أن تكون 6 أحرف على الأقل|Password must be at least 6 characters
الجيميل غير صحيح|Invalid email
تحقق من الاتصال بالإنترنت|Check your internet connection
أضف رابط الموقع في Authorized domains داخل Firebase|Add the site URL to Authorized domains in Firebase
هذا الجيميل مسجل بطريقة دخول أخرى|This email uses another sign-in method
تأكد من إعدادات Firebase وتفعيل طريقة الدخول (Email/Password و Google)|Check Firebase settings and enabled sign-in methods`;
const D=new Map(T.split('\n').map(l=>l.split('|')));
const R=[[/^رسالة جديدة من (.*)/,'New message from $1'],[/^آخر ظهور: /,'Last seen: '],[/^حدث خطأ: /,'Error: '],[/^البلاغات( \(\d+\))/,'Reports$1'],[/^واتساب: /,'WhatsApp: '],[/ · معدّلة$/,' · edited'],
[/^سيتم حذف المستخدم "(.*)" وكل بوستاته.*/,'User "$1" and all their posts will be deleted and they will be blocked. Are you sure?'],
[/^إرسال رابط إعادة تعيين كلمة المرور إلى (.*)؟$/,'Send a password reset link to $1?'],
[/^حذف كل دردشات (.*) نهائيًا من عند كل الأطراف؟$/,'Permanently delete all chats of $1 for everyone?'],
[/^حظر (.*)؟ سيتم.*/,'Ban $1? They will be signed out and blocked.'],[/^تم حذف (\d+) محادثة$/,'Deleted $1 conversations']];
export function tr(s){
  if(LANG!=='en'||!s)return s;
  const k=String(s).trim();
  if(/HTI\s*TANK|ADMINISTRATION/.test(k)&&!D.has(k))return s;
  if(D.has(k))return String(s).replace(k,D.get(k));
  for(const [a,b] of R)if(a.test(k))return k.replace(a,b);
  return s;
}
/* أماكن فيها كلام المستخدمين: لا تُترجم */
const USER='.bubble,.imeta,#chatName,#uName,#pName,.cl span,.det .v:not(.choice),.stats td.u,.sname,.fprev,textarea';
/* كلمات ثابتة لا تُترجم أبدًا: HTI TANK و ADMINISTRATION */
const PIN='[translate=no],.brand,.orb';
function text(n){
  const p=n.parentElement;if(!p||p.closest('script,style'))return;
  if(p.closest(PIN))return;
  if(p.closest(USER)&&!p.closest('.bt,.empty,.fwd'))return;
  if(p.classList.contains('role'))return;
  if(p.tagName==='OPTION'&&!p.hasAttribute('value'))p.value=p.textContent; /* القيمة المحفوظة تبقى عربية */
  const t=tr(n.nodeValue);if(t!==n.nodeValue)n.nodeValue=t;
}
function walk(n){
  if(n.nodeType===3)return text(n);
  if(n.nodeType!==1)return;
  for(const a of ['placeholder','aria-label','title']){const v=n.getAttribute(a);if(v&&tr(v)!==v)n.setAttribute(a,tr(v))}
  n.childNodes.forEach(walk);
}
const root=document.documentElement;
if(LANG==='en'){
  root.lang='en';root.dir='ltr';document.title='HTI TANK';
  walk(document.body);
  new MutationObserver(ms=>ms.forEach(m=>m.type==='childList'?m.addedNodes.forEach(walk):walk(m.target)))
    .observe(document.body,{subtree:true,childList:true,characterData:true});
  for(const f of ['confirm','prompt']){const o=window[f].bind(window);window[f]=(m,...a)=>o(tr(m),...a)}
}
document.querySelectorAll('[data-lang-btn]').forEach(b=>{
  b.textContent=LANG==='en'?'AR':'EN';
  b.onclick=()=>{try{localStorage.setItem('hti-lang',LANG==='en'?'ar':'en')}catch(e){}location.reload()};
});

/* Storage upload states */
