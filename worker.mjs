// Standalone Worker. Only the platform's signed-in identity may change its own listings.
const counties='基隆市 臺北市 新北市 桃園市 新竹市 新竹縣 苗栗縣 臺中市 彰化縣 南投縣 雲林縣 嘉義市 嘉義縣 臺南市 高雄市 屏東縣 宜蘭縣 花蓮縣 臺東縣 澎湖縣 金門縣 連江縣'.split(' ');
const limits={channel:10,category:24,name:80,permit:80,title:90,county:5,kind:6,unit:24,price:13,contact:120,phone:24,includes:800,excludes:800,method:500,area:120,until:10,lead:3,cancel:250};
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const fail=(error,code=400)=>reply({error},code);
const today=()=>new Date(Date.now()+28800000).toISOString().slice(0,10);
export default {async fetch(req,env){
 const u=new URL(req.url);
 if(!['/api/listings','/api/inquiries'].includes(u.pathname)){
  if(!['/','/index.html'].includes(u.pathname))return new Response('Not found',{status:404});
  return new Response(html,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-cache','referrer-policy':'no-referrer'}});
 }
 const uid=req.headers.get('oai-authenticated-user-id');
 const admin=!!uid&&!!env.RITE_OWNER_EMAIL&&req.headers.get('oai-authenticated-user-email')?.toLowerCase()===env.RITE_OWNER_EMAIL.toLowerCase();
 const read=req.method==='GET';
 if(!read&&!uid)return fail('請先登入。',401);
 if(!read&&(req.method!=='POST'||req.headers.get('origin')!==u.origin||req.headers.get('content-type')!=='application/json'))return fail('請由站內表單操作。',403);
 try{
 const db=env.DB;
 // This standalone table is not owned by a migration framework.
 await db.prepare('CREATE TABLE IF NOT EXISTS service_listings (id TEXT PRIMARY KEY, owner TEXT NOT NULL, rev TEXT NOT NULL, until_day TEXT NOT NULL, body TEXT NOT NULL)').run();
 await db.prepare("CREATE TABLE IF NOT EXISTS merchant_accounts (owner TEXT PRIMARY KEY, business TEXT NOT NULL, permit TEXT NOT NULL, contact TEXT NOT NULL, requested INTEGER DEFAULT 0, paid_until TEXT DEFAULT '')").run();
 const account=uid?await db.prepare('SELECT business,permit,contact,requested,paid_until FROM merchant_accounts WHERE owner=?').bind(uid).first():null;
 const pro=!!account&&account.paid_until>=today();
 if(u.pathname==='/api/inquiries'){
  if(!uid)return fail('登入後才能查看或傳送訊息。',401);
  await db.prepare("CREATE TABLE IF NOT EXISTS inquiries (id TEXT PRIMARY KEY, buyer TEXT NOT NULL, seller TEXT NOT NULL, listing TEXT NOT NULL, title TEXT NOT NULL, message TEXT NOT NULL, contact TEXT NOT NULL, reply TEXT NOT NULL, stage TEXT NOT NULL, created INTEGER NOT NULL, changed INTEGER NOT NULL)").run();
  const now=Date.now(),cutoff=now-90*86400000;
  await db.prepare('DELETE FROM inquiries WHERE created<?').bind(cutoff).run();
  if(read){
   const incoming=u.searchParams.has('received');
   const rows=await db.prepare('SELECT id,title,message,contact,reply,stage,created,changed FROM inquiries WHERE '+(incoming?'seller':'buyer')+'=? ORDER BY changed DESC LIMIT 301').bind(uid).all();
   return reply({items:rows.results.slice(0,300),limited:rows.results.length>300});
  }
  const x=await req.json().catch(()=>null);
  if(!x||typeof x.id!=='string')return fail('資料有誤。');
  if(x.action==='send'){
   const item=await db.prepare('SELECT owner,body FROM service_listings WHERE id=? AND until_day>=?').bind(x.id,today()).first();
   if(!item)return fail('此服務已下架或過期。',404);
   if(item.owner===uid)return fail('無法詢問自己的刊登。');
   const d=JSON.parse(item.body);
   if(d.channel==='同業'&&!account&&!admin)return fail('限業者詢問。',403);
   if(typeof x.message!=='string'||!x.message.trim()||x.message.length>600||typeof x.contact!=='string'||x.contact.length>100||x.contact.trim()&&x.consent!==true)return fail('請填寫訊息，留下聯絡方式須同意提供給此業者。');
   if(x.callback===true&&!/^\+?\d{8,15}$/.test(x.contact.replace(/[ ()-]/g,'')))return fail('請確認回電號碼。');
   const r=await db.prepare("INSERT INTO inquiries SELECT ?,?,?,?,?,?,?, '', '待回覆',?,? WHERE (SELECT count(*) FROM inquiries WHERE buyer=? AND created>?)<20 AND NOT EXISTS (SELECT 1 FROM inquiries WHERE buyer=? AND listing=? AND created>?)").bind(crypto.randomUUID(),uid,item.owner,x.id,d.name+' · '+d.title,(x.callback?'請回電｜':'')+x.message.trim(),x.contact.trim(),now,now,uid,now-86400000,uid,x.id,now-30000).run();
   return r.meta.changes?reply({ok:true}):fail('請勿重複傳送。每方案間隔 30 秒，每日最多 20 則。',429);
  }
  if(x.action==='delete'){
   const r=await db.prepare('DELETE FROM inquiries WHERE buyer=? AND id=?').bind(uid,x.id).run();
   return r.meta.changes?reply({ok:true}):fail('找不到詢問。',404);
  }
  if(x.action!=='respond'||!['待回覆','已回覆','洽談中','已接案','已結束'].includes(x.stage)||typeof x.reply!=='string'||x.reply.length>600||x.stage==='已回覆'&&!x.reply.trim())return fail('請確認處理狀態與回覆。');
  const r=await db.prepare('UPDATE inquiries SET reply=?,stage=?,changed=? WHERE id=? AND seller=?').bind(x.reply.trim(),x.stage,now,x.id,uid).run();
  return r.meta.changes?reply({ok:true}):fail('找不到詢問。',404);
 }
 if(read){
  if(u.searchParams.has('admin')){
   if(!admin)return fail('限平台管理者。',403);
   return reply(await db.prepare("SELECT count(*) AS shops, count(CASE WHEN requested=1 THEN 1 END) AS requests, count(CASE WHEN paid_until>=? THEN 1 END) AS paid, (SELECT count(*) FROM service_listings WHERE until_day>=?) AS valid FROM merchant_accounts").bind(today(),today()).first());
  }
  const channel=u.searchParams.get('channel')||'家屬';
  if(channel==='同業'&&!account&&!admin)return fail('註冊業者後才能查看同業合作。',403);
  const mine=u.searchParams.has('mine');
  if(mine&&!uid)return fail('請先登入。',401);
  const q=mine?'SELECT id,rev,body FROM service_listings WHERE owner=?':"SELECT id,body FROM (SELECT l.id,l.body,l.rowid AS pos,a.paid_until,row_number() OVER (PARTITION BY l.owner ORDER BY l.rowid) AS seq FROM service_listings l JOIN merchant_accounts a ON a.owner=l.owner WHERE until_day>=?) WHERE (seq<=3 OR paid_until>=?) AND COALESCE(json_extract(body,'$.channel'),'家屬')=? ORDER BY pos DESC LIMIT 1001";
  const rows=(await db.prepare(q).bind(...(mine?[uid]:[today(),today(),channel])).all()).results;
  return reply({...(mine?{account,pro,admin}:{}),items:rows.slice(0,1000).map(({id,rev,body})=>({...JSON.parse(body),id,rev})),limited:rows.length>1000});
 }
 if(Number(req.headers.get('content-length'))>24000)return fail('資料過長');
 const x=await req.json().catch(()=>null);
 if(!x||typeof x!=='object')return fail('格式錯誤');
 const conflict=()=>fail('刊登已異動或無權編輯，請重新載入。',409);
 if(x.action==='register'){
  if(!['business','permit','contact'].every(k=>typeof x[k]==='string'&&x[k].trim()&&x[k].length<=80)||!x.consent)return fail('請完整填寫業者資料。');
  await db.prepare('INSERT INTO merchant_accounts (owner,business,permit,contact) VALUES (?,?,?,?) ON CONFLICT(owner) DO NOTHING').bind(uid,x.business.trim(),x.permit.trim(),x.contact.trim()).run();
  return reply({ok:true});
 }
 if(!account)return fail('請先免費註冊業者。',403);
 if(x.action==='subscribe'){
  await db.prepare('UPDATE merchant_accounts SET requested=1 WHERE owner=?').bind(uid).run();
  return reply({ok:true});
 }
 if(x.action==='remove'){
  const r=await db.prepare('DELETE FROM service_listings WHERE id=? AND owner=? AND rev=?').bind(String(x.id),uid,String(x.rev)).run();
  return r.meta.changes?reply({ok:true}):conflict();
 }
 if(x.action!=='publish'||x.consent!==true)return fail('請確認刊登內容。');
 const d={};
 for(const [k,len] of Object.entries(limits)){
  d[k]=typeof x[k]==='string'?x[k].trim():'';
  if(d[k].length>len)return fail('欄位過長。');
 }
 d.channel||='家屬';
 if(!['家屬','同業','毛孩'].includes(d.channel))return fail('請選擇刊登專區。');
 if(['name','permit','title','contact','includes','excludes','method','unit','area'].some(k=>!d[k])||!counties.includes(d.county)||!['單項','套裝'].includes(d.kind))return fail('請補齊刊登欄位、適用範圍、單位及計價說明。');
 if(d.name!==account.business||d.permit!==account.permit)return fail('請使用帳號登記的名稱與許可字號。');
 if(!/^[1-9]\d{0,11}$/.test(d.price))return fail('請填可實際提供的起價，至少 1 元。');
 if(!/^\d{4}-\d\d-\d\d$/.test(d.until)||!Number.isFinite(Date.parse(d.until))||new Date(d.until).toISOString().slice(0,10)!==d.until||d.until<today())return fail('請填有效期限，過期會自動隱藏。');
 if(d.phone&&!/^\+?\d{8,15}$/.test(d.phone.replace(/[ ()-]/g,'')))return fail('請確認電話號碼。');
 if(d.lead&&(!/^\d+$/.test(d.lead)||+d.lead>365))return fail('請確認工作天數。');
 const id=x.id||crypto.randomUUID(),rev=crypto.randomUUID(),body=JSON.stringify({...d,updated:today()});
 if(x.id&&!pro){
  const old=await db.prepare('SELECT until_day FROM service_listings WHERE id=? AND owner=?').bind(x.id,uid).first();
  if(!old)return conflict();
  if(old.until_day<today()){
   const n=await db.prepare('SELECT count(*) AS n FROM service_listings WHERE owner=? AND until_day>=?').bind(uid,today()).first();
   if(n.n>=3)return fail('免費額度已滿，請先下架其他項目。');
  }
 }
 const r=x.id?await db.prepare('UPDATE service_listings SET body=?,rev=?,until_day=? WHERE id=? AND owner=? AND rev=?').bind(body,rev,d.until,id,uid,String(x.rev)).run():
 await db.prepare('INSERT INTO service_listings SELECT ?,?,?,?,? WHERE (SELECT count(*) FROM service_listings WHERE owner=? AND until_day>=?)< ?').bind(id,uid,rev,d.until,body,uid,today(),pro?1000:3).run();
 if(!r.meta.changes)return x.id?conflict():fail('每帳號可刊登 3 筆，請先移除舊刊登。',409);
 return reply({id,rev});
 }catch{return fail('刊登服務暫時無法連線，請稍後重試。',503)}
}};
