const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const app=new vm.Script(script.replace('  Object.assign(pages,override);','globalThis.pilotTest={shops,pilotAreas,searchPilot,liveAd,seats,canInvite,canList,sectors,tiers,reset(){pilot=pilotDefault()},current(){return pilot}};Object.assign(pages,override);'));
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
const api=context.pilotTest;
return {panel,click,change,input,submit,get,api};
}
const m=start();
const {shops,pilotAreas,searchPilot,liveAd,seats,canInvite,canList,sectors,tiers,reset,current}=m.api;
let seed=721;function rnd(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
const counts={local:0,extended:0,noLocal:0,noBudget:0,localCompare:0,extendedCompare:0,largeFamily:0,wait:0,blocked:0,expired:0};
const logs=[];
const page=()=>m.click({page:'pilot'}),act=(pilot,i=0)=>m.click({pilot,i:String(i)});
for(let i=0;i<50000;i++){
 const area=pilotAreas[rnd(22)],cat=rnd(9),people=1+rnd(7);
 const cap=Math.round([38000,50000,1200,900,2500,6000,3500,5000,8000][cat]*(8+rnd(15))/10);
 const local=searchPilot(area,cat,cap),any=searchPilot(area,cat,cap,true);
 const present=searchPilot(area,cat,null);
 assert.ok(any.every(x=>x.price<=cap&&!x.wait&&x.cat===cat));
 assert.ok(local.every(x=>x.area===area));
 assert.ok(local.length<=any.length);
 counts.local+=+!!local.length;counts.extended+=+!!any.length;
 counts.localCompare+=+(local.length>=2);counts.extendedCompare+=+(any.length>=2);
 counts.noLocal+=+!present.length;counts.noBudget+=+!any.length;
 counts.largeFamily+=+(people>5);
 if(i%250===0){
   reset();page();m.change({id:'pArea',value:area});m.change({id:'pCat',value:sectors[cat]});
   m.submit('pBudget',{cap:String(cap)});assert.ok(m.panel.innerHTML.includes('符合 '+local.length+' 筆'));
   act('all');assert.ok(m.panel.innerHTML.includes('符合 '+any.length+' 筆'));
   for(let x of any.slice(0,4))act('pin',x.id);
   assert.equal(current().pins.length,Math.min(3,any.length));
   act('tab',2);for(let j=1;j<people;j++)act('invite');
   assert.equal(current().group,Math.min(people,5));
   m.submit('split',{amount:String(cap),people:String(people)});assert.ok(m.get('guideView#splitResult').textContent.includes('人各'));
   logs.push([i+1,area,sectors[cat],cap,people,local.length,any.length,(!any.length?'全台仍無符合預算的示例，需保留實際名錄入口':!local.length?'須確認跨區服務及交通費':local.length===1?'本區僅一筆，需更多可比較的方案':'可比較本區方案，需核對另計費用')+(people>5?'。超過五人可獨立設定分攤人數':'')])
 }
}
for(const x of shops){
 reset();page();act('tab',1);m.change({id:'pArea',value:x.area});m.change({id:'pCat',value:sectors[x.cat]});
 act('apply');assert.equal(current().applied.wait,Math.max(0,shops.filter(r=>r.area===x.area&&r.cat===x.cat).length+1-seats[x.cat]));
 const n=1+rnd(8);for(let j=0;j<n;j++)act('sample');
 assert.equal(current().slots.length,Math.min(n,3));counts.blocked+=+(n>3);
 m.change({id:'pTier',value:'1'});for(let j=3;j<n;j++)act('sample');
 assert.equal(current().slots.length,n);
 m.change({id:'pTier',value:'0'});assert.equal(current().slots.length,n);
 for(let t=0;t<4;t++){assert.equal(canList(tiers[t][2],t),false);assert.equal(canList(tiers[t][2]-1,t),true)}
 counts.wait+=+(x.wait>0);counts.expired+=+(!x.wait&&x.age>=90);
 assert.equal(liveAd({...x,age:0},89),!x.wait);assert.equal(liveAd({...x,age:0},90),false);
 m.change({id:'pDay',value:'90 天'});assert.ok(m.panel.innerHTML.includes(current().applied.wait?'候補第':'廣告已到期'));
 act('remove',0);assert.equal(current().slots.length,n-1);act('cancel');assert.ok(!current().applied);
}
console.log(counts);
if(process.argv.includes('--csv'))fs.writeFileSync('sample200.csv','\uFEFF'+[['情境編號','地區','類別','假設預算','家庭人數','本區筆數','含外縣市筆數','規則推演的建議（非真人）'],...logs].map(a=>a.join(',')).join('\n')+'\n');
