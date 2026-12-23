const admin=require('firebase-admin');
if(!admin.apps.length)admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
module.exports=async(req,res)=>{
  try{
    const db=admin.firestore(),auth=admin.auth();
    const me=(await auth.verifyIdToken((req.headers.authorization||'').slice(7),true)).uid;
    if(req.method!=='POST'||!(await db.doc('moderators/'+me).get()).exists)return res.status(403).json({error:'غير مسموح'});
    const {action,uid,username,password,name}=req.body;
    const log=(target,n)=>db.collection('adminLog').add({by:me,target,name:n,action,before:null,perms:null,at:admin.firestore.FieldValue.serverTimestamp()});
    if(action!=='delete'&&String(password||'').length<8)throw Error('كلمة المرور 8 أحرف على الأقل');
    if(action==='add'){
      const u=String(username||'').toLowerCase();
      if(!/^[a-z0-9._-]{3,30}$/.test(u))throw Error('اليوزر: حروف إنجليزية وأرقام فقط');
      const email=u+'@admin.htitank.app',r=await auth.createUser({email,password});
      await db.doc('admins/'+r.uid).set({username:u,name:name||u,email,active:true,perms:{},addedAt:admin.firestore.FieldValue.serverTimestamp()});
      await log(r.uid,name||u);
    }else{
      const ref=db.doc('admins/'+uid),d=(await ref.get()).data();
      if(!d||(await db.doc('moderators/'+uid).get()).exists)throw Error('حساب غير صالح');
      if(action==='password'){
        if(!d.username)throw Error('حساب قديم: يغير كلمة مروره بنفسه');
        await auth.updateUser(uid,{password});await auth.revokeRefreshTokens(uid);
        await db.doc('resetRequests/'+d.username).delete();
      }else if(action==='delete'){
        await ref.delete();
        if(d.username){await auth.deleteUser(uid);await db.doc('resetRequests/'+d.username).delete();}
      }else throw Error('طلب غير معروف');
      await log(uid,d.name);
    }
    res.json({ok:true});
  }catch(e){res.status(400).json({error:e.code==='auth/email-already-exists'?'اليوزر مستخدم بالفعل':e.message})}
};
