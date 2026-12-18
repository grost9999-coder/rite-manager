// Injected inside the local guide closure, using the same storage and native bridge.
const business=(()=>{
 let taskId='',id='',view='desk',filter='all';
 const list=()=>state.jobs||[];
 const current=()=>list().find(j=>j.id===id);
 const sum=(j,type)=>j.entries.filter(e=>e.type===type).reduce((a,e)=>a+e.amount,0);
 const balance=j=>j.price-sum(j,'收款');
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
   const d=area.lastElementChild;d.open=true;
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
 function exportQuote(j,format){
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
   write('服務報價單',76,104,52,true,'#fff9ed');
   write(taipeiToday(),1164,101,29,false,'#fff9ed','right');y=236;
  }
  function end(){
   c.fillStyle='#d6e2d9';c.fillRect(76,1636,1088,2);
   write('報價明細  /  新臺幣',76,1695,24);
   write('第 '+(pages.length+1)+' 頁',1164,1695,24,false,'#26584b','right');
   const url=canvas.toDataURL('image/jpeg',0.93);
   if(!url.startsWith('data:image/jpeg;base64,'))throw Error('image');
   pages.push(url.split(',')[1]);
  }
  begin();
  for(const line of quote(j).split('\n').slice(1)){
   const heading=line.startsWith('【'),total=/^(報價總額|已標價合計)/.test(line);
   const size=total?38:heading?32:29;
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
    write(chunk,94,y,size,total||heading);y+=height;
   }
  }
  end();
  const bridge=window.webkit?.messageHandlers.exportQuote;
  if(!bridge)throw Error('native');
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
  Object.assign(j,{service:v('heading')||j.service,issuer:v('issuer'),pay:v('pay'),comment:v('comment')});
  Object.assign(j,{bill,price:bill.price,details:bill.details});
  save();go('quote',id,memory?'無法寫入本機，請保留報價。':'已存至案件清單');
 }
 function overview(){
  const jobs=list(),open=jobs.filter(j=>!j.closed),due=jobs.filter(j=>dueFor(j)>0);
  const today=tasks(jobs).filter(t=>!t.done&&t.when.slice(0,10)<=taipeiToday());
  const total=due.reduce((a,j)=>a+balance(j),0);
  const visible=jobs.filter(j=>filter==='all'||(filter==='due'?dueFor(j)>0:filter==='closed'?j.closed:!j.closed));
  return `<div class="jhero"><div>${taipeiToday().replaceAll('-',' / ')}　工作概覽</div><strong>${money(total)}</strong>未收款合計 · ${due.length} 件（不含洽談）<hr>${row(btn('openOnly','進行中 '+open.length)+btn('calendar','今日及逾期 '+today.length))}</div>
  ${row(btn('quick','＋ 條列報價','',true)+btn('new','新增案件'))}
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
 function detail(j){
  const got=sum(j,'收款'),cost=sum(j,'成本');
  return row(btn('desk','‹ 案件清單')+btn('edit','編輯案件'))+
   '<h3>'+txt(j.name)+'</h3>'+row(badge(j.closed?'已結案':j.stage)+badge(j.type)+txt(j.area))+
   (j.phone?'<p>'+dial(j.phone)+'</p>':'')+note(j.memo)+
   `<div class="jhero">${txt(j.service)} · 報價 ${money(j.price)}<strong>${j.stage==='洽談中'?'洽談中，未列應收':'未收 '+money(balance(j))}</strong>實收 ${money(got)}　成本 ${money(cost)}<hr>預估毛利 ${money(j.price-cost)}<br>實收扣成本 ${money(got-cost)}</div>`+
   row(btn('lines',j.bill?'編輯條列報價':'改用條列報價')+btn('quote','預覽與分享報價')+(j.closed?'':btn('task','＋ 排行程')))+
   '<h3>工作行程</h3>'+agenda([j])+tasks([j]).filter(t=>t.done).map(t=>row('✓ '+txt(t.when.replace('T',' ')+' '+t.title)+(j.closed?'':btn('done','復原',t.id)))).join('')+
   '<h3>收支明細</h3>'+row((j.stage==='洽談中'?btn('accept','確認承接','',true):btn('receive','＋ 收款','',true))+btn('cost','＋ 成本'))+
   (j.entries.map(e=>'<article>'+row(badge(e.type)+'<b>'+money(e.amount)+'</b>'+btn('remove','刪除',e.id))+note(e.day+' · '+e.label)+'</article>').join('')||note('尚無收支紀錄。'))+
   row(btn('close',j.closed?'重新開案':'結案')+btn('delete','刪除案件'));
 }
 function content(){
  const j=current();
  if(view==='lines')return sheet(j);
  if(view==='calendar')return '<h3>全部待辦行程</h3>'+agenda(list())+btn('desk','回工作台');
  if(view==='edit')return editor(j);
  if(view==='use')return editor({},state.offers[template]);
  if(!j||view==='desk')return overview();
  if(view==='quote')return '<h3>給家屬或客戶的報價</h3><article style="white-space:pre-wrap">'+txt(quote(j))+'</article>'+row(btn(j.bill?'lines':'edit','編輯報價與留言')+btn('jpg','輸出圖片')+btn('pdf','輸出 PDF','',true)+btn('share','分享文字')+btn('open','返回案件',id));
  const task=j.tasks.find(t=>t.id===taskId);
  if(view==='task')return '<h3>'+txt(j.name)+(task?' · 編輯行程':' · 新增行程')+'</h3>'+form('task',input('title','工作項目',task?.title,'required')+input('when','日期時間（台灣）',task?.when||date(),'type="datetime-local" required')+input('place','地點',task?.place)+input('who','負責人或合作業者',task?.who)+note('行程列於工作台，不另發手機通知。'),task?'儲存行程':'加入行程')+(task?btn('unschedule','刪除行程',task.id):'');
  if(['receive','cost'].includes(view))return '<h3>'+txt(j.name)+' · '+(view==='receive'?'收款':'成本')+'</h3>'+note('未收 '+money(balance(j)))+form(view,input('amount','金額（元）','',amount+' min="1"')+input('day','入帳日期',taipeiToday(),'type="date" required max="'+taipeiToday()+'"')+input('label','項目或付款方式','','required'),'確認記帳');
  return detail(j);
 }
 let template=0;
 function go(v,ref='',msg=''){
  view=v;id=ref;changePage('manager');
  panel.querySelector('#msg').textContent=msg;
 }
 function persist(msg){
  save();go(id?'detail':'desk',id,memory?'儲存失敗，變更僅暫存在畫面中。':msg);
 }
 function click(a,r){
  const j=current();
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
  if(a==='share'&&j)return window.webkit.messageHandlers.sharePlan.postMessage(quote(j));
  if(a==='done'){
   const t=tasks(list()).find(t=>t.id===r);
   if(!t)return;
   const original=t.j.tasks.find(x=>x.id===r);
   original.done=!original.done;save();return go(view,id);
  }
  if(a==='accept'&&j){j.stage='已承接';return persist('已承接，可登記收款。')}
  if(a==='close'&&j){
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
  if(kind==='lines')return storeLines(j,v,s=>{fail(s);panel.querySelector('.warn').scrollIntoView({block:'center'})});
  if(kind==='edit'){
   if(!v('name')||!v('service')||(!j?.bill&&(!v('area')||!v('details')||!valid(v('price')))))return fail('請填寫案件、地區、服務、明細及整數金額。');
   if(j&&sum(j,'收款')&&v('stage')==='洽談中')return fail('已收款的案件無法改為洽談中。');
   if(j&&!j.bill&&+v('price')<sum(j,'收款'))return fail('報價低於已收款，請先核對收款紀錄。');
   const rec=Object.fromEntries(['name','service','area','details','comment','memo','phone','stage','type'].map(k=>[k,v(k)]));
   if(j?.bill)delete rec.details;else rec.price=+v('price');
   if(j)Object.assign(j,rec);
   else{id=uniqueId();state.jobs=[{...rec,id,tasks:[],entries:[]},...list()]}
  }else if(!j)return;
  else if(kind==='task'){
   if(!v('title')||!v('when'))return fail('請填寫工作及時間。');
   if(tasks(list()).some(t=>t.id!==taskId&&!t.done&&t.when===v('when')&&t.who===v('who'))&&!confirm('同一負責人已有同時段行程，仍要加入？'))return;
   const record={id:taskId||uniqueId(),title:v('title'),when:v('when'),place:v('place'),who:v('who'),done:false};
   if(taskId)j.tasks=j.tasks.map(t=>t.id===taskId?record:t);else j.tasks.push(record);
  }else if(['receive','cost'].includes(kind)){
   if(!valid(v('amount'))||+v('amount')<=0||!v('label')||!v('day')||v('day')>taipeiToday())return fail('請核對項目、日期與正整數金額。');
   if(kind==='receive'&&+v('amount')>balance(j))return fail('超過未收金額，請核對報價。');
   j.entries.unshift({id:uniqueId(),type:kind==='receive'?'收款':'成本',amount:+v('amount'),day:v('day'),label:v('label')});
  }
  persist('已儲存');
 }
 const reset=()=>{id='';view='desk';filter='all'};
 return {click,submit,reset,html:()=>'<div class="jobs"><h2>生命禮儀管理師</h2>'+content()+'</div>'};
})();
pages.manager=business.html;
if(state.businessStart)active='manager';
