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
edit("    if(active!==next){market=[];", "    if(['desk','admin','vendor','received','sent','coop','pilot','reviews'].includes(next))next='services';\n    if(active!==next){market=[];");
edit('若內建預覽無法開啟地圖、外站或電話，請用 Safari 開啟本頁。版本 17','地圖和外部網站需要網路。');
edit("if(d.action==='print')globalThis.print?.();","if(d.action==='print')window.webkit.messageHandlers.printGuide.postMessage('print');");
edit('    const download = document.createElement(\'a\');',"    if(window.webkit?.messageHandlers?.sharePlan){window.webkit.messageHandlers.sharePlan.postMessage(lines.join('\\n'));return}\n    const download = document.createElement('a');");
edit('下載安排與費用清單','分享安排與費用清單');
edit('列印／存 PDF','列印');
edit('</head>','<style>body{padding-bottom:100px} input,select,textarea{font-size:16px}</style></head>');
for(const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
for(const key of ['petResults()','sharePlan','printGuide','tel:','maps.apple.com','Google 地圖'])assert(s.includes(key));
fs.writeFileSync('ios-native/Guide.html',s);
