const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(process.argv[2] || __dirname+'/index.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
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
  return {panel,click,change,input,submit,get};
}

const counties=html.split('const regions = [')[1].split('];')[0].trim().split('\n').map(l=>l.trim().slice(2,5));
assert.equal(counties.length,22);
const tasks=['日常別名找禮儀','搜尋業者或規格','看懂三種價格來源','確認15類逐項來源','相同規費重送','條件多空格防重複','空白待詢與免費分開','包套內含避免重算','核價紀錄隨預算匯出','公立加民間合計','匯出包含與排除','起價標示','報價期限','服務區域與里程','預約工作天','取消與退款約定','複製保留條件','阻擋空白聯絡方式'];
const counts=tasks.map(()=>[0,0]),log=[];
async function check(id,t,i){
 data.clear();downloads.length=0;
 const {click,change,input,submit,panel,get}=start(),page=p=>click({page:p}),act=action=>click({action}),out=k=>get('guideView#'+k).innerHTML;
 const county=counties[(i*7+t)%22],cost=1500+i*37+t,price=String(cost),money=n=>'NT$'+n.toLocaleString('zh-TW'),stamp='2026-12-'+String(1+i%15).padStart(2,'0');
 const fee={facility:county+'測試館'+id,type:['冰存','禮廳','火化','其他'][i%4],amount:price,note:'第 '+i+' 場',checkedOn:stamp,source:'館方公告編號'+id};
 const f={name:'模擬業者'+id,permit:'模擬'+id,county,title:'測試方案'+id,price,contact:'測試聯絡'+i,includes:'含接運'+i,excludes:'場租另計'+i,priceKind:'起價',until:'2027-03-'+String(i+1).padStart(2,'0'),area:county+'內'+(i+10)+'公里',lead:String(i+1),cancel:'取消依第'+id+'項約定'};
 const role=t<10?['首次治喪','生前規劃','協助長輩','跨區家屬','家人分工'][i%5]:['小型禮儀社','跨區服務商','宗教禮儀','環保葬服務','多方案業者'][i%5];
 log.push([id,county,role,tasks[t],price]);
 if(t<10){
 // A separate household budget exercise for every user. Clear it before the targeted check.
 const roles=['transport','care','coffin','disposition','family','public','portrait','notice','spirit','seven','clothes','offer','flowers','media','music'];
 const cap=25000+id*31, bundle=id%5===1 || id%5===4;
 page('plan');input({id:'planLimit',value:String(cap)});
 let expected=0;
 for(let j=0;j<2+id%6;j++){
   const item=roles[(id+j*7)%roles.length],n=1000+(id*13+j*389)%18000;
   input({dataset:{amount:item},value:String(n)});
   if(bundle&&j===0)change({dataset:{feeStatus:item},value:'已含在契約或包套'});
   else expected+=n
 }
 assert.ok(out('guideTotal').includes('合計 '+money(expected)));
 assert.ok(out('guideTotal').includes((expected>cap?'超出預算 ':'預算餘額 ')+money(Math.abs(cap-expected))));
 log.at(-1).push(cap,expected);
 data.clear();
 return targeted(start());
 }
 return targeted({click,change,input,submit,panel,get});
 async function targeted({click,change,input,submit,panel,get}){
 const page=p=>click({page:p}),act=action=>click({action}),out=k=>get('guideView#'+k).innerHTML;
 if(t<4){
 page('rites');
 if(t===2)return ['公立規費','套餐拆項','平台估價','書面'].every(x=>panel.innerHTML.includes(x));
 if(t===3){let cards=out('riteResults').split('class="guide-rite"').slice(1);return cards.length===15&&cards.every(c=>c.includes('https://')&&c.includes('查詢 115/12/15'))}
 const [q,key]=(t===0?[['接體','transport'],['洗大體','care'],['往生室','transport'],['告別廳','family'],['相片','portrait']]:[['洗身室','care'],['司琴','music'],['15 吋','portrait'],['六尺花山','flowers'],['台中 冷氣','family']])[i%5];
 input({id:'riteSearch',value:q});return out('riteResults').includes('data-id="'+key+'"')
 }
 if(t<10){
 if(t!==7){page('rates');change({id:'guideCounty',value:county});submit('public',t===6?{...fee,amount:''}:fee)}
 if(t===4||t===5)submit('public',{...fee,note:t===5?fee.note.replaceAll(' ','  '):fee.note});
 if(t===6)submit('public',{...fee,amount:'0',facility:'免費館'});
 page('plan');
 if(t===7||t===9)input({dataset:{amount:'coffin'},value:price});
 if(t===7)change({dataset:{feeStatus:'coffin'},value:'已含在契約或包套'});
 if(t===8){act('download-plan');let x=await downloads.at(-1)?.text();return !!x&&x.includes(stamp)&&x.includes(fee.source)}
 const sum=out('guideTotal');
 if(t===6)return sum.includes('1 項待確認')&&sum.includes(fee.facility)&&!sum.includes('免費館');
 return sum.includes('合計 '+money(t===7?0:t===9?2*cost:cost))
 }
 page('vendor');submit('vendor',t===17?{...f,contact:'   '}:f);
 if(t===17)return get('guideView#msg').textContent.includes('請填完');
 if(t===16)act('copyOffer');
 act('download-vendor');let x=await downloads.at(-1).text();
 return [[f.includes,f.excludes,money(cost),county],[f.priceKind],[f.until],[f.area],[f.lead+' 個工作天'],[f.cancel],['副本',f.until,f.cancel,f.area]][t-10].every(k=>x.includes(k))
}}
(async()=>{
 for(let t=0;t<tasks.length;t++){
 for(let i=0;i<(t<10?500:25);i++){const ok=await check(log.length+1,t,i);counts[t][1]++;counts[t][0]+=Number(ok);log.at(-1).push(ok?'通過':'未通過')}
 console.log(tasks[t],counts[t].join('/'))
 }
 if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify({tasks,counts,log}));
})().catch(e=>{console.error(e);process.exitCode=1})
