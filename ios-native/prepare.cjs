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
edit("if(d.action==='print')globalThis.print?.();","if(d.action==='print')window.webkit.messageHandlers.printGuide.postMessage('print');");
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
 window.webkit.messageHandlers.sharePlan.postMessage(lines.filter(Boolean).join('\n'));
}
section('function downloadVendor()', '  const xie=',downloadVendor.toString()+'\n');
for(const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
for(const key of ['petResults()','sharePlan','printGuide','tel:','maps.apple.com','Google 地圖'])assert(s.includes(key));
fs.writeFileSync('ios-native/Guide.html',s);
