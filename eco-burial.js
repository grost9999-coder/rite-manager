// The embedded directory is the archival source. Supplemental references below
// are kept separate so that a district offering is never assigned to every site.
const ECO_DATA=JSON.parse(document.getElementById('ecoDirectoryData').textContent);
const ECO_GOV_URL='https://www.gov.tw/News_Content_26_666371';
const ecoEscape=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const ECO_METHODS={
 tree:['樹葬','將處理後的骨灰安放在樹木周圍或綠地。園區的植栽與追思方式各有不同。'],
 sea:['海葬（水葬）','這裡指申請後在指定海域拋灑研磨過的骨灰。先確認申請資格、出海日期和港口。'],
 flower:['花葬','將處理後的骨灰安放在花草區。可先詢問園區是否開放、能否陪同。'],
 scatter:['灑葬','在指定陸地葬區依管理單位規定安放或撒放骨灰。'],
 plant:['植存','將處理過的骨灰安放在政府劃定的公墓外綠地。'],
 wall:['壁葬','將骨灰罐安放於牆面櫃位。申請前先確認期限及管理費。'],
 burial:['土葬','將遺體入棺後安葬於墓地。樹葬則是安放處理後的骨灰。先確認公墓是否開放新葬、設籍資格、墓基尺寸與使用期限。詢價時分開問墓基、挖掘、造墓和管理費。']
};
const ecoRefs=[
 ['臺北市','flower','陽明山第一公墓・臻善園','tree-02'],
 ['苗栗縣','flower scatter','竹南鎮'],
 ['雲林縣','flower','斗六市'],
 ['嘉義縣','flower tree','中埔鄉柚仔宅環保多元化葬區','tree-45','https://jpmso.jhongpu.cyhg.gov.tw/03/P03S03.aspx'],
 ['屏東縣','flower','屏東市'],
 ['屏東縣','flower wall','林邊鄉'],
 ['臺東縣','flower','臺東市'],
 ['臺東縣','flower','卑南鄉'],
 ['澎湖縣','flower','馬公市'],
 ['高雄市','scatter','高雄市灑葬資訊'],
 ['宜蘭縣','scatter','宜蘭縣灑葬資訊'],
 ['金門縣','scatter','金城公墓','tree-71'],
 ['臺南市','plant','臺南市植存資訊']
];
const ecoMid=['臺中市','彰化縣','南投縣','苗栗縣','雲林縣'];
const ecoAll=[...ECO_DATA.facilities,...ECO_DATA.seaServices].map(x=>{
 const r={...x,ways:[x.method]};
 if(x.id==='tree-28')r.phone='03-5851001';
 if(x.id==='tree-52'){r.name='萬巒鄉生命紀念園區樹葬區';r.phone=''}
 if(x.id==='plant-03')r.name='新竹市植存園區';
 if(x.id==='tree-02')r.ways=[];
 if(x.method==='sea'){
  r.note='曾列有海葬服務。請向承辦窗口確認最新場次及資格。';
  if(ecoMid.includes(x.county)){
   r.note='115 年中彰投苗雲聯合海葬由臺中港出海。該年度公告場次已過，請另洽新梯次。';
   r.extra='https://civil.yunlin.gov.tw/News_Content.aspx?n=804&s=581950'
  }
  if(x.county==='基隆市'){
   r.extra='https://www.klms.klcg.gov.tw/tw/klms/1706-324764.html';
   r.note='請查基隆市 116 年度聯合海葬公告確認報名及名額。'
  }
 }
 return r
});
for(const [county,ways,name,id,source=ECO_GOV_URL] of ecoRefs){
 const row=id&&ecoAll.find(r=>r.id===id&&r.county===county);
 if(row){row.ways=[...new Set([...row.ways,...ways.split(' ')])];row.extra=source}
 else ecoAll.push({county,ways:ways.split(' '),name,kind:'area',sourceUrl:source})
}
const ecoNorm=s=>s.replaceAll('台','臺').replaceAll('水葬','海葬').replaceAll('撒葬','灑葬').replaceAll('樹木葬','樹葬').replace(/[\s-]/g,'');
function renderEcoBurial(initial){
 const get=id=>document.getElementById(id);
 const place=get('ecoCounty'),method=get('ecoMethod'),word=get('ecoKeyword'),box=get('ecoResults'),count=get('ecoCount');
 if(!box||!method||!place||!word)return;
 const counties=[...new Set(ecoAll.map(x=>x.county))].sort((a,b)=>a.localeCompare(b,'zh-TW'));
 if(!place.dataset.ready){
  const opt=(k,v)=>'<option value="'+ecoEscape(k)+'">'+ecoEscape(v)+'</option>';
  place.innerHTML=opt('all','全台灣')+counties.map(c=>opt(c,c)).join('');
  method.innerHTML=opt('all','所有方式')+Object.entries(ECO_METHODS).map(([k,v])=>opt(k,v[0])).join('');
  place.dataset.ready='1';
  for(const input of [place,method,word])input.addEventListener(input===word?'input':'change',()=>renderEcoBurial());
 }
 if(counties.includes(initial)){place.value=initial;method.value='all';word.value=''}
 const c=place.value||'all',m=method.value||'all',q=ecoNorm(word.value||'');
 const methods=ECO_METHODS[m],burial=m==='burial'||(m==='all'&&['木葬','木棺','土葬','木棺土葬'].includes(q));
 const matched=ecoAll.filter(r=>(c==='all'||r.county===c)&&(m==='all'||r.ways.includes(m))&&
  (!q||ecoNorm([r.county,r.name,r.address,r.phone,...r.ways.map(w=>ECO_METHODS[w][0])].join(' ')).includes(q)));
 const available=[...new Set(matched.map(x=>x.county))];
 const link=(href,title)=>'<a rel="external noreferrer" href="'+ecoEscape(href)+'">'+title+'</a>';
 const action=(key,title)=>'<button class="secondary" type="button" data-eco="'+key+'">'+ecoEscape(title)+'</button>';
 const summary=burial?ECO_METHODS.burial[1]:methods?methods[1]:'';
 const picks=c==='all'&&m==='all'&&!q?'':c==='all'?available.map(v=>action('county',v)).join(''):[...new Set(ecoAll.filter(r=>r.county===c).flatMap(r=>r.ways))].map(k=>action(k,ECO_METHODS[k][0])).join('');
 count.textContent=burial?(c==='all'?'全台':ecoEscape(c))+' · 土葬申請與費用說明':c==='all'?'查到 '+available.length+' 個縣市，點縣市縮小範圍':c+' · '+matched.length+' 筆相關資料';
 const pickPlan=c!=='all'&&methods?action('allCounty','全台找同類'):'';
 const details=matched.map(r=>{
  const area=r.kind==='area',sea=r.method==='sea';
  const phone=r.phone?.split(/[#*轉、, ]/)[0].replace(/-/g,'');
  const tel=/^0\d{8,9}$/.test(phone)?'<a href="tel:'+phone+'">'+ecoEscape(r.phone)+'</a>':ecoEscape(r.phone);
  const map=r.address?link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(r.address.includes('地號')?r.county+' '+r.name:r.address),ecoEscape(r.address)+' · Google 地圖'):'';
  const note=area?'政府列有此服務，請洽當地公所確認受理園區。':r.note||'';
  const choose=r.ways.filter(k=>m==='all'||m===k).map(k=>'<button class="secondary" data-eco="site" data-place="'+r.county+'" data-id="'+(r.id||"")+'" data-way="'+k+'">記入規劃 · '+ECO_METHODS[k][0]+'</button>').join('');
  return '<article class="eco-card" '+(area?'data-area="true"':'data-eco-id="'+r.id+'"')+'><small>'+ecoEscape(r.county)+' · '+r.ways.map(k=>ECO_METHODS[k][0]).join('、')+(area?' · 地區資訊':sea?' · 申辦窗口':'')+'</small><h3>'+ecoEscape(r.name)+'</h3>'+
    (r.address?'<p>'+map+'</p>':'')+(globalThis.ecoSiteRate?.(r)||'')+(tel?'<p>'+tel+'</p>':'')+(note?'<p>'+ecoEscape(note)+'</p>':'')+
    '<details><summary>查來源與規劃</summary>'+(r.sourceDate?'名錄 '+ecoEscape(r.sourceDate)+'　':'')+link(r.sourceUrl,'政府資料')+(r.extra?'　'+link(r.extra,'補充公告'):'')+'<div class="guide-actions">'+choose+'</div></details></article>'
 }).join('');
 const burialInfo=(c==='all'||c==='嘉義縣')&&(!q||['木葬','木棺','木棺土葬'].includes(q)||'嘉義縣太保市善德紀念園區公墓土葬'.includes(q))
  ?'<div class="eco-options"><h3>嘉義縣太保市 · 善德紀念園區</h3><p>墓基埋葬須提出申請，繳費並取得許可後再安葬。可用墓基與費用請向太保市公所確認。</p><div class="guide-actions">'+link('https://tbstmp.cyhg.gov.tw/03/P03S02.aspx?OP=4','墓基申請流程')+link('tel:053711106','太保市公所 05-3711106')+'</div></div>'
  :'<p>尚未收錄符合條件的土葬墓地。可向墓地所在地的鄉鎮市區公所詢問新葬申請。</p>';
 box.innerHTML='<div class="eco-options">'+(summary?'<p>'+summary+'</p>':'')+'<div class="guide-actions">'+(burial?action('tree','查看樹葬')+action('coffin','記下土葬意願'):picks)+pickPlan+action('reset','清除篩選')+'</div></div>'+
 (burial?burialInfo:c==='all'&&m==='all'&&!q?'<details class="eco-options"><summary>展開全台名錄</summary><div class="eco-results">'+details+'</div></details>':details||'<p>尚未查到相符公告。可改查全台，或直接洽公所確認。</p>');
 box.onclick=e=>{
  const button=e.target.closest('button[data-eco]');if(!button)return;
  const {eco,id,way,place:locationName}=button.dataset;
  if(eco==='reset'){place.value=method.value='all';word.value=''}
  else if(eco==='allCounty'){place.value='all';word.value=''}
  else if(eco==='county')place.value=button.textContent;
  else if(ECO_METHODS[eco]){method.value=eco;word.value=''}
  else {
   const site=ecoAll.find(r=>r.id&&r.id===id&&r.kind==='facility');
   const label=eco==='coffin'?'土葬（先洽公墓確認）':ECO_METHODS[way||m][0];
   const chosen=site?.county||locationName||(c==='all'?'':c);
   box.dispatchEvent(new CustomEvent('ecoChoice',{bubbles:true,detail:[chosen,label,site?.name].filter(Boolean).join(' · ')}));return
  }
  renderEcoBurial()
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>renderEcoBurial());
else renderEcoBurial();
