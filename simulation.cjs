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

const names=['按順序勾選並隱藏已完成事項','輸入服務金額自動計入','同一場次規費重送不重算','待詢價逐項列出','地名與塔名逆序搜尋','找不到場館後重設篩選','分開保存兩家評價','擋下告別後才定稿的訃聞','保留契約內含項目且免重計','跨週末印刷配送試算','匯出有包含與另計的報價','兩方案並存與切換','複製已存方案作新報價','刪除本機方案','空白字元欄位提示'];
const counties=['嘉義縣','嘉義市','雲林縣','新北市','臺中市','臺南市','臺北市','高雄市','彰化縣','新竹市'];
async function test(t,i){
 data.clear(); downloads.length=0;
 const {click,change,input,submit,panel,get}=start();
 const page=p=>click({page:p}),act=(action,id)=>click({action,id}),out=id=>get('guideView#'+id).innerHTML;
 const n=1000+i*37,price=String(n),amt='NT$'+n.toLocaleString('zh-TW'),county=counties[i%10];
 const form={name:'測試'+i,permit:'測字'+i,county,title:'方案甲'+i,price,contact:'測試'+i,includes:'接運'+i,excludes:'規費'+i};
 const fee={facility:'場館'+i,type:'冰存',amount:price,note:'場次'+i};
 if(t>=10){page('vendor');if(t!==14)submit('vendor',form)}
 switch(t){
 case 0:{page('steps');let key=['proof','existing','arrange','registry'][i%4];change({dataset:{step:key},checked:true});act('pending');return !panel.innerHTML.includes('data-step="'+key+'"')&&panel.innerHTML.includes('data-step=')}
 case 1:page('plan');input({dataset:{amount:'coffin'},value:price});return out('guideTotal').includes(amt);
 case 2:page('rates');change({id:'guideCounty',value:county});submit('public',fee);submit('public',fee);page('plan');return out('guideTotal').includes(amt);
 case 3:page('rates');submit('public',{...fee,amount:''});page('plan');return out('guideTotal').includes(fee.facility)&&out('guideTotal').includes('1 項待確認');
 case 4:{page('lookup');let name=i%2?'嘉雲寶塔':'慈雲寶塔';input({id:'term',value:name+[' 水上',' 嘉義縣','，水上鄉',' 南鄉村'][i%4]});return out('found').includes(name)}
 case 5:page('lookup');input({id:'term',value:'不存在測試'+i});act('resetSearch');return out('found').includes('237 筆');
 case 6:page('reviews');submit('feedback',{company:'甲社'+i,feedback:'甲留言'+i});act('newDraft');submit('feedback',{company:'乙社'+i,feedback:'乙留言'+i});act('openDraft','1');return panel.innerHTML.includes('甲留言'+i)&&panel.innerHTML.includes('乙社'+i);
 case 7:page('order');submit('proof',{format:'紙本',when:'2026-12-20T10:00',ok:'2026-12-21',make:'3',ship:'1',qty:price});return out('proof').includes('定稿日晚於告別日')&&!out('proof').includes('敬告親友');
 case 8:page('plan');change({dataset:{item:'coffin'},checked:true});input({dataset:{amount:'coffin'},value:price});change({dataset:{feeStatus:'coffin'},value:'已含在契約或包套'});return out('guideTotal').includes('合計 NT$0')&&out('guideTotal').includes('0 項待確認');
 case 9:page('order');submit('proof',{format:'紙本',when:'2026-12-24T10:00',ok:'2026-12-18',make:'2',ship:'1',qty:price});return out('proof').includes('2026-12-23')&&out('proof').includes(price+' 份');
 case 10:act('download-vendor');let s=await downloads.at(-1).text();return [form.includes,form.excludes,amt,county].every(x=>s.includes(x));
 case 11:act('newDraft');submit('vendor',{...form,title:'方案乙'+i,price:'50000'});act('openDraft','1');return panel.innerHTML.includes(amt)&&panel.innerHTML.includes('方案乙'+i);
 case 12:act('copyOffer');return panel.innerHTML.includes('（副本）')&&panel.innerHTML.includes(amt);
 case 13:act('removeOffer');page('vendor');return !panel.innerHTML.includes(form.title);
 case 14:submit('vendor',{...form,contact:'  '});return get('guideView#msg').textContent.includes('請填完');
 }
}
(async()=>{for(let t=0;t<names.length;t++){let ok=0;for(let i=0;i<100;i++)if(await test(t,i))ok++;console.log(t+1,names[t],ok)}})().catch(e=>{console.error(e);process.exitCode=1})

