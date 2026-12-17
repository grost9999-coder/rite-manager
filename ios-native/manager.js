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
 const standardExclusions='殯儀館規費、冰存、場租、火化等另計，憑收據實報實銷。';
 const labelPrice=(item,p)=>p===null?'未標價':p===0?(item.name.startsWith('百日')?'免費':'結緣'):money(p);
 function calculate(v){
  const lines=[],rates={},parts=[],amounts={},counts={};
  let price=0,group='',unknown=false;
  for(const [i,item] of catalog.entries()){
   const raw=v('rate'+i),q=v('qty'+i);
   if(!/^\d{0,8}$/.test(raw)||!/^\d{0,5}$/.test(q))return {error:'請用非負整數填寫數量與單價。'};
   const rate=raw===''?null:Number(raw);
   rates[item.name]=rate;
   if(!+q)continue;
   if(rate===null&&item.rate!==null)return {error:'請補上「'+item.name+'」單價，結緣請填 0。'};
   if(group!==item.group){group=item.group;parts.push('【'+group+'】')}
   const subtotal=rate===null?null:+q*rate;
   lines.push({...item,rate,qty:+q});
   unknown||=rate===null;
   price+=subtotal||0;
   amounts[group]=(amounts[group]||0)+(subtotal||0);
   counts[group]=(counts[group]||0)+1;
   parts.push(item.name+'　'+q+item.unit+(rate?' × '+money(rate)+' ＝ ':'　')+labelPrice(item,subtotal));
  }
  if(price>999999999)return {error:'本案總額超出上限，請核對數量與單價。'};
  if(unknown)parts.push('未標價項目未計入總額，費用另行確認。');
  const extra=v('extra');
  if(extra)parts.push('【另計及說明】',extra);
  return {lines,rates,price,details:parts.join('\n'),extra,amounts,counts,unknown};
 }
 function syncQuote(f){
  const result=calculate(k=>f.elements.namedItem(k).value.trim());
  const out=f.querySelector('output');
  out.textContent=result.error||result.lines.length+' 項 · '+(result.unknown?'已標價 ':'合計 ')+money(result.price);
  for(const el of f.querySelectorAll('[data-sum]')){
   const g=el.dataset.sum;
   el.textContent=result.counts?.[g]?result.counts[g]+' 項 · '+money(result.amounts[g]):'';
  }
  for(const el of f.querySelectorAll('[data-line]')){
   const i=el.dataset.line,item=catalog[i],q=+f.elements['qty'+i].value,rate=result.rates?.[item.name];
   el.querySelector('small').textContent=result.error?'請核對金額':labelPrice(item,rate)+'／'+item.unit+(q&&rate?' · 小計 '+money(q*rate):'');
   el.classList.toggle('chosen',q>0);
  }
 }
 panel.addEventListener('input',e=>{
  if(e.target.form?.dataset.kind==='lines')syncQuote(e.target.form);
 });
 function sheet(j){
  const prior=j?.bill,values=prior?.rates||state.jobRates||{};
  let idx=0;
  const blocks=groups.map(([g,...items])=>{
   const rows=items.map(([name,unit,base])=>{
    const i=idx++,item=catalog[i],rate=Object.hasOwn(values,name)?values[name]:item.rate;
    const qty=prior?.lines.find(l=>l.name===name)?.qty||'';
    return `<div data-line="${i}" class="billitem ${qty?'chosen':''}"><div><b>${name}</b><br><small>${labelPrice(item,rate)}／${unit}${qty&&rate?' · 小計 '+money(qty*rate):''}</small></div>
      <input aria-label="${name}數量" type="text" inputmode="numeric" pattern="[0-9]{0,5}" maxlength="5" placeholder="0" name="qty${i}" value="${qty}" autocomplete="off">
      <span>${unit}</span><label hidden>單價（元）<input aria-label="${name}單價" type="text" inputmode="numeric" maxlength="8" placeholder="未標價" name="rate${i}" value="${rate??''}"></label></div>`;
   }).join('');
   return `<details ${g==='遺體接運'||prior?.counts[g]?'open':''}><summary>${g} <small data-sum="${g}">${prior?.counts[g]?prior.counts[g]+' 項 · '+money(prior.amounts[g]):''}</small></summary>${rows}</details>`;
  }).join('');
  return '<h3>條列報價'+(j?' · '+txt(j.name):'')+'</h3>'+
    note('展開分類，只填需要的數量。留白或 0 不列入。預設單價按契約範例換算，請依自家收費確認。')+
    (j&&!prior?note('儲存後會取代原報價與明細，保留已收款及成本。'):'')+
    `<form data-form="job" data-kind="lines" class="bill">
    <div class="jr">${btn('preset','帶入原單數量')}${btn('clearQty','清空數量')}${btn('prices','調整單價')}</div>
    <div class="pricePrefs" hidden>單價填 0 表示結緣。<label><input type="checkbox" name="remember">儲存時設為本機新報價預設單價</label></div>
    <div class="billtotal"><output aria-live="polite">${prior?.lines.length||0} 項 · ${prior?.unknown?'已標價':'合計'} ${money(prior?.price||0)}</output><button>儲存預覽</button></div>
    <p class="warn" role="alert"></p>${blocks}
    <label>另計及說明<textarea name="extra" rows="3" maxlength="1200">${txt(prior?.extra??standardExclusions)}</textarea></label>
    <div class="jr"><button>儲存並預覽報價</button>${btn(j?'open':'desk','取消',j?.id)}</div></form>`;
 }
 function lineAction(a){
  const f=panel.querySelector('.bill');
  if(a==='prices'){
   const prefs=f.querySelector('.pricePrefs');
   prefs.hidden=!prefs.hidden;
   f.querySelectorAll('.billitem label').forEach(el=>el.hidden=prefs.hidden);
   f.querySelector('[data-job="prices"]').textContent=prefs.hidden?'調整單價':'收起單價';
   return;
  }
  if(catalog.some((_,i)=>+f.elements['qty'+i].value)&&!confirm('將替換目前所有數量，確定繼續？'))return;
  catalog.forEach((item,i)=>f.elements['qty'+i].value=a==='preset'?item.base:'');
  syncQuote(f);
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
  if(v('remember'))state.jobRates=bill.rates;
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
    input('service','報價項目',j.service||q.title,'required')+(j.bill?note('條列報價 '+money(j.price)+'，請從案件的「調整數量」修改。'):input('price','本案報價總額（元）',j.price??q.price??'',amount+' min="0"')+
    (offer?note('帶入的是範本起價，請確認數量、加價及實際總額。'):'')+
    '<label>服務明細與另計項目（對外分享）<textarea required name="details" rows="4" maxlength="3000">'+txt(j.details??(offer?[q.name,q.contact,q.method,'包含 '+q.includes,'另計 '+q.excludes,...offerTerms(q)].join('\n'):''))+'</textarea></label>')+
    input('memo','內部備註（不分享）',j.memo),'儲存案件');
 }
 function quote(j){
  return ['服務報價單',[j.area,j.service].filter(Boolean).join(' · '),'報價總額 '+money(j.price),j.details,'實際費用與服務內容請與業者溝通確認。'].join('\n');
 }
 function detail(j){
  const got=sum(j,'收款'),cost=sum(j,'成本');
  return row(btn('desk','‹ 案件清單')+btn('edit','編輯案件'))+
   '<h3>'+txt(j.name)+'</h3>'+row(badge(j.closed?'已結案':j.stage)+badge(j.type)+txt(j.area))+
   (j.phone?'<p>'+dial(j.phone)+'</p>':'')+note(j.memo)+
   `<div class="jhero">${txt(j.service)} · 報價 ${money(j.price)}<strong>${j.stage==='洽談中'?'洽談中，未列應收':'未收 '+money(balance(j))}</strong>實收 ${money(got)}　成本 ${money(cost)}<hr>預估毛利 ${money(j.price-cost)}<br>實收扣成本 ${money(got-cost)}</div>`+
   row(btn('lines',j.bill?'調整數量':'改用條列報價')+btn('quote','預覽與分享報價')+(j.closed?'':btn('task','＋ 排行程')))+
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
  if(view==='quote')return '<h3>給家屬或客戶的報價</h3><article style="white-space:pre-wrap">'+txt(quote(j))+'</article>'+row(btn('share','分享報價','',true)+(j.bill?btn('lines','調整數量'):'')+btn('open','返回案件',id));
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
  if(['prices','clearQty','preset'].includes(a))return lineAction(a);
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
   const rec=Object.fromEntries(['name','service','area','details','memo','phone','stage','type'].map(k=>[k,v(k)]));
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
