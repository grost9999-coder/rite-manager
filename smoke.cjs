const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(process.argv[2] || __dirname+'/index.html','utf8');
assert(html.includes('民眾免費查詢')&&html.includes('免費登入並詢問業者'),'consumer free-value and sign-in CTA');
assert(html.includes('業者免費註冊／刊登')&&html.includes('平台收款尚未開通'),'merchant acquisition and honest payment status');
assert(html.includes('未來訂閱金流方向依指定採 App Store')&&html.includes('尚未設定，目前尚不能收款'),'App Store direction disclosed without claiming setup');
assert(html.includes('通知我訂閱方案與價格')&&html.includes('不扣款、不自動升級'),'subscription interest disclosure');
const ecoData=JSON.parse(fs.readFileSync(__dirname+'/eco-burial-sites.json','utf8'));
const inlineEco=html.match(/<script id="ecoDirectoryData" type="application\/json">([\s\S]*?)<\/script>/);
assert(inlineEco,'embedded eco-burial data exists');
assert.deepEqual(JSON.parse(inlineEco[1]),ecoData,'embedded directory matches source JSON');
assert.equal(ecoData.facilities.filter(x=>x.method==='tree').length,72);
assert.equal(ecoData.facilities.filter(x=>x.method==='plant').length,3);
assert.equal(ecoData.seaServices.length,13);
assert(ecoData.facilities.every(x=>x.county&&x.name&&x.address&&x.phone&&x.sourceUrl&&x.sourceDate&&x.lastVerified==='2026-12-16'));
const ecoElements={
 ecoDirectoryData:{textContent:JSON.stringify(ecoData)},
 ecoCounty:{innerHTML:'',value:'all',dataset:{},listeners:{},addEventListener(k,f){this.listeners[k]=f}},
 ecoMethod:{innerHTML:'',value:'all',dataset:{},listeners:{},addEventListener(k,f){this.listeners[k]=f}},
 ecoKeyword:{value:'',dataset:{},listeners:{},addEventListener(k,f){this.listeners[k]=f}},
 ecoResults:{innerHTML:''},ecoCount:{textContent:''}
};
const ecoContext=vm.createContext({document:{readyState:'complete',getElementById:id=>ecoElements[id]||null}});
new vm.Script(fs.readFileSync(__dirname+'/eco-burial.js','utf8')).runInContext(ecoContext);
const ecoCards=()=> (ecoElements.ecoResults.innerHTML.match(/data-eco-id=/g)||[]).length;
assert.equal(ecoCards(),88,'all records include 75 sites and 13 sea-service areas');
ecoElements.ecoMethod.value='tree';ecoElements.ecoMethod.listeners.change();assert.equal(ecoCards(),71);
ecoElements.ecoMethod.value='plant';ecoElements.ecoMethod.listeners.change();assert.equal(ecoCards(),3);
ecoElements.ecoMethod.value='sea';ecoElements.ecoMethod.listeners.change();assert.equal(ecoCards(),13);
ecoElements.ecoMethod.value='all';ecoElements.ecoCounty.value='新北市';ecoElements.ecoCounty.listeners.change();assert.equal(ecoCards(),4);
ecoElements.ecoCounty.value='all';ecoElements.ecoKeyword.value='富德';ecoElements.ecoKeyword.listeners.input();assert.equal(ecoCards(),1,'keyword filter finds matching facility');ecoElements.ecoKeyword.value='';
ecoElements.ecoCounty.value='all';ecoElements.ecoMethod.value='flower';ecoElements.ecoMethod.listeners.change();assert(ecoElements.ecoResults.innerHTML.includes('中埔鄉'));
const checkEco=(c,m,q='')=>{
 ecoElements.ecoCounty.value=c;ecoElements.ecoMethod.value=m;ecoElements.ecoKeyword.value=q;
 ecoElements.ecoMethod.listeners.change();return ecoElements.ecoResults.innerHTML
};
assert(checkEco('嘉義縣','flower').includes('柚仔宅'));
assert(checkEco('嘉義市','tree').includes('璞真園'));
assert(checkEco('嘉義市','sea').includes('尚未查到'));
assert(checkEco('all','scatter').includes('金城公墓'));
assert(checkEco('all','all','水葬').includes('臺中港'));
assert(checkEco('all','all','木葬').includes('記下土葬意願'));
assert(checkEco('嘉義縣','burial').includes('tel:053711106'));
assert(!checkEco('嘉義市','burial').includes('善德紀念園區'));
assert(!html.includes('木葬（釐清方式）'));
assert(checkEco('屏東縣','wall').includes('林邊鄉'));
assert(checkEco('all','sea').includes('115 年中彰投苗雲'));
assert(html.includes(fs.readFileSync(__dirname+'/eco-burial.js','utf8').trim()));
const appScript=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const pages = {'));
assert(appScript,'main SPA script block exists');
const script=appScript;
const app=new vm.Script(script);
const data=new Map();
const downloads=[];
function start(){
  const elements=new Map();
  function get(id){
    if(elements.has(id)) return elements.get(id);
    const el={innerHTML:'',textContent:'',listeners:{},querySelector:s=>get(id+s),focus(){},scrollIntoView(){},click(){},
      addEventListener(type,fn){this.listeners[type]=fn;}};
    elements.set(id,el); return el;
  }
  const context=vm.createContext({
    document:{getElementById:get,querySelectorAll:()=>[],createElement:()=>get('anchor')},
    localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},
    crypto,Blob,URL:{createObjectURL:b=>{downloads.push(b);return 'blob:test';},revokeObjectURL(){}},setTimeout:()=>{},
    FormData:class{constructor(e){this.data=e.fields;} get(n){return this.data[n]??null;} has(n){return n in this.data;}}
  });
  app.runInContext(context);
  const panel=get('guideView');
  const click=dataset=>panel.listeners.click({target:{closest:()=>({dataset})}});
  const change=properties=>panel.listeners.change({target:{dataset:{},closest:()=>null,...properties}});
  const input=properties=>panel.listeners.input({target:{dataset:{},...properties}});
  const submit=(form,fields)=>panel.listeners.submit({preventDefault(){},target:{fields,dataset:{form}}});
  return {panel,click,change,input,submit,get,context};
}

let u=start(); for(let page of ['my','desk','coop','pets','admin','services','vendor','plan','sent','received','rites','eco','home']){u.click({page});console.log(page,u.panel.innerHTML.length);if(page==='eco')assert(u.panel.innerHTML.includes('id="ecoMethod"')&&u.panel.innerHTML.includes('id="ecoCounty"')&&u.panel.innerHTML.includes('id="ecoKeyword"'))}
u.click({page:'pets'});
assert(u.panel.innerHTML.includes('寵愛天堂'));
u.change({id:'areaFilter',value:'臺南市'});
u.change({id:'typeFilter',value:'套裝'});
const petRows=u.get('guideView#petDirectory').innerHTML;
assert(petRows.includes('寵愛天堂')&&petRows.includes('一品寵物禮儀')&&petRows.includes('tel:0937678350')&&!petRows.includes('翡翠森林'));
assert(!html.includes('showLinkHelp'));
u.click({page:'rites'});
const prices=u.get('guideView#riteResults').innerHTML;
assert.equal(prices.split('<details class="price-detail">').length-1,15);
assert.equal(prices.split('實際費用與服務內容請與業者溝通確認').length-1,15);
for(const part of prices.split('<details class="price-detail">').slice(1)){
 const inline=part.split('</details>')[0];
 assert(inline.includes('查業者起價與說明')&&inline.includes('href="https://'));
 for(const [,a] of inline.matchAll(/href="([^"]+)"/g))assert.equal(new URL(a).protocol,'https:');
}
assert(prices.includes('3,000～6,000')&&prices.includes('2,600～4,800'));
console.log('PASS 15 price disclosures and source URLs');
u.click({page:'rates'});
u.change({id:'feeScope',value:'全台環保葬'});
const ecoFees=u.get('guideView#otherFees').innerHTML;
assert.equal(ecoFees.split('查收費來源').length-1,22);
assert(!ecoFees.includes('請查公告')&&ecoFees.includes('115/07/01'));
const counties=[...u.panel.innerHTML.split('id="guideCounty">')[1].split('</select>')[0].matchAll(/<option[^>]*>([^<]+)</g)].map(m=>m[1]);
assert.equal(new Set(counties).size,22);
for(const value of counties){
 u.change({id:'guideCounty',value});
 const page=u.panel.innerHTML;
 assert(page.includes('查公立規費')&&!page.includes('href="undefined"'),value);
 if(value==='桃園市')assert(page.includes('試算桃園市')&&page.includes('每具 200 元')&&page.includes('3,400'));
 if(value==='高雄市')assert(page.includes('每日 450 元')&&page.includes('3,500 元'));
 if(value==='嘉義市')assert(page.includes('樹葬 6,000')&&!page.includes('data-q15'));
 u.change({id:'feeScope',value:'全台火化費'});
}
u.click({page:'towers'});
for(const value of counties){
 u.change({id:'towerCounty',value});
 const rows=u.get('guideView#towerContent').innerHTML;
 assert(rows.includes(value)&&!rows.includes('href="undefined"'),value);
 if(value==='嘉義縣')for(const tel of ['052891650','052892336'])assert(rows.includes('tel:'+tel));
 if(value==='嘉義縣')for(const v of ['23,000～33,000','Apple 地圖','tel:053755584','開啟原始資料','開啟園區網站','開啟收費依據'])assert(rows.includes(v),v);
 if(value==='臺中市')assert(rows.includes('骨灰 · 40,000元'));
 if(value==='新竹縣')for(const fragment of ['tel:035881311','tel:035873180','tel:035851001','20,000～37,000','200,000','成功段77地號','Google 地圖'])assert(rows.includes(fragment),fragment);
 for(const [,tel] of rows.matchAll(/href="tel:([^"]+)"/g))assert(/^0[0-9]{8,9}$/.test(tel));
 if(value==='嘉義市')assert(rows.includes('歷史紀錄 · 非即時餘位'));
}
assert(!html.includes('.pdf2'));
console.log('PASS 22 counties, cost and tower views, contact links and historical data');
if(process.argv[2]==='ios-native/Guide.html'){
 const mobile=start();
 for(const page of ['services','pets','home','plan','towers','lookup']){
   mobile.click({page});
   assert(!mobile.panel.innerHTML.includes('id="remote"'),page);
   if(page==='services')assert(mobile.panel.innerHTML.includes('嘉義服務據點'));
 }

 mobile.click({page:'home'});
 assert(mobile.panel.innerHTML.includes('data-page="manager"'));
 mobile.click({page:'manager'});
 assert(mobile.panel.innerHTML.includes('生命禮儀管理師'));
 assert(mobile.panel.innerHTML.includes('data-page="vendor"'));
 mobile.click({page:'vendor'});
 assert(mobile.panel.innerHTML.includes('data-form="vendor"'));
 let shared='';
 mobile.context.window={webkit:{messageHandlers:{sharePlan:{postMessage:v=>shared=v}}}};
 mobile.submit('vendor',{name:'測試商家',permit:'內部備註',county:'嘉義縣',title:'告別方案',price:'3000',contact:'測試聯絡',includes:'花束',excludes:'交通',kind:'套裝',unit:'套',channel:'毛孩',priceKind:'起價'});
 assert(mobile.panel.innerHTML.includes('分享報價單'));
 mobile.click({action:'download-vendor'});
 for(const x of ['花束','交通','測試聯絡','毛孩','3,000'])assert(shared.includes(x),x);
 assert(!shared.includes('內部備註'));
 mobile.click({action:'copyOffer'});
 assert(mobile.panel.innerHTML.includes('告別方案（副本）'));
 mobile.click({action:'newDraft'});
 assert(!mobile.panel.innerHTML.includes('分享報價單'));
 const job=(job,ref='')=>mobile.click({job,ref});
 const enter=(kind,fields)=>mobile.panel.listeners.submit({preventDefault(){},target:{fields,dataset:{form:'job',kind}}});
 const screen=()=>mobile.panel.innerHTML;
 const findRef=a=>screen().split('data-job="'+a+'" data-ref="').pop().split('"')[0];
 const day=new Date(Date.now()+28800000).toISOString().slice(0,10);
 job('desk');job('new');
 enter('edit',{name:'嘉義 A01',area:'嘉義市',type:'家屬',stage:'洽談中',price:'68000',service:'家祭方案',details:'會場佈置與花藝',memo:'內部說明',phone:'0912345678'});
 job('desk');job('filter','due');assert(!screen().includes('嘉義 A01'));
 job('desk');job('open',findRef('open'));job('accept');
 job('receive');enter('receive',{amount:'20000',label:'訂金',day});
 job('cost');enter('cost',{amount:'15000',label:'花藝',day});
 job('task');enter('task',{title:'會場佈置',when:day+'T09:00',who:'小陳',place:'會場'});
 job('task',findRef('task'));
 enter('task',{title:'會場改期',when:day+'T10:00',who:'小陳',place:'會場'});
 assert(screen().includes('會場改期')&&!screen().includes('09:00'));
 assert(screen().includes('53,000')&&screen().includes('48,000'));
 job('quote');assert(screen().includes('class="folio"')&&screen().includes('整案')&&!/內部說明|0912345678|小陳/.test(screen()));job('share');
 assert(shared.includes('68,000')&&!/內部說明|0912|53,000|小陳/.test(shared));
 job('open',findRef('open'));job('receive');enter('receive',{amount:'50000',label:'尾款',day});
 assert(mobile.panel.querySelector('.warn').textContent.includes('超過'));
 job('desk');job('start');
 const reload=start();
 assert(reload.panel.innerHTML.includes('48,000'));
 job('open',findRef('open'));job('close');
 assert(mobile.panel.querySelector('#msg').textContent.includes('未完成'));
 job('done',findRef('done'));job('close');job('desk');job('filter','due');
 assert(screen().includes('嘉義 A01'));
 job('open',findRef('open'));job('receive');enter('receive',{amount:'48000',label:'尾款',day});
 job('desk');job('filter','due');assert(!screen().includes('嘉義 A01'));
 job('desk');job('open',findRef('open'));mobile.context.confirm=()=>true;job('delete');job('start');
 assert(!screen().includes('嘉義 A01'));
 job('quick');
 const rates=Object.fromEntries([...screen().matchAll(/name="((?:rate|title|unit)\d+)" value="([^"]*)"/g)].map(([,k,v])=>[k,v]));
 assert.equal(Object.keys(rates).length,225);
 enter('lines',{...rates,qty1:'1',qty2:'2'});job('share');
 assert(shared.includes('3,000')&&shared.includes('750')&&!shared.includes('靈車'));
 job('lines');enter('lines',{...rates,rate2:'800',qty2:'3',comment:'家屬留言',title2:'新項目',spec2:'兩地接送'});job('share');
 assert(['2,400','家屬留言','新項目','兩地接送'].every(x=>shared.includes(x)));job('lines');assert(screen().includes('name="rate2" value="800"'));
 job('open',findRef('open'));job('accept');job('addon');
 enter('addon',{title:'追思花籃',unit:'對',qty:'2',rate:'500',reason:'會場加花'});
 assert(screen().includes('3,400')&&screen().includes('追思花籃')&&screen().includes('追加服務'));job('share');
 const code=shared.match(/第 3 版 · (\w+)/)[1];
 job('open',findRef('open'));assert(screen().includes('未收 NT$2,400'));job('history');assert(screen().includes('2,400')&&screen().includes('3,400'));
 enter('reply',{code:'OLD',answer:'確認報價'});assert(mobile.panel.querySelector('.warn').textContent.includes('不符'));
 enter('reply',{code,answer:'確認報價',reply:'已核對花材'});assert(screen().includes('已核對花材'));
 job('open',findRef('open'));assert(screen().includes('未收 NT$3,400'));job('notice');
 const notice={person:'林府先慈',when:'2027-01-02T09:00',place:'追思館',by:'家屬'};
 enter('notice',notice);job('notice');enter('notice',{...notice,when:'2027-01-02T12:00'});job('sendNotice');
 assert(shared.includes('12:00')&&!shared.includes('花籃'));
 job('open',findRef('open'));assert.equal(screen().split('家屬接待').length,2);assert(screen().includes('11:00'));
 job('desk');job('audit');mobile.panel.querySelector('#scanLines').value='接運 2名 × 750 = 1,400\n接運 500\n合計 2000\n另計場租';
 job('checkMath');const findings=mobile.panel.querySelector('#findings').innerHTML;assert(['算式不符','同名','相差 NT$100','另計場租'].every(x=>findings.includes(x)),findings);
 mobile.panel.querySelector('#scanLines').value='接運 2,500 ～ 4,000';job('checkMath');assert(mobile.panel.querySelector('#findings').innerHTML.includes('價格區間'));
 console.log('PASS formatted quotes, private fields and range exclusion');
 console.log('PASS revisions, add-ons, reply code, notice rescheduling and quote audit');
 job('desk');job('open',findRef('open'));job('delete');
 console.log('PASS grouped quotes, saved edits and comments');
 console.log('PASS local business dashboard, receipts, costs, schedule, restart and selective sharing');
 assert(html.includes('messageHandlers.sharePlan.postMessage'));
 assert(html.includes('messageHandlers.printGuide.postMessage'));
 console.log('PASS mobile visitor pages and native bridge markup');
}else (async()=>{
 const a=start(),requests=[];
 a.context.fetch=async (path,opts)=>{
  if(opts.body)requests.push(JSON.parse(opts.body));
  return {ok:true,json:async()=>({items:[{id:'fixture',name:'test',title:'花藝',area:'中埔',county:'嘉義縣',kind:'單項',price:'1200',unit:'組',until:'2099-12-31'}]})}
 };
 const remote=a.get('guideView#remote');remote.isConnected=true;
 const tick=()=>new Promise(r=>setImmediate(r));
 for(const page of ['services','pets','coop']){
  a.click({page});await tick();
  assert.equal(remote.innerHTML.includes('name="workDay"'),page==='coop');
  const fields=page==='coop'?{workDay:'2099-01-01',workPlace:'中埔',message:'花藝'}:{message:'詢價'};
  const form={dataset:{form:'send',id:'fixture'},fields,isConnected:true,querySelector:()=>({})};
  a.panel.listeners.submit({target:form,preventDefault(){}});await tick();
  assert.equal(requests.at(-1).message,page==='coop'?'【合作詢問】2099-01-01 · 中埔 · 花藝':'詢價');
 }
 console.log('PASS: private collaboration inquiry and regular messages');
})();

for(const county of counties)assert(checkEco(county,'all').includes('data-eco-id='),county);
const demo=start();demo.click({page:'eco'});demo.panel.listeners.ecoChoice({detail:'嘉義縣 · 花葬 · 中埔鄉柚仔宅'});
assert(demo.panel.innerHTML.includes('嘉義縣 · 花葬'));
const again=start();again.click({page:'plan'});assert(again.panel.innerHTML.includes('中埔鄉柚仔宅'));
again.click({action:'removeBurial'});assert(!again.panel.innerHTML.includes('中埔鄉柚仔宅'));
console.log('PASS eco directory 22 counties, aliases, local plan and removal');
const flow=start();
const elements=Object.fromEntries(Object.entries(ecoElements).map(([k,v])=>[k,{...v,dataset:{},listeners:{},value:k==='ecoKeyword'?'':'all'}]));
flow.context.document.getElementById=id=>elements[id]||flow.get(id);
flow.context.CustomEvent=class {constructor(type,options){this.type=type;this.detail=options.detail}};
elements.ecoResults.dispatchEvent=e=>flow.panel.listeners[e.type](e);
new vm.Script(fs.readFileSync(__dirname+'/eco-burial.js','utf8')).runInContext(flow.context);
flow.click({page:'rates'});
flow.change({id:'guideCounty',value:'嘉義縣'});
flow.click({action:'ecoLocal'});
assert.equal(elements.ecoCounty.value,'嘉義縣');
const pressEco=dataset=>elements.ecoResults.onclick({target:{closest:()=>({dataset})}});
pressEco({eco:'flower'});
assert(elements.ecoResults.innerHTML.includes('data-id="tree-45" data-way="flower"'));
pressEco({eco:'site',id:'tree-45',way:'flower'});
assert(flow.panel.innerHTML.includes('嘉義縣 · 花葬 · 中埔鄉柚仔宅'));
flow.click({page:'towers'});flow.change({id:'towerCounty',value:'雲林縣'});flow.click({action:'ecoLocal'});
assert.equal(elements.ecoCounty.value,'雲林縣');
pressEco({eco:'sea'});assert(elements.ecoResults.innerHTML.includes('該年度公告場次已過'));
console.log('PASS cross-page region selection and plan integration');
