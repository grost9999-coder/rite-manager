// Injected inside the local guide closure, using the same storage and native bridge.
const business=(()=>{
 let taskId='',id='',view='desk',filter='all';
 const list=()=>state.jobs||[];
 const current=()=>list().find(j=>j.id===id);
 const sum=(j,type)=>j.entries.filter(e=>e.type===type).reduce((a,e)=>a+e.amount,0);
 const effective=j=>j.approvedAmount??j.price;
 const balance=j=>effective(j)-sum(j,'收款');
 const dueFor=j=>j.stage==='洽談中'?0:balance(j);
 const txt=escape;
 const btn=(action,label,ref='',strong=false)=>`<button type="button" class="${strong?'':'secondary'}" data-job="${action}" data-ref="${txt(ref)}">${label}</button>`;
 const row=content=>'<div class="jr">'+content+'</div>';
 const badge=s=>'<small class="tag">'+txt(s)+'</small>';
 const note=s=>'<p class="guide-muted">'+txt(s)+'</p>';
 const input=(name,label,v='',attrs='')=>`<label>${label}<input name="${name}" value="${txt(v)}" maxlength="100" ${attrs}></label>`;
 const amount='type="number" inputmode="numeric" step="1" max="999999999" required';
 const form=(kind,body,submit)=>`<form data-form="job" data-kind="${kind}">${body}<p class="warn" role="alert"></p><div class="jr"><button>${submit}</button>${btn(current()?'open':'desk','取消',id)}</div></form>`;
 const date=()=>new Date(Date.now()+28800000).toISOString().slice(0,16);
 const tasks=js=>js.flatMap(j=>j.tasks.map(t=>({...t,j}))).sort((a,b)=>a.when.localeCompare(b.when));
 function agenda(js){
  const pending=tasks(js).filter(t=>!t.done);
  return pending.map(t=>`<article>${row(badge(t.when<date()?'已逾時':t.when.startsWith(taipeiToday())?'今天':'預定')+'<b>'+txt(t.when.replace('T',' '))+'</b>')}<h3>${txt(t.title)}</h3>${note([t.j.name,t.place,t.who].filter(Boolean).join(' · '))}${row((view==='calendar'?btn('open','查看案件',t.j.id):btn('task','改期或取消',t.id))+btn('done','標記完成',t.id))}</article>`).join('')||note('目前沒有待辦行程。從案件加入時間、地點與負責人。');
 }
 // Contract amounts are row totals for the indicated quantities. null = unspecified.
 const groups=[
  ['禮儀諮詢',['臨終關懷','式',1,null]],
  ['遺體接運',['接體車','輛',1,1500],['接體人員','名',2,1500]],
  ['安靈',['誦經引魂','名',1,2500],['安靈用品','組',1,2000]],
  ['治喪協調',['遺像（15 吋含框）','張',1,1300],['訃聞','張',100,3000],['擇日','式',1,2000],['帶勘塔位','式',1,0],['專屬禮儀師','式',1,0]],
  ['佛事',['頭七法事','名',3,6000],['頭七供品','套',1,3000],['滿七法事','名',3,6000],['滿七供品','套',1,3000],['藥懺功德','式',1,36000],['功德供品','套',1,4000]],
  ['禮堂佈置',['外牌','組',1,2000],['藝術鮮花','尺',24,38400],['椅套','式',1,500],['燈飾','式',1,1000],['布幔、地毯','式',1,1000],['收付、簽名檯','式',1,2000],['典雅淨水台','式',1,1000],['三樣花','組',1,1500],['鮮花花籃','對',1,0]],
  ['入殮封棺',['壽衣','套',1,4000],['綢緞蓮花被','組',1,2000],['庫錢','包',5,500],['高級林肯棺木','具',1,12000],['放板','式',1,0],['棺內習俗用品','套',1,300],['大體 SPA','式',1,25000],['棺內獻花','朵',30,0]],
  ['出殯奠禮',['出殯法師','名',1,3000],['誦經法師','名',1,2000],['經典國樂','名',4,6000],['司儀','名',1,4000],['襄儀','名',3,4500],['移靈人員','組',1,4000],['靈車','輛',1,6000],['奠禮祭品','組',1,3000],['黑袍孝服','套',20,0],['雙連巾','條',20,0],['禮品','組',1,500],['告別式攝影','組',1,15000],['告別式拍照','組',1,15700],['回憶錄製作','組',1,6000],['人形立牌','式',1,8000],['謝禮毛巾','條',80,4000]],
  ['紙紮',['靈屋','組',1,4800]],
  ['撿骨封罐',['骨灰罐','個',1,15000],['罐像','式',1,500],['刻字貼金','式',1,1000],['骨罐背袋','個',1,0]],
  ['晉塔',['專屬禮車','輛',1,2000],['服務人員','名',1,0],['祭拜紙錢','式',1,0]],
  ['後續關懷',['百日、對年、合爐提醒及諮詢','式',1,0]]
 ];
 const catalog=groups.flatMap(([group,...items])=>items.map(([name,unit,base,total])=>({
  group,name,unit,base,rate:total===null?null:total/base
 })));
 const standardExclusions='未列入已標價項目的場館規費、冰存、場租及火化費另計，憑收據實報實銷。';
 const labelPrice=(item,p)=>p===null?'未標價':p===0?(item.name.startsWith('百日')?'免費':'結緣'):money(p);
 const supplemental=[
  ['接運與治喪加項','遺體袋|個','跨區接運|趟','淨身穿衣|次','遺體化妝|次','代辦禮廳及火化預約|式'],
  ['西式追思','十字蓋被|件','西式環保棺|具','十字架花飾|組','追思胸花|朵','追思禮拜場地佈置|式'],
  ['場館及代收費用','冰存|日','禮廳租用|場','冷氣|時','淨身室|次','誦經室|場','火化|具','火爐清潔|次']
 ].flatMap(([group,...items])=>items.map(s=>{const [name,unit]=s.split('|');return {name,unit,group,base:0,rate:null}}));
 const defaults=[...catalog,...supplemental].map((x,i)=>({...x,key:'s'+i}));
 let rows=[];
 const packs=()=>state.quotePacks||[];
 function calculate(v){
  const lines=[],parts=[],amounts={},counts={},items=[];
  let price=0,group='',unknown=false;
  for(const [i,item] of rows.entries()){
   const raw=v('rate'+i),q=v('qty'+i),name=v('title'+i),unit=v('unit'+i);
   if(!/^\d{0,8}$/.test(raw)||!/^\d{0,5}$/.test(q))return {error:'數量或單價請填非負整數。'};
   if(!name||!unit)return {error:'請補上項目名稱及單位。'};
   const rate=raw===''?null:Number(raw);
   const entry={...item,name,unit,rate,spec:v('spec'+i)};
   items.push(entry);
   if(!+q)continue;
   if(group!==item.group){group=item.group;parts.push('【'+group+'】')}
   const subtotal=rate===null?null:+q*rate;
   lines.push({...entry,qty:+q});
   unknown||=rate===null;
   price+=subtotal||0;
   amounts[group]=(amounts[group]||0)+(subtotal||0);
   counts[group]=(counts[group]||0)+1;
   parts.push(name+'　'+q+unit+(rate?' × '+money(rate)+' ＝ ':'　')+labelPrice(entry,subtotal));
   if(entry.spec)parts.push('  ・'+entry.spec);
  }
  if(price>999999999)return {error:'總額超出上限，請核對。'};
  if(unknown)parts.push('未標價項目未計入總額，費用另行確認。');
  const extra=v('extra');
  if(extra)parts.push('【另計及說明】',extra);
  return {lines,items,price,details:parts.join('\n'),extra,amounts,counts,unknown};
 }
 const reader=f=>k=>f.elements.namedItem(k)?.value.trim()||'';
 function syncQuote(f){
  const result=calculate(reader(f));
  f.querySelector('output').textContent=result.error||result.lines.length+' 項 · '+(result.unknown?'已標價 ':'合計 ')+money(result.price);
  for(const el of f.querySelectorAll('[data-sum]')){
   const g=el.dataset.sum;
   el.textContent=result.counts?.[g]?result.counts[g]+' 項 · '+money(result.amounts[g]):'';
  }
  for(const el of f.querySelectorAll('[data-line]')){
   const i=el.dataset.line,item=result.items?.[i],q=+f.elements['qty'+i].value;
   if(item){
    el.querySelector('b').textContent=item.name;
    el.querySelector('span').textContent=item.unit;
    el.querySelector('small').textContent=labelPrice(item,item.rate)+'／'+item.unit+(q&&item.rate?' · 小計 '+money(q*item.rate):'');
   }
   el.classList.toggle('chosen',q>0);
  }
 }
 panel.addEventListener('input',e=>{
  if(e.target.form?.dataset.kind==='lines')syncQuote(e.target.form);
 });
 function lineHTML(item,i,qty=''){
  const {name,unit,rate,spec}=item;
  return `<div data-line="${i}" class="billitem ${qty?'chosen':''}"><div><b>${txt(name)}</b><br><small>${labelPrice(item,rate)}／${txt(unit)}${qty&&rate?' · 小計 '+money(qty*rate):''}</small><br>${btn('tune','編輯',i)}</div>
   <input aria-label="${txt(name)}數量" type="text" inputmode="numeric" maxlength="5" placeholder="0" name="qty${i}" value="${qty}" autocomplete="off"><span>${txt(unit)}</span>
   <div style="grid-column:1/-1" data-fields hidden>${input('title'+i,'項目名稱',name)}${input('unit'+i,'計價單位',unit)}
   <label>單價（元）<input type="text" inputmode="numeric" maxlength="8" placeholder="未標價" name="rate${i}" value="${rate??''}"></label>
   ${input('spec'+i,'規格或服務內容（對外）',spec)}
   ${btn('skip','從本單移除',i)}</div></div>`;
 }
 function blocks(prior){
  const map=new Map();
  rows.forEach((item,i)=>{
   const qty=prior?.lines.find(l=>l.key?l.key===item.key:l.name===item.name)?.qty||'';
   if(!map.has(item.group))map.set(item.group,[]);
   map.get(item.group).push(lineHTML(item,i,qty));
  });
  if(!map.has('自訂服務'))map.set('自訂服務',[]);
  return [...map].map(([g,lines])=>`<details ${g==='遺體接運'||prior?.counts[g]?'open':''}><summary>${txt(g)} <small data-sum="${txt(g)}">${prior?.counts[g]?prior.counts[g]+' 項 · '+money(prior.amounts[g]):''}</small></summary>${lines.join('')}</details>`).join('');
 }
 function packMenu(){
  return packs().map(p=>'<article><b>'+txt(p.name)+'</b>'+note(p.bill.lines.length+' 項 · '+(p.bill.unknown?'已標價 ':'')+money(p.bill.price))+row(btn('apply','套用',p.id)+btn('delPack','刪除',p.id))+'</article>').join('')||note('選好項目、填入數量，再輸入套餐名稱儲存。');
 }
 function sheet(j){
  const prior=j?.bill,values=prior?.rates||state.jobRates||{};
  rows=prior?.items||(!prior&&state.quoteItems)||defaults.map(x=>({...x,rate:Object.hasOwn(values,x.name)?values[x.name]:x.rate}));
  return '<h3>條列報價'+(j?' · '+txt(j.name):'')+'</h3>'+
   note('只填需要的數量。按「編輯」改規格、單位與單價。範例價格請依自家收費確認。')+
   '<details><summary>契約項目與報價提醒</summary><p>中式範例含接運、安靈、佛事、佈置、入殮、奠禮、晉塔與後續關懷等 58 項。另備西式追思、接運加項和場館費用共 17 項，請自行定價。替代品項請擇一，套餐已含的服務請勿重複計價。</p><p>建議註明接運區域、趟數、人數、花材尺寸、付款期限、變更與退款方式。代收費用若已填單價會計入總額。報價單僅供確認明細，簽約請另備契約。</p><p><a href="https://www.ey.gov.tw/File/773B709515DF9AB8?A=C">行政院契約規範</a> · <a href="https://www.lungfu.com.tw/deed07.php">龍福西式契約</a> · <a href="https://www.goldkirin.com.tw/knowledge/detail/funeral-service-quote-guide">金麟報價說明</a></p></details>'+
   (j&&!prior?note('儲存後會取代原報價與明細，保留已收款及成本。'):'')+
   `<form data-form="job" data-kind="lines" class="bill">
   <details><summary>我的套餐 · ${packs().length} 組</summary><div style="padding:0 12px 12px"><div id="packs">${packMenu()}</div>
   ${input('pack','套餐名稱','','placeholder="例如 溫馨家祭"')}${row(btn('packSave','儲存套餐')+btn('packUpdate','更新已套用套餐'))}
   <p id="packMsg" role="status"></p>套餐保存項目、規格、單價、數量與另計說明。案件留言及聯絡資料不會帶入。</div></details>
   <div class="jr">${btn('preset','帶入原單數量')}${btn('clearQty','清空數量')}${btn('prices','批次編輯')}</div>
   <div class="pricePrefs" hidden>0 表示結緣，空白為未標價。未選項目不列入報價。</div>
   <div class="billtotal"><output aria-live="polite">${prior?.lines.length||0} 項 · ${prior?.unknown?'已標價':'合計'} ${money(prior?.price||0)}</output><button>儲存預覽</button></div>
   <p class="warn" role="alert"></p><div id="lineRows">${blocks(prior)}</div>
   ${row(btn('addLine','＋ 自訂項目')+btn('saveItems','儲存為預設價目表'))}
   ${input('heading','報價名稱',j?.service||'中式禮儀服務')}
   ${input('issuer','業者名稱與公開聯絡方式',j?.issuer)}${input('pay','付款條件與有效期限',j?.pay)}
   <label>另計及說明<textarea name="extra" rows="3" maxlength="1200">${txt(prior?.extra??standardExclusions)}</textarea></label>
   ${messageBox(j)}
   <div class="jr"><button>儲存並預覽報價</button>${btn(j?'open':'desk','取消',j?.id)}</div></form>`;
 }
 function messageBox(j){return '<label>給家屬的留言（隨報價輸出）<textarea name="comment" maxlength="1000" rows="3">'+txt(j?.comment)+'</textarea></label>'}
 function lineAction(a,r){
  const f=panel.querySelector('.bill'),v=reader(f),area=f.querySelector('#lineRows');
  const status=s=>{const el=f.querySelector(a.startsWith('pack')||a==='delPack'||a==='apply'?'#packMsg':'.warn');el.textContent=s;el.scrollIntoView({block:'center'})};
  if(a==='tune'||a==='skip'){
   const el=area.querySelector('[data-line="'+r+'"] [data-fields]');
   if(a==='skip'){f.elements['qty'+r].value='';syncQuote(f);el.hidden=true}
   else el.hidden=!el.hidden;
   return;
  }
  if(a==='addLine'){
   const item={name:'新增服務',unit:'式',base:0,group:'自訂服務',rate:null,key:uniqueId()};
   const d=Array.from(area.children).find(x=>x.querySelector('summary')?.textContent.includes('自訂服務'))||area.lastElementChild;d.open=true;
   d.insertAdjacentHTML('beforeend',lineHTML(item,rows.length));rows=[...rows,item];
   d.lastElementChild.querySelector('[data-fields]').hidden=false;
   const field=f.elements['title'+(rows.length-1)];field.focus();field.select();return;
  }
  if(a==='prices'){
   const prefs=f.querySelector('.pricePrefs');
   prefs.hidden=!prefs.hidden;
   f.querySelectorAll('[data-fields]').forEach(el=>el.hidden=prefs.hidden);
   f.querySelector('[data-job="prices"]').textContent=prefs.hidden?'批次編輯':'收起編輯';
   return;
  }
  if(a==='apply'||a==='delPack'){
   const p=packs().find(x=>x.id===r);if(!p)return;
   if(a==='delPack'){
    if(!confirm('刪除此套餐？既有案件不受影響。'))return;
    state.quotePacks=packs().filter(x=>x.id!==r);save();f.querySelector('#packs').innerHTML=packMenu();return status(memory?'僅暫存於畫面':'已刪除');
   }
   if(!confirm('套用套餐將替換目前項目、數量、報價名稱及另計說明，保留本案留言。'))return;
   rows=p.bill.items;area.innerHTML=blocks(p.bill);f.dataset.packId=r;
   f.elements.pack.value=f.elements.heading.value=p.name;f.elements.extra.value=p.bill.extra;
   f.querySelector('.pricePrefs').hidden=true;f.querySelector('[data-job="prices"]').textContent='批次編輯';
   syncQuote(f);return status('已套用，可調整後儲存報價。');
  }
  if(a==='saveItems'||a.startsWith('pack')){
   const bill=calculate(v);if(bill.error)return status(bill.error);
   if(a==='saveItems'){
    if(!confirm('將全部項目及單價設為新報價預設值？舊報價與套餐不變。'))return;
    state.quoteItems=bill.items;save();return status(memory?'僅暫存於畫面':'已儲存預設價目表');
   }
   const name=v('pack'),old=a==='packUpdate'?packs().find(p=>p.id===f.dataset.packId):null;
   if(!name||!bill.lines.length)return status('請填套餐名稱，至少選一項服務。');
   if(a==='packUpdate'&&!old)return status('請先套用要修改的套餐。');
   if(packs().some(p=>p.name===name&&p!==old))return status('名稱已使用，請另取名稱或更新已套用套餐。');
   if(old&&!confirm('確定更新「'+old.name+'」？'))return;
   // Keep unselected case-specific descriptions out of reusable packages.
   const selected=new Set(bill.lines.map(l=>l.key));
   const base=state.quoteItems||defaults;
   bill.items=bill.items.flatMap(item=>selected.has(item.key)?[item]:base.filter(b=>b.key===item.key));
   const p={id:old?.id||uniqueId(),name,bill};state.quotePacks=[p,...packs().filter(x=>x!==old)];
   f.dataset.packId=p.id;save();f.querySelector('#packs').innerHTML=packMenu();return status(memory?'僅暫存於畫面':'已儲存套餐 · '+name);
  }
  if(rows.some((_,i)=>+f.elements['qty'+i].value)&&!confirm('將替換目前所有數量，確定繼續？'))return;
  rows.forEach((item,i)=>f.elements['qty'+i].value=a==='preset'&&item.base?item.base:'');
  syncQuote(f);
 }
 // Render the same public fields for both formats. Each page is independently shareable.
 function quoteData(j){
  const v=snapshot(j),lines=j.bill?.lines;
  return {code:v.code,version:j.versions.length,day:v.when.slice(0,10),title:j.service,issuer:j.issuer,area:j.area,
   items:lines?.length?lines.map(l=>({group:l.group,name:l.name,spec:l.spec,q:l.qty+l.unit,rate:l.rate===null?'待確認':money(l.rate),amount:labelPrice(l,l.rate===null?null:l.rate*l.qty)})):
   [{group:'服務內容',name:j.service,spec:j.details,q:'整案',rate:'—',amount:money(j.price)}],
   total:money(j.price),caption:j.bill?.unknown?'已標價合計':'報價總額',
   notes:[['另計與說明',j.bill?.extra],['待確認項目',j.bill?.unknown?'未標價的項目未計入合計，請另行確認。':''],['付款條件與期限',j.pay],['給家屬的留言',j.comment],['報價核對','現有可查詢到的價格提供給您參考，實際費用與服務內容請與業者溝通確認。\n請回覆「確認 '+v.code+'」或「修改 '+v.code+' ＋意見」。簽約另辦。']].filter(x=>x[1])}
 }
 function quotePreview(j){
  const d=quoteData(j);
  return '<section class="folio"><div class="mast"><div>禮儀服務報價單　 ·　 第 '+d.version+' 版</div><strong>'+txt(d.title)+'</strong>'+txt([d.issuer,d.area].filter(Boolean).join(' ｜ '))+'</div>'+
    '<div class="serial">'+txt(d.day)+'<span>核對碼　'+txt(d.code)+'</span></div>'+
    d.items.map((i,k)=> (d.items[k-1]?.group===i.group?'':'<div class="group">'+txt(i.group)+'</div>')+
    '<div class="line"><div><b>'+txt(i.name)+'</b><div>'+txt(i.q+(i.rate==='—'?'':' × '+i.rate))+'</div></div><b>'+txt(i.amount)+'</b></div>'+
    (i.spec?'<div class="spec">'+txt(i.spec)+'</div>':'')).join('')+
    '<div class="sum">'+d.caption+'<strong>'+d.total+'</strong></div>'+
    d.notes.map(([k,v])=>'<div class="memo"><b>'+txt(k)+'</b><div>'+txt(v)+'</div></div>').join('')+'</section>'
 }
 function drawQuote(j,c,finish){
  const d=quoteData(j),pine='#204f45',gold='#b98f50',ink='#203d35',muted='#526860',cream='#faf5ea';
  let y=0,page=0;
  const rect=(x,t,w,h,color)=>{c.fillStyle=color;c.fillRect(x,t,w,h)};
  const font=(n,b)=>{c.font=(b?'bold ':'')+n+'px "PingFang TC","Noto Sans CJK TC",sans-serif'};
  function put(s,x,t,n,color=ink,b=false,align='left',max=1080){
   font(n,b);c.textAlign=align;c.fillStyle=color;c.fillText(String(s),x,t,max)
  }
  function wrap(s,w,n,b=false){
   font(n,b);const out=[];
   for(const para of String(s||'').split('\n')){
    let line='';
    for(const ch of para){if(c.measureText(line+ch).width>w){out.push(line);line=''}line+=ch}
    out.push(line)
   }
   return out
  }
  function begin(){
   page++;rect(0,0,1240,1754,'#fffefa');rect(0,0,1240,196,pine);rect(0,196,1240,5,gold);
   c.save();c.translate(124,125);c.strokeStyle='#efdaaa';c.lineWidth=3;
   for(const angle of [-1.05,-.53,0,.53,1.05]){
    c.save();c.rotate(angle);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-23,-24,-15,-50,0,-66);c.bezierCurveTo(15,-50,23,-24,0,0);c.stroke();c.restore()
   }c.restore();
   put('禮儀服務報價單',221,105,51,'#fffaf0',true);put('S E R V I C E    Q U O T A T I O N',224,150,21,'#ebd9b3');
   put(d.day.replaceAll('-',' / '),1164,87,28,'#fffaf0',false,'right');put('第 '+d.version+' 版    ·    '+d.code,1164,140,26,'#ebd9b3',false,'right');
   rect(76,1634,1088,2,'#d7dfd8');put('報價核對碼    '+d.code,76,1693,23,muted);put('新臺幣     /     第 '+page+' 頁',1164,1693,23,muted,false,'right');y=246
  }
  function space(n){if(y+n>1598){finish();begin();return true}return false}
  function block(s,n,b,color){
   for(const line of wrap(s,1080,n,b)){space(n+15);put(line,76,y+n,n,color,b);y+=n+15}
  }
  function header(group){
   rect(76,y,1088,62,'#e8f0eb');rect(76,y,6,62,gold);
   put(group,101,y+41,27,pine,true,'left',410);
   for(const [s,x] of [['數量',684],['單價',901],['小計',1142]])put(s,x,y+41,25,pine,true,'right');
   y+=62
  }
  const airy=d.items.length<=3&&d.notes.length<=2&&JSON.stringify(d).length<1050;
  begin();if(airy)y+=44;block(d.title,airy?48:40,true,pine);
  if(d.issuer||d.area)block([d.issuer,d.area].filter(Boolean).join('　｜　'),28,false,muted);
  y+=airy?66:31;
  let group;
  for(const i of d.items){
   const names=wrap(i.name,437,30,true),desc=i.spec?wrap(i.spec,1020,26):[];
   const changed=i.group!==group;group=i.group;
   const height=(airy?76:32)+names.length*43+desc.length*38;
   const fresh=space((changed?80:0)+Math.min(1150,height));
   if(fresh||changed){if(!fresh)y+=12;header(group)}
   y+=airy?34:12;
   put(i.q,684,y+33,27,ink,false,'right',135);put(i.rate,901,y+33,28,muted,false,'right',207);put(i.amount,1142,y+33,30,pine,true,'right',230);
   for(const line of names){if(space(43))header(group);put(line,101,y+33,30,ink,true);y+=43}
   for(const line of desc){if(space(38))header(group+'（續）');put(line,101,y+28,26,muted);y+=38}
   y+=airy?38:16;rect(76,y,1088,2,'#e0e6df');y+=4
  }
  if(airy)y+=38;space(132);y+=18;rect(76,y,1088,103,cream);put(d.caption,103,y+64,32,pine,true);put(d.total,1141,y+68,45,pine,true,'right');y+=132;
  if(airy)y+=42;
  for(const [k,v] of d.notes){
   const lines=wrap(v,1080,27);space(70+Math.min(lines.length,5)*39);
   put(k,76,y+32,28,'#886332',true);y+=46;
   for(const line of lines){space(39);put(line,76,y+29,27,muted);y+=39}y+=24
  }
  finish()
 }
 function exportQuote(j,format,notice=false){
  const canvas=document.createElement('canvas');
  canvas.width=1240;canvas.height=1754;
  const c=canvas.getContext('2d'),pages=[];
  let y;
  function write(s,x,h,size,bold=false,color='#253f37',align='left'){
   c.font=(bold?'600 ':'')+size+'px sans-serif';c.fillStyle=color;c.textAlign=align;c.fillText(s,x,h);
  }
  function begin(){
   c.fillStyle='white';c.fillRect(0,0,1240,1754);
   c.fillStyle='#26584b';c.fillRect(0,0,1240,164);
   write(notice?'謹　告':'服務報價單',76,104,52,true,'#fff9ed');
   write(taipeiToday(),1164,101,29,false,'#fff9ed','right');y=236;
  }
  function end(){
   if(notice){
   c.fillStyle='#d6e2d9';c.fillRect(76,1636,1088,2);
   write(notice?'敬致親友':'報價明細  /  新臺幣',76,1695,24);
   write('第 '+(pages.length+1)+' 頁',1164,1695,24,false,'#26584b','right');
   }
   const url=canvas.toDataURL('image/jpeg',0.93);
   if(!url.startsWith('data:image/jpeg;base64,'))throw Error('image');
   pages.push(url.split(',')[1]);
  }
  if(notice){
  begin();
  for(const line of words(j).split('\n').slice(1)){
   if(notice){c.fillStyle='#28564b';y+=58}
   const heading=line.startsWith('【'),total=/^(報價總額|已標價合計)/.test(line);
   const size=notice?40:total?38:heading?32:29;
   const height=total?83:heading?72:53;
   if(heading||total)y+=18;
   c.font=(total||heading?'600 ':'')+size+'px sans-serif';
   let s='',width=0;
   const wrap=[];
   for(const ch of line){
    const n=c.measureText(ch).width;
    if(width+n>1050){wrap.push(s);width=0;s=''}
    s+=ch;width+=n;
   }
   wrap.push(s);
   if(y+height*wrap.length+(heading?47:0)>1640&&y>236){end();begin()}
   for(const chunk of wrap){
    if(y>1598){end();begin()}
    if(heading||total){c.fillStyle=total?'#faf1dc':'#e8f1ea';c.fillRect(76,y-size-7,1088,size+21)}
    if(notice)write(chunk,620,y,size,false,"#28564b","center");else write(chunk,94,y,size,total||heading);y+=height;
   }
  }
  end();
  }else drawQuote(j,c,end);
  const bridge=window.webkit?.messageHandlers?.exportQuote;
  if(!bridge)return downloadPages(pages,format);
  bridge.postMessage({format,pages});
 }
 function storeLines(j,v,fail){
  const bill=calculate(v);
  if(bill.error)return fail(bill.error);
  if(!bill.lines.length)return fail('請至少填寫一項數量。');
  if(j&&bill.price<sum(j,'收款'))return fail('報價低於已收款，請核對數量。');
  if(j&&!j.bill&&!confirm('確定替換原報價及服務明細？'))return;
  if(!j){
   id=uniqueId();
   j={id,name:'報價 '+taipeiToday().slice(5)+' · '+id.slice(-5),service:'中式禮儀服務',area:'',type:'家屬',stage:'洽談中',phone:'',memo:'',entries:[],tasks:[]};
   state.jobs=[j,...list()];
  }
  if(j.service&&j.price!=null){
   snapshot(j);
   if(j.stage!=='洽談中'&&bill.price!==j.price)j.approvedAmount??=j.price;
  }
  Object.assign(j,{service:v('heading')||j.service,issuer:v('issuer'),pay:v('pay'),comment:v('comment')});
  Object.assign(j,{bill,price:bill.price,details:bill.details});
  snapshot(j);save();go('quote',id,memory?'無法寫入本機，請保留報價。':'已存至案件清單');
 }
 function overview(){
  const jobs=list(),open=jobs.filter(j=>!j.closed),due=jobs.filter(j=>dueFor(j)>0);
  const today=tasks(jobs).filter(t=>!t.done&&t.when.slice(0,10)<=taipeiToday());
  const total=due.reduce((a,j)=>a+balance(j),0);
  const visible=jobs.filter(j=>filter==='all'||(filter==='due'?dueFor(j)>0:filter==='closed'?j.closed:!j.closed));
  return `<div class="jhero"><div>${taipeiToday().replaceAll('-',' / ')}　工作概覽</div><strong>${money(total)}</strong>未收款合計 · ${due.length} 件（不含洽談）<hr>${row(btn('openOnly','進行中 '+open.length)+btn('calendar','今日及逾期 '+today.length))}</div>
  ${row(btn('quick','＋ 條列報價','',true)+btn('new','新增案件')+btn('audit','拍照核對報價'))}
  <h3>案件清單</h3><div class="jr filters">${[['all','全部'],['open','進行中'],['due','未收款'],['closed','已結案']].map(([k,v])=>btn('filter',v,k,k===filter)).join('')}</div>
  ${visible.map(j=>`<article>${row(badge(j.closed?'已結案':j.stage)+badge(j.type))}<h3>${txt(j.name)}</h3>${note([j.service,j.area].filter(Boolean).join(' · '))}${row('<b>'+(j.stage==='洽談中'?'報價 '+money(j.price):balance(j)?'未收 '+money(balance(j)):j.price?'已收清':'尚未計價')+'</b>'+btn('open','查看案件 ›',j.id))}</article>`).join('')||note(jobs.length?'沒有符合條件的案件。':'先新增一件案件，再安排接運、告別式或其他工作。')}
  ${btn('start',state.businessStart?'改回民眾首頁啟動':'將工作台設為啟動首頁')}${note('僅存於本機，沒有雲端備份。請用案件代號，避免輸入身分證字號或病歷。刪除 App 可能遺失紀錄。')}`;
 }
 function editor(j={},offer){
  const q=offer||{};
  const choices=(name,label,arr,v)=>'<label>'+label+'<select name="'+name+'">'+arr.map(k=>option(k,v)).join('')+'</select></label>';
  return '<h3>'+(j.id?'編輯案件':'新增案件')+'</h3>'+
   (!j.id&&state.offers.length?'<details><summary>套用已存報價（另開空白表單）</summary>'+state.offers.map((o,i)=>btn('use',txt(o.title)+' · '+money(+o.price),i)).join('')+'</details>':'')+
   form('edit',input('name','案件代號或簡稱',j.name,'required placeholder="例如 嘉義 A01"')+
    choices('type','服務對象',['家屬','毛孩','同業'],j.type||q.channel)+choices('stage','進度',['洽談中','已承接','籌備中','服務完成'],j.stage)+
    input('area','服務地區',j.area||q.county,j.bill?'':'required')+input('phone','聯絡電話（僅內部使用）',j.phone,'type="tel"')+
    input('service','報價項目',j.service||q.title,'required')+(j.bill?note('條列報價 '+money(j.price)+'，請從案件的「編輯條列報價」修改。'):input('price','本案報價總額（元）',j.price??q.price??'',amount+' min="0"')+
    (offer?note('帶入的是範本起價，請確認數量、加價及實際總額。'):'')+
    '<label>服務明細與另計項目（對外分享）<textarea required name="details" rows="4" maxlength="3000">'+txt(j.details??(offer?[q.name,q.contact,q.method,'包含 '+q.includes,'另計 '+q.excludes,...offerTerms(q)].join('\n'):''))+'</textarea></label>')+
    messageBox(j)+input('memo','內部備註（不分享）',j.memo),'儲存案件');
 }
 function quote(j){
  return ['服務報價單',j.issuer,[j.area,j.service].filter(Boolean).join(' · '),(j.bill?.unknown?'已標價合計 ':'報價總額 ')+money(j.price),j.details,j.pay&&'【付款與期限】',j.pay,j.comment&&'【給家屬的留言】',j.comment,'現有可查詢到的價格提供給您參考，實際費用與服務內容請與業者溝通確認。'].filter(Boolean).join('\n');
 }
 function snapshot(j){
  const body=quote(j),history=j.versions??=[];
  if(history.at(-1)?.body!==body)history.push({body,price:j.price,when:date(),code:uniqueId().replace('-','').slice(-8).toUpperCase()});
  return history.at(-1)
 }
 function outgoing(j){
  const v=snapshot(j);
  return v.body.replace('\n','\n第 '+j.versions.length+' 版 · '+v.code+'\n')+'\n\n請核對明細與另計項目，回覆「確認 '+v.code+'」或「修改 '+v.code+' ＋意見」。此為報價核對，簽約另辦。'
 }
 function sendText(text){
  const bridge=window.webkit?.messageHandlers?.sharePlan;
  if(bridge)return bridge.postMessage(text);
  const fallback=()=>{const el=panel.querySelector('#msg');el.textContent='請複製以下內容，貼到 LINE 對話。';const box=document.createElement('textarea');box.rows=6;box.readOnly=true;box.value=text;el.append(box);box.focus();box.select();box.scrollIntoView({block:'center'})};
  if(navigator.share)return navigator.share({text}).catch(e=>{if(e.name!=='AbortError')fallback()});
  fallback()
 }
 function historyPage(j){
  const v=snapshot(j);
  return row(btn('open','‹ 返回案件',id)+btn('quote','預覽最新報價'))+'<h3>報價與回覆</h3>'+note('分享後，家屬可直接在 LINE 回覆。請核對對話對象後手動登錄，僅供備忘，未驗證身分。')+
  form('reply',input('code','目前版本代碼 '+v.code+' · 請填家屬回覆的代碼','','required')+'<label>回覆內容<select name="answer"><option>要求修改</option><option>確認報價</option></select></label>'+input('reply','留言摘要'),'記錄回覆')+
  j.versions.map((x,i,h)=>'<article><b>第 '+(i+1)+' 版 · '+money(x.price)+'</b> '+badge(i===h.length-1?'目前':'舊版')+note(x.when.replace('T',' ')+' · '+x.code+(i?' · 差額 '+money(x.price-h[i-1].price):''))+(x.replies||[]).map(y=>note(y.when.replace('T',' ')+' '+y.answer+' '+y.msg)).join('')+'<details><summary>完整明細</summary><div style="white-space:pre-wrap">'+txt(x.body)+'</div></details></article>').reverse().join('')
 }
 function plusView(j){
  if(view==='audit')return auditUI();
  if(!j)return '';
  if(view==='history')return historyPage(j);
  if(view==='addon')return '<h3>追加報價</h3>'+note('現有金額 '+money(j.price)+'。另存新版後請再交家屬核對。已承接案件會保留原應收，登錄新版確認後再更新。')+form('addon',input('title','追加項目','','required')+input('qty','數量',1,amount+' min="1"')+input('unit','單位','式','required')+input('rate','單價（元）','',amount+' min="1"')+input('reason','追加原因（家屬可見）','','required'),'產生新版報價');
  if(view==='notice'){
   const n=j.notice||{};
   return '<h3>電子訃聞與行程</h3>'+note('公開內容請先取得家屬同意。內部工作安排不會列入訃聞。')+
   form('notice',input('person','追思稱謂',n.person,'required placeholder="例如 林府先慈"')+input('when','告別式時間（台灣）',n.when,'type="datetime-local" required')+input('place','會場與地址',n.place,'required')+input('words','家屬心意',n.words||'感謝您的陪伴與關懷。')+input('by','敬告人',n.by||'全體家屬','required')+note('將同步建立前一天確認、提前一小時接待、告別式三筆行程。修改時僅更新尚未手動編輯的未完成行程。'),'產生預覽與行程')
  }
  if(view==='card'&&j.notice)return '<article style="text-align:center;padding:32px 12px;background:linear-gradient(#edf3ec,#fffaf0);border:double 5px #c2b698;white-space:pre-wrap;line-height:2.2;overflow-wrap:anywhere"><h2>謹　告</h2>'+txt(words(j).split('\n').slice(1).join('\n'))+'</article>'+row(btn('notice','編輯')+btn('sendNotice','分享訃聞文字','',true)+btn('noticePic','輸出圖片')+btn('open','返回案件',id))
 }
 function words(j){const n=j.notice;return ['謹告','深切追念 '+n.person,'謹訂於 '+n.when.replace('T',' ')+'（台灣時間）','於 '+n.place,'舉行告別式',n.words,n.by+' 敬告'].join('\n')}
 function plusSubmit(j,kind,v,fail){
  if(kind==='reply'){
   const x=snapshot(j);
   if(v('code').toUpperCase()!==x.code)return fail('代碼與最新版不符，請重新核對。');
   if(v('answer')==='確認報價')delete j.approvedAmount;
   (x.replies??=[]).push({when:date(),answer:v('answer'),msg:v('reply')});save();return go('history',id,memory?'無法寫入本機':'已登錄回覆')
  }
  if(kind==='addon'){
   const qty=+v('qty'),rate=+v('rate');
   if(!v('title')||!v('unit')||!v('reason')||!/^\d{1,5}$/.test(v('qty'))||!/^\d{1,8}$/.test(v('rate'))||qty*rate<=0||j.price+qty*rate>999999999)return fail('請填齊資料，確認數量、單價及總額。');
   snapshot(j);
   if(j.stage!=='洽談中')j.approvedAmount??=j.price;
   const item={key:uniqueId(),group:'追加服務',name:v('title'),unit:v('unit'),spec:v('reason'),rate};
   j.price+=qty*rate;j.details+='\n【追加服務】\n'+item.name+'　'+qty+item.unit+' × '+money(rate)+' ＝ '+money(qty*rate)+'\n  ・'+item.spec;
   if(j.bill){j.bill.items=[...j.bill.items,item];j.bill.lines.push({...item,qty});j.bill.price=j.price;j.bill.details=j.details}
   snapshot(j);save();return go('quote',id,memory?'未能儲存':'已保留舊版，請重新確認報價')
  }
  if(kind==='notice'){
   const n=Object.fromEntries(['person','when','place','words','by'].map(k=>[k,v(k)]));
   const t=Date.parse(n.when+'Z');
   if(!n.person||!n.by||!n.place||!Number.isFinite(t))return fail('請補齊稱謂、時間、會場與敬告人。');
   j.notice=n;
   ['確認會場與流程','家屬接待','告別式'].forEach((title,i)=>{
    const old=j.tasks.find(x=>x.auto===i);
    if(old?.done||old?.manual)return;
    const task={auto:i,title,when:new Date(t-[24,1,0][i]*3600000).toISOString().slice(0,16),place:n.place,who:'',done:false};
    if(old)Object.assign(old,task);else j.tasks.push({...task,id:uniqueId()})
   });save();return go('card',id,memory?'未能儲存':'已更新訃聞及工作行程')
  }
 }
 function downloadPages(pages,format){
  const data=pages.map(p=>Uint8Array.from(atob(p),c=>c.charCodeAt(0)));
  const el=panel.querySelector('#msg');el.textContent='';
  function link(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.textContent='下載 '+name;a.style='display:block;padding:10px';el.append(a);setTimeout(()=>URL.revokeObjectURL(a.href),300000);if(format==='pdf'||pages.length===1)a.click()}
  if(format==='jpg')data.forEach((p,i)=>link(new Blob([p],{type:'image/jpeg'}),(view==='card'?'訃聞':'報價')+(i+1)+'.jpg'));
  else{
   let size=0;const parts=[],offset=[0];
   function put(s){parts.push(s);size+=s.length}
   function obj(s){offset.push(size);put((offset.length-1)+' 0 obj\n'+s+'\nendobj\n')}
   put('%PDF-1.4\n');obj('<< /Type /Catalog /Pages 2 0 R >>');obj('<< /Type /Pages /Count '+data.length+' /Kids ['+data.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>');
   data.forEach((p,i)=>{
    obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /I '+(5+i*3)+' 0 R >> >> /Contents '+(4+i*3)+' 0 R >>');
    const body='q 595 0 0 842 0 0 cm /I Do Q';obj('<< /Length '+body.length+' >>\nstream\n'+body+'\nendstream');
    offset.push(size);put((5+i*3)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+p.length+' >>\nstream\n');put(p);put('\nendstream\nendobj\n')
   });
   const start=size;put('xref\n0 '+offset.length+'\n0000000000 65535 f \n'+offset.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offset.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF');
   link(new Blob(parts,{type:'application/pdf'}),'服務報價.pdf')
  }
  el.scrollIntoView({block:'center'})
 }
 function auditUI(){
  return '<h3>核對手上的報價</h3>'+note('選取一張照片，或直接貼上明細。iOS App 使用裝置端文字辨識，照片不會上傳或存入案件。')+
   '<label>拍照或選擇照片<input type="file" id="photoQuote" accept="image/*"></label><p id="scanState" role="status">選圖後自動快速辨識，小字模糊時可改用精細模式。</p>'+row(btn('reScan','快速重試')+btn('detailScan','精細辨識')+btn('stopScan','停止'))+'<img id="photoView" style="max-width:100%;max-height:32vh;object-fit:contain" alt="" hidden><label>請先校對文字<textarea rows="8" id="scanLines" placeholder="接體人員 2名 × 750 ＝ 1,500\n靈車 6,000\n合計 7,500"></textarea></label>'+note('每行一項，金額放最後。支援數量 × 單價 ＝ 小計。僅核對算式、同名項目及另計提示，無法判斷行情、合約效力或自動辨識套餐折扣。')+row(btn('checkMath','核對費用','',true)+btn('desk','工作台')+'<button data-page="home" class="secondary">民眾首頁</button>')+'<div id="findings" aria-live="polite"></div>'
 }
 function checkMath(){
  const lines=panel.querySelector('#scanLines').value.normalize('NFKC').replace(/[,，]|NT\s*\$|\$|元/gi,'').split('\n');
  let total=0,count=0,declared=null;const flags=[],seen=new Set();
  for(let line of lines){
   line=line.trim();if(!line)continue;
   if(/\d\s*[-~～至–—]\s*\d/.test(line)){flags.push('價格區間，未計入小計 · '+line);continue}
   if(/另計|實報|未標價|待定|加價|另收|優惠|折扣|不含|另付|^-/.test(line)){flags.push('另外核對 · '+line);continue}
   if(/^(?:報價總額|合計|總計|總額|總價|應付金額)\s*:?\s*\d+$/.test(line)){if(declared!==null)flags.push('有多筆總額，僅比對最後一筆');declared=+line.match(/\d+$/)[0];continue}
   if(/結緣|免費/.test(line)){flags.push('確認是否免收費 · '+line);continue}
   const m=line.match(/^(.+?)\s+(\d+)\s*[^\d×xX=]*[×xX*]\s*(\d+)\s*=\s*(\d+)$/);
   const single=line.match(/^([^\d×=]+?)(?:\s+|:)\s*(\d+)$/);
   if(!m&&!single){flags.push('請人工核對 · '+line);continue}
   const key=(m||single)[1].replace(/\s/g,'');
   if(seen.has(key))flags.push('同名項目，確認有無重複 · '+key);
   seen.add(key);
   if(m&&+m[2]*+m[3]!==+m[4])flags.push(key+' 算式不符，應為 '+money(+m[2]*+m[3]));
   total+=+(m?m[4]:single[2]);count++
  }
  if(declared!==null&&total!==declared)flags.push('與單據總額相差 '+money(Math.abs(total-declared))+'，請確認未計項目或折扣。');
  panel.querySelector('#findings').innerHTML='<article><b>已讀 '+count+' 筆小計 · '+money(total)+'</b>'+note(declared===null?'未讀到總額':('單據總額 '+money(declared)))+flags.map(note).join('')+note('請逐行與原單確認。')+'</article>'
 }
 let scan=null;
 function stopScan(message){
  if(!scan)return;
  const {key,timer,status}=scan;scan=null;clearTimeout(timer);
  status.textContent=message;
  window.webkit?.messageHandlers?.readQuote?.postMessage({cancel:key});
 }
 function startScan(f,fine){
  if(!f)return;
  const status=panel.querySelector('#scanState'),box=panel.querySelector('#scanLines'),preview=panel.querySelector('#photoView');
  if(box.value.trim()&&!confirm('重新辨識將取代已校對的文字，是否繼續？'))return;
  stopScan('已停止');
  preview.hidden=true;box.value='';
  const key=uniqueId(),old=box.value;
  const timer=setTimeout(()=>{if(scan?.key===key)stopScan('辨識逾時，請裁切到明細區再試，或直接貼上文字。')},fine?30000:15000);
  scan={key,timer,status};status.textContent='正在處理照片…';panel.querySelector('#findings').textContent='';
  const live=()=>scan?.key===key&&status.isConnected;
  window.quoteScan=(k,lines)=>{
   if(k!==key||!live())return;
   clearTimeout(timer);scan=null;
   if(!lines.length){status.textContent='沒有辨識到文字，請試精細辨識或裁切照片。';return}
   if(box.value!==old){status.textContent='已保留你輸入的文字。';return}
   box.value=lines.join('\n');status.textContent='已讀取 '+lines.length+' 行，請核對文字及數字。';
  };
  const image=new Image(),url=URL.createObjectURL(f);
  image.onerror=()=>{URL.revokeObjectURL(url);if(live())stopScan('圖片讀取失敗，請改用 JPG。')};
  image.onload=async()=>{
   URL.revokeObjectURL(url);if(!live())return;
   try{
    const c=document.createElement('canvas'),scale=Math.min(1,(fine?2200:1440)/Math.max(image.width,image.height));
    c.width=Math.max(1,Math.round(image.width*scale));c.height=Math.max(1,Math.round(image.height*scale));
    c.getContext('2d').drawImage(image,0,0,c.width,c.height);
    const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',fine?.94:.85));
    if(!live())return;
    const reader=new FileReader();
    reader.onerror=()=>{if(live())stopScan('無法解碼，請更換圖片。')};
    reader.onload=async()=>{
     if(!live())return;
     preview.src=reader.result;preview.hidden=false;
     status.textContent=fine?'精細辨識中…':'快速辨識中…';
     try{
      const bridge=window.webkit?.messageHandlers?.readQuote;
      if(bridge){bridge.postMessage({key,image:reader.result.split(',')[1],mode:fine?'detail':'quick'});return}
      if(window.TextDetector)return window.quoteScan(key,(await new TextDetector().detect(c)).map(x=>x.rawValue));
      stopScan('瀏覽器未提供辨識，請從相簿拷貝文字貼到下方。')
     }catch{if(live())stopScan('無法辨識，請再試一次。')}
    };
    reader.readAsDataURL(blob)
   }catch{if(live())stopScan('照片處理失敗，請裁切後再試。')}
  };image.src=url
 }
 panel.addEventListener('change',e=>{
  if(e.target.id==='photoQuote')startScan(e.target.files[0],false);
 });
 function detail(j){
  const latest=snapshot(j);

  const got=sum(j,'收款'),cost=sum(j,'成本');
  return row(btn('desk','‹ 案件清單')+btn('edit','編輯案件'))+
   '<h3>'+txt(j.name)+'</h3>'+row(badge(j.closed?'已結案':j.stage)+badge(j.type)+txt(j.area))+
   (j.phone?'<p>'+dial(j.phone)+'</p>':'')+note(j.memo)+
   `<div class="jhero">${txt(j.service)} · 報價 ${money(j.price)}<strong>${j.stage==='洽談中'?'洽談中，未列應收':'未收 '+money(balance(j))}</strong>實收 ${money(got)}　成本 ${money(cost)}<hr>預估毛利 ${money(effective(j)-cost)}<br>實收扣成本 ${money(got-cost)}</div>`+
   row(btn('lines',j.bill?'編輯條列報價':'改用條列報價')+btn('quote','預覽與分享報價')+(j.closed?'':btn('task','＋ 排行程')))+
   (j.approvedAmount!=null?note('變更待確認。未收及毛利暫按原金額 '+money(j.approvedAmount)+' 計算。'):'')+
   note('第 '+j.versions.length+' 版 · '+(latest.replies?.at(-1)?.answer||'尚未登錄回覆'))+
   row(btn('history','歷次報價與回覆')+(j.closed?'':btn('addon','＋ 追加費用'))+(j.notice?btn('card','查看電子訃聞'):j.closed?'':btn('notice','製作訃聞與行程')))+
   '<h3>工作行程</h3>'+agenda([j])+tasks([j]).filter(t=>t.done).map(t=>row('✓ '+txt(t.when.replace('T',' ')+' '+t.title)+(j.closed?'':btn('done','復原',t.id)))).join('')+
   '<h3>收支明細</h3>'+row((j.stage==='洽談中'?btn('accept','確認承接','',true):btn('receive','＋ 收款','',true))+btn('cost','＋ 成本'))+
   (j.entries.map(e=>'<article>'+row(badge(e.type)+'<b>'+money(e.amount)+'</b>'+btn('remove','刪除',e.id))+note(e.day+' · '+e.label)+'</article>').join('')||note('尚無收支紀錄。'))+
   row(btn('close',j.closed?'重新開案':'結案')+btn('delete','刪除案件'));
 }
 function content(){
  const j=current();
  const extraPage=plusView(j);if(extraPage)return extraPage;
  if(view==='lines')return sheet(j);
  if(view==='calendar')return '<h3>全部待辦行程</h3>'+agenda(list())+btn('desk','回工作台');
  if(view==='edit')return editor(j);
  if(view==='use')return editor({},state.offers[template]);
  if(!j||view==='desk')return overview();
  if(view==='quote')return quotePreview(j)+row(btn(j.bill?'lines':'edit','編輯報價與留言')+btn('jpg','輸出圖片')+btn('pdf','輸出 PDF','',true)+btn('share','分享至 LINE 等')+btn('history','登錄家屬回覆')+btn('open','返回案件',id));
  const task=j.tasks.find(t=>t.id===taskId);
  if(view==='task')return '<h3>'+txt(j.name)+(task?' · 編輯行程':' · 新增行程')+'</h3>'+form('task',input('title','工作項目',task?.title,'required')+input('when','日期時間（台灣）',task?.when||date(),'type="datetime-local" required')+input('place','地點',task?.place)+input('who','負責人或合作業者',task?.who)+note('行程列於工作台，不另發手機通知。'),task?'儲存行程':'加入行程')+(task?btn('unschedule','刪除行程',task.id):'');
  if(['receive','cost'].includes(view))return '<h3>'+txt(j.name)+' · '+(view==='receive'?'收款':'成本')+'</h3>'+note('未收 '+money(balance(j)))+form(view,input('amount','金額（元）','',amount+' min="1"')+input('day','入帳日期',taipeiToday(),'type="date" required max="'+taipeiToday()+'"')+input('label','項目或付款方式','','required'),'確認記帳');
  return detail(j);
 }
 let template=0;
 function go(v,ref='',msg=''){
  if(scan)stopScan('已離開辨識');
  view=v;id=ref;changePage('manager');
  panel.querySelector('#msg').textContent=msg;
 }
 function persist(msg){
  save();go(id?'detail':'desk',id,memory?'儲存失敗，變更僅暫存在畫面中。':msg);
 }
 function click(a,r){
  const j=current();
  if(a==='stopScan')return stopScan('已停止，可重新辨識。');
  if(a==='reScan'||a==='detailScan'){
   const el=panel.querySelector('#photoQuote');
   if(!el.files[0]){panel.querySelector('#scanState').textContent='請先選擇照片。';return}
   return startScan(el.files[0],a==='detailScan')
  }
  if(a==='checkMath')return checkMath();
  if(a==='sendNotice'&&j)return sendText(words(j));
  if(a==='noticePic'&&j){try{return exportQuote(j,'jpg',true)}catch{panel.querySelector('#msg').textContent='圖片輸出失敗，請改用分享文字。';return}}
  if(a==='quick')return go('lines');
  if(['prices','clearQty','preset','tune','skip','apply','delPack','packSave','packUpdate','saveItems','addLine'].includes(a))return lineAction(a,r);
  if(j&&(a==='pdf'||a==='jpg')){
   try{exportQuote(j,a)}catch{panel.querySelector('#msg').textContent='無法輸出，請更新 App 或使用文字分享。'}
   return;
  }
  if(a==='task')taskId=r;
  if(a==='unschedule'&&j){
   if(confirm('確定要移除這筆行程？')){j.tasks=j.tasks.filter(t=>t.id!==r);return persist('已取消行程')}
   return;
  }
  if(a==='desk'){filter='all';return go('desk')}
  if(a==='filter'||a==='openOnly'){filter=a==='filter'?r:'open';return go('desk')}
  if(a==='new')return go('edit');
  if(a==='use'){template=+r;return go('use')}
  if(a==='open')return go('detail',r);
  if(a==='start'){state.businessStart=!state.businessStart;return persist('啟動首頁已更新')}
  if(a==='share'&&j)return sendText(outgoing(j));
  if(a==='done'){
   const t=tasks(list()).find(t=>t.id===r);
   if(!t)return;
   const original=t.j.tasks.find(x=>x.id===r);
   original.done=!original.done;save();return go(view,id);
  }
  if(a==='accept'&&j){j.stage='已承接';return persist('已承接，可登記收款。')}
  if(a==='close'&&j){
   if(!j.closed&&j.approvedAmount!=null)return go('detail',id,'請先確認變更後的報價。');
   if(!j.closed&&j.tasks.some(t=>!t.done))return go('detail',id,'尚有未完成行程，請先確認。');
   j.closed=!j.closed;return persist('案件狀態已更新');
  }
  if(a==='delete'&&j){
   if(confirm('永久刪除此案及全部收支、行程？')){state.jobs=list().filter(x=>x.id!==id);id='';return persist('已刪除案件')}
   return;
  }
  if(a==='remove'&&j){
   if(confirm('刪除這筆收支並重算餘額？')){j.entries=j.entries.filter(e=>e.id!==r);return persist('已重算收支')}
   return;
  }
  go(a,id);
 }
 function submit(kind,v){
  const j=current(),fail=s=>panel.querySelector('.warn').textContent=s;
  const valid=n=>/^\d{1,9}$/.test(n);
  if(j&&['reply','notice','addon'].includes(kind))return plusSubmit(j,kind,v,fail);
  if(kind==='lines')return storeLines(j,v,s=>{fail(s);panel.querySelector('.warn').scrollIntoView({block:'center'})});
  if(kind==='edit'){
   if(!v('name')||!v('service')||(!j?.bill&&(!v('area')||!v('details')||!valid(v('price')))))return fail('請填寫案件、地區、服務、明細及整數金額。');
   if(j&&sum(j,'收款')&&v('stage')==='洽談中')return fail('已收款的案件無法改為洽談中。');
   if(j&&!j.bill&&+v('price')<sum(j,'收款'))return fail('報價低於已收款，請先核對收款紀錄。');
   const rec=Object.fromEntries(['name','service','area','details','comment','memo','phone','stage','type'].map(k=>[k,v(k)]));
   if(j?.bill)delete rec.details;else rec.price=+v('price');
   if(j){snapshot(j);if(j.stage!=='洽談中'&&rec.price!=null&&rec.price!==j.price)j.approvedAmount??=j.price;Object.assign(j,rec)}
   else{id=uniqueId();state.jobs=[{...rec,id,tasks:[],entries:[]},...list()]}
   snapshot(current());
  }else if(!j)return;
  else if(kind==='task'){
   if(!v('title')||!v('when'))return fail('請填寫工作及時間。');
   if(tasks(list()).some(t=>t.id!==taskId&&!t.done&&t.when===v('when')&&t.who===v('who'))&&!confirm('同一負責人已有同時段行程，仍要加入？'))return;
   const record={id:taskId||uniqueId(),title:v('title'),when:v('when'),place:v('place'),who:v('who'),done:false};
   if(taskId)j.tasks=j.tasks.map(t=>t.id===taskId?{...t,...record,manual:true}:t);else j.tasks.push(record);
  }else if(['receive','cost'].includes(kind)){
   if(kind==='receive'&&+v('amount')+sum(j,'收款')>j.price)return fail('超過未收金額，請核對報價。');
   if(!valid(v('amount'))||+v('amount')<=0||!v('label')||!v('day')||v('day')>taipeiToday())return fail('請核對項目、日期與正整數金額。');
   if(kind==='receive'&&+v('amount')>balance(j))return fail('超過未收金額，請核對報價。');
   j.entries.unshift({id:uniqueId(),type:kind==='receive'?'收款':'成本',amount:+v('amount'),day:v('day'),label:v('label')});
  }
  persist('已儲存');
 }
 const reset=()=>{if(scan)stopScan('已離開辨識');id='';view='desk';filter='all'};
 return {click,submit,reset,sendText,html:()=>'<div class="jobs"><h2>生命禮儀管理師</h2>'+content()+'</div>'};
})();
pages.manager=business.html;
if(state.businessStart)active='manager';
