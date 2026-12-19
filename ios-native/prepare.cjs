const fs=require('node:fs'), assert=require('node:assert/strict'),vm=require('node:vm');
let s=fs.readFileSync('index.html','utf8');
function edit(before,after){
 assert(s.includes(before),'Guide markup changed: '+before);
 s=s.replace(before,()=>after);
}
edit('renderTowers(); loadRemote();','renderTowers();');
edit('  Object.assign(pages,override);',`
  Object.assign(pages,override);
  pages.services=()=>'<h2>找服務</h2><div class="guide-actions">'+linkButton('pets','毛孩禮儀')+linkButton('lookup','全台場館與業者')+linkButton('rites','禮儀參考價')+'</div><h3>嘉義服務據點</h3>'+contactDirectory();
  pages.my=pages.plan;`);
edit("['sent','訊息'],['my','我的']","['towers','園區'],['pets','毛孩']");
edit('查業者方案與起價','查服務據點與費用');
edit('另看平台刊登方案','看服務據點');
edit('<button hidden type="button" data-top="my">我的</button>','');
edit('公開價目與平台刊登分開列示，收錄不代表合作或認證。','公開價目與諮詢名錄，收錄不代表合作或認證。');
const a=s.lastIndexOf('\n',s.indexOf('<div id="petDirectory"')), b=s.indexOf('   <p>可先問',a);
assert(a>0&&b>a);
s=s.slice(0,a)+'\n   <div id="petDirectory">$'+'{petResults()}</div>\n'+s.slice(b);
edit("    if(active!==next){market=[];", "    if(['desk','admin','received','sent','coop','pilot','reviews'].includes(next))next='services';\n    if(active!==next){market=[];");
edit('若內建預覽無法開啟地圖、外站或電話，請用 Safari 開啟本頁。版本 17','地圖和外部網站需要網路。');
edit("if(d.action==='print')globalThis.print?.();","if(d.action==='print')window.webkit?.messageHandlers?.printGuide?window.webkit.messageHandlers.printGuide.postMessage('print'):window.print();");
edit('    const download = document.createElement(\'a\');',"    if(window.webkit?.messageHandlers?.sharePlan){window.webkit.messageHandlers.sharePlan.postMessage(lines.join('\\n'));return}\n    const download = document.createElement('a');");
edit('下載安排與費用清單','分享安排與費用清單');
edit('列印／存 PDF','列印');
edit('</head>','<style>body{padding-bottom:100px} input,select,textarea{font-size:16px}</style></head>');
// Use local quote drafts and the native share sheet in the offline app.
edit('<a href="#guideView" data-top="guideView">首頁</a>','<a href="#guideView" data-top="guideView">首頁</a><a href="#vendor" data-top="vendor">業者專區</a>');
edit('<div class="guide-actions"><button data-page="eco">','<div class="guide-actions"><button class="secondary" data-page="vendor">我是業者 · 製作報價</button><button data-page="eco">');
edit("const team=['desk','vendor','received','coop'].includes(active);","const team=false;");
function section(start,end,replacement){
 const i=s.indexOf(start),j=s.indexOf(end,i+1);
 assert(i>=0&&j>i,start);
 s=s.slice(0,i)+replacement+s.slice(j);
}
section('<h2>業者專區</h2><p>免費註冊','<form data-form="vendor">','<h2>業者專區</h2><p>為家屬、毛孩或同業製作報價單，儲存後可分享至 LINE。方案只存於這支手機，公開刊登與站內接案尚未開放。</p>${listDrafts(true)}<h3>${draft.name?"編輯報價":"新增報價"}</h3>');
edit('刊登專區<select','服務對象<select');
edit('刊登類型<select','方案類型<select');
edit('許可字號或專業身分說明<input name="permit" maxlength="80" required','專業身分備註（選填，不分享）<input name="permit" maxlength="80"');
edit("const fields=['name','permit','county'","const fields=['name','unit','county'");
edit("...fields,'priceKind','until','area','lead','cancel','unit'","...fields,'priceKind','until','area','lead','cancel','permit'");
edit('計價單位<input name="unit"','計價單位<input required name="unit"');
edit('儲存並預覽草稿','儲存並預覽報價');
edit('<button type="button" class="secondary" data-action="download-vendor">下載已儲存的方案</button> ','');
section('<button data-cloud="publish">','</div>` :', '<button data-action="download-vendor" id="shareOffer">分享報價單</button>');
s=s.replaceAll('[data-cloud=publish]','#shareOffer');
edit('已儲存本機草稿。請到下方預覽並確認上架或更新。','已儲存報價，請確認內容後分享。');
edit('已移除本機草稿，已刊登的方案請另行下架。','已移除本機報價。');
function downloadVendor(){
 const d=state.offers[editVendor??0];
 if(!d?.name)return;
 const lines=[d.name+'｜'+d.title,[d.county,d.channel,d.category,d.kind].filter(Boolean).join(' · '),
 money(Number(d.price))+' 起／'+d.unit,d.method,'包含　'+d.includes,'另計　'+d.excludes,...offerTerms(d),
 '聯絡方式　'+d.contact,d.phone,'以上報價供參考，實際費用與服務內容請與業者溝通確認。'];
 business.sendText(lines.filter(Boolean).join('\n'));
}
section('function downloadVendor()', '  const xie=',downloadVendor.toString()+'\n');
edit('data-top="vendor">業者專區','data-top="manager">業者工作台');
edit('data-page="vendor">我是業者 · 製作報價','data-page="manager">我是業者 · 生命禮儀管理師');
edit('<button class="secondary" data-page="manager">我是業者 · 生命禮儀管理師','<button type="button" data-job="audit">拍照核對報價</button><button class="secondary" data-page="manager">我是業者 · 生命禮儀管理師');
edit('<h2>業者專區</h2>','<button data-page="manager" class="secondary">‹ 回工作台</button><h2>報價範本</h2><button data-job="quick">＋ 條列報價</button>');
edit('  function render() {',fs.readFileSync('ios-native/manager.js','utf8')+'\n  function render() {');
edit('    const d = button.dataset;', '    const d = button.dataset;\n    if(d.job)return business.click(d.job,d.ref);');
edit("    if(['register','send','respond']", "    if(e.target.dataset.form==='job')return business.submit(e.target.dataset.kind,value);\n    if(['register','send','respond']");
edit('    if(active!==next){market=[];', "    if(next!=='manager')business.reset();\n    if(active!==next){market=[];");
edit('清單、業者方案與評價','清單、業者案件、收支、行程、方案與評價');
edit("    panel.scrollIntoView({block:'start'});","    if(next==='manager')globalThis.scrollTo?.({top:0,behavior:'instant'});else panel.scrollIntoView({block:'start'});");
edit('  function bottomBar(){',`  function bottomBar(){
   if(active==='manager'||active==='vendor')return '<nav class="dock biznav"><button data-job="desk">工作台</button><button data-job="calendar">行程</button><button data-page="vendor">報價範本</button><button data-page="home">民眾首頁</button></nav>';`);
edit('</head>',`<style>
#guideView .dock.biznav button{min-height:44px;align-items:center}
#guideView .dock.biznav{grid-template-columns:repeat(4,minmax(0,1fr))}
.bill details{background:#fffefa;border:1px solid #dedfd4;border-radius:14px;margin:9px 0;scroll-margin-top:86px}
.bill summary{cursor:pointer;padding:14px 12px;color:#315c4d;font-weight:700}
.bill summary small{float:right;font-weight:500}
.billitem{padding:9px 12px;border-top:1px solid #e6e7dd;display:grid;align-items:center;grid-template-columns:minmax(0,1fr) 75px 20px;gap:6px;line-height:1.45}
.billitem input{text-align:center;scroll-margin:100px 0}
.billitem label{grid-column:1/-1}
.billitem.chosen{background:#eef4eb}
.billitem:last-child{border-radius:0 0 14px 14px}
.billtotal{position:sticky;top:env(safe-area-inset-top,0px);z-index:2;display:flex;align-items:center;background:#2e594d;color:#fff6d9;justify-content:space-between;gap:6px;padding:10px 12px;border-radius:13px;font-variant-numeric:tabular-nums;font-weight:700}
#guideView .billtotal button{background:#fff7e5;color:#294f45;white-space:nowrap;padding:9px 12px;border:0;min-height:44px}
.jobs .bill .jr button{padding:8px 5px;font-size:14px}
.jobs{overflow-wrap:anywhere}
.jobs .jr{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:12px 0}
.jobs .jr button{flex:1 1 auto;min-height:44px;padding:9px 10px}
.jobs .filters button{font-size:14px;padding:7px}
.jobs article{border:1px solid #e2ded4;border-radius:16px;padding:12px 15px;background:#fffcf6;margin:14px 0}
.jobs .tag{padding:4px 11px;border-radius:20px;color:#395e50;background:#e5efe7}
.jobs .tag+.tag{color:#834723;background:#f8e8d8}
.jobs .folio{background:#fffefa;border:1px solid #dfdfd3;border-radius:18px;overflow:hidden;line-height:1.55;font-size:16px;color:#203d35;box-shadow:0 6px 20px #234b3e09}
.folio .mast{background:#204f45;color:#fff9eb;padding:20px;border-bottom:3px solid #c6a46d;font-size:.9em}
.folio .mast div{color:#f1dbab;letter-spacing:.08em}
.folio strong{display:block;font-size:1.55em;padding:4px 0;color:inherit}
.folio .line,.folio .sum,.folio .serial{display:flex;flex-wrap:wrap;gap:6px 12px;justify-content:space-between;align-items:center;padding:13px 16px}
.folio .serial,.folio .line div div,.folio .spec{font-size:.88em;color:#526860}
.folio .line{border-top:1px solid #e4eae3}
.folio .line>div{flex:1 1 125px;min-width:0}
.folio .line>b{color:#204f45;font-variant-numeric:tabular-nums}
.folio .group{background:#e8f0eb;padding:7px 13px;border-left:4px solid #b98f50;font-weight:600}
.folio .sum{background:#faf3e3;color:#204f45;font-weight:bold}
.folio .spec{padding:0 16px 13px;white-space:pre-wrap}
.folio .memo{padding:12px 16px;white-space:pre-wrap;font-size:.94em}
.folio .memo b{display:block;color:#805f33;margin-bottom:4px}
.jobs .jhero{color:#fcfaf0;background:radial-gradient(ellipse at 100% 0%,#658979,#2b534a 78%);border-radius:19px;padding:18px 17px;margin:15px 0;font-size:15px}
.jobs .jhero strong{display:block;font-size:clamp(22px,6vw,32px);color:#fff3cf;margin:4px 0;font-variant-numeric:tabular-nums}
.jobs .jhero hr{border:0;border-top:1px solid #ffffff44;margin:13px 0}
.jobs .jhero .jr{margin:0}
.jobs .jhero button{background:#ffffff14;color:white;border:1px solid #ffffff55}
.jobs .warn{color:#9c3b23}
.jobs label{margin:10px 0}
.jobs input{min-width:0;max-width:100%}
main:has(.jobs) .tools{display:none}
main:has(.jobs){padding-top:10px}
main:has(.jobs) .guide-body{padding:10px 4px;background:transparent;border:none}
.jobs h2{font-size:27px}
</style></head>`);
for(const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
for(const key of ['petResults()','sharePlan','printGuide','tel:','maps.apple.com','Google 地圖'])assert(s.includes(key));
fs.writeFileSync('ios-native/Guide.html',s);
