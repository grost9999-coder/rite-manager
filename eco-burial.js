// eco-burial.js - 全台環保葬方式及園區查詢
// 地點彙整自內政部《我國實施環保葬法之地點及執行成效》（114年12月）；政策與費用以最新政府公告為準。
const ECO_METHODS = {
  tree:   { label: "樹葬", desc: "公墓內，骨灰埋入土中，上方植樹或埋在樹根周圍，不立碑、不造墳" },
  flower: { label: "花葬", desc: "做法同樹葬，上方種花。花葬園區比樹葬少，需先確認該園區當下有無開放" },
  scatter:{ label: "灑葬", desc: "公墓內骨灰拋灑或淺埋，再覆土、花瓣" },
  plant:  { label: "植存", desc: "公墓外政府劃定區，骨灰倒入土中覆土、花瓣" },
  sea:    { label: "海葬（水葬）", desc: "搭船到劃定海域拋灑骨灰。12 縣市有辦，多為聯合海葬，需預約場次" }
};

const ECO_COUNTIES = [
  { county: "臺北市", methods: ["tree","flower","scatter","sea"], sites: ["富德公墓 詠愛園、落羽之丘 02-22391590 文山區木柵路五段190號", "陽明山第一公墓 臻善園（花葬） 02-28922690 北投區泉源路220號"], fee: "樹葬、花葬、海葬免費，符合資格可申請多元環保葬獎勵金 1 萬或 2 萬元", note: "海葬聯合辦理，出海點為基隆碧砂漁港" },
  { county: "新北市", methods: ["tree","flower","scatter","plant","sea"], sites: ["新店四十份公墓 02-22178433 新店區翠峰路102號", "金山環保生命園區（植存） 02-22571207#128 金山區三界里半嶺4-2號", "三芝櫻花生命園區（植存） 02-22571207#128 三芝區圓山里八連溪頭25-2號"], fee: "四十份免費，符合資格可申請環保葬鼓勵金 7 千至 2 萬元", note: "植存為公墓外園區，骨灰植存後不可要求挖出返還" },
  { county: "桃園市", methods: ["tree","scatter","sea"], sites: ["楊梅 桂花園、楊梅園 03-4783683#118 楊梅區中山南路800巷41號", "蘆竹 追思園 03-3520000#405 蘆竹區興化路300號", "龍潭 龍園 03-4793070#1120 龍潭區楊銅路2段325巷200號", "大園 安祥園 03-3867703#107 大園區中華路259號"], fee: "市民樹葬免費，外縣市 5,000 元，海葬免費", note: "海葬每年 5 月擇海象佳日期辦 1 場，1 至 4/15 報名" },
  { county: "臺中市", methods: ["tree","flower","scatter","sea"], sites: ["大坑 第三十公墓 歸思園 04-24624375 北屯區東山路", "神岡 第一公墓 崇璞園 04-25631345 神岡區神清路344-1號", "大雅 楓愛園 04-25650089 大雅區上楓段1608地號", "另有清水、大甲、沙鹿、大肚、太平共 8 處"], fee: "依各園區公告，辦理前洽生命禮儀管理處確認", note: "海葬聯合辦理，出海點為台中梧棲漁港" },
  { county: "臺南市", methods: ["tree","flower","scatter","plant","sea"], sites: ["大內 骨灰植存專區 06-5765005 大內段2759、164-1地號", "仁德 生命紀念園區環保葬專區 06-2661186 仁德區中洲路225號"], fee: "依園區公告", note: "海葬為民眾自辦補助，115 年起全年可申請，每位 15,000 元，骨灰暫存 1 個月免費" },
  { county: "高雄市", methods: ["tree","flower","scatter","sea"], sites: ["旗山 多元化葬法生命園區 景福堂 07-6628467 旗山區南寮巷1-1號", "燕巢 深水山 璞園 07-6152424 燕巢區深水路4巷67號", "杉林 生命紀念館樹葬區 07-6774749 杉林區合森巷128-2號"], fee: "依園區公告", note: "樹葬區一年後輪葬使用，現場不得舉行祭拜儀式、設紀念標誌、燒金紙" },
  { county: "基隆市", methods: ["tree","scatter"], sites: ["南榮公墓 環保樹葬園區 崇璞園 02-24282116 仁愛區南榮路509巷2號"], fee: "依園區公告", note: "無市府聯合海葬，需跨縣市參加北北桃聯合海葬" },
  { county: "新竹市", methods: ["tree","scatter","plant"], sites: ["樹葬園區 詠生樹 03-5220179 生命紀念園區羽化館前方", "植存園區 懷思園 03-5220179#107 香山區延壽段491-6地號"], fee: "依園區公告", note: "植存為公墓外園區" },
  { county: "嘉義市", methods: ["tree","scatter"], sites: ["殯葬管理所樹葬區 璞真園、如意園 05-2891404 嘉義縣水上鄉牛稠埔100-13號"], fee: "依園區公告", note: "園區位於嘉義縣水上鄉" },
  { county: "新竹縣", methods: ["tree","scatter"], sites: ["五峰鄉 竹林村第三公墓環保葬區 03-5851001#301 五峰鄉竹林段872地號"], fee: "依園區公告", note: "無縣府聯合海葬" },
  { county: "苗栗縣", methods: ["tree","flower","scatter","sea"], sites: ["竹南鎮 第三公墓 普覺堂多元葬法區 037-584343 竹南鎮和興路2號"], fee: "竹南鎮民免費，非鎮民依公告", note: "海葬為中彰投苗雲聯合辦理，台中梧棲漁港出海" },
  { county: "彰化縣", methods: ["tree","flower","scatter","sea"], sites: ["埔心鄉 新館第五公墓環保葬區 04-8296249#28 埔心鄉新舘路247巷100號", "社頭鄉 生命園區璞園樹葬區 04-8720481 社頭鄉水源路9號", "另有埔鹽、和美、溪湖共 5 處"], fee: "依各鄉鎮公所公告", note: "海葬為中彰投苗雲聯合辦理" },
  { county: "南投縣", methods: ["tree","scatter","sea"], sites: ["鹿谷鄉 第一示範公墓 049-2755313 鹿谷鄉中正路一段236巷3號", "草屯鎮 嘉老山示範公墓樹葬專區 049-2338161#105 草屯鎮茄荖山段318地號", "另有集集、埔里共 4 處"], fee: "依各鄉鎮公所公告", note: "海葬為中彰投苗雲聯合辦理" },
  { county: "雲林縣", methods: ["tree","flower","scatter","sea"], sites: ["斗六市 九老爺追思生命園區 05-5336582 斗六市永興路53巷51號", "大埤鄉 下崙公墓 05-5914490 大埤鄉尚義村頂巷1-15號", "東勢鄉 四美生命紀念園區 05-6991524#51 東勢鄉四美路300號"], fee: "斗六市民 4,000 元，非市民 8,000 元，其他園區依公告", note: "海葬為中彰投苗雲聯合辦理" },
  { county: "嘉義縣", methods: ["tree","flower","scatter"], sites: ["中埔鄉 柚仔宅環保多元化葬區 05-2533321#261 中埔鄉同仁村柚仔宅78-7號", "溪口鄉 第十公墓 05-2695950#29 溪口鄉游厝段", "阿里山鄉 樂野公墓 05-2562547#142 阿里山鄉樂野段183地號"], fee: "依各鄉公所公告", note: "無縣府聯合海葬" },
  { county: "屏東縣", methods: ["tree","flower","scatter"], sites: ["屏東市 歸園納骨塔環保葬區 08-7391465 九如鄉九如路一段青園巷103號", "長治鄉 第一公墓環保多元葬區 08-7368215 長治鄉香楊路136號", "另有林邊、九如、麟洛、內埔、萬巒、竹田、獅子等共 11 處"], fee: "依各鄉鎮市公所公告", note: "無縣府聯合海葬" },
  { county: "宜蘭縣", methods: ["tree","flower","scatter"], sites: ["員山福園 03-9220433#17 員山鄉湖東村蜊埤路27號", "頭城 百合陵園環保自然葬園區 03-9778758 頭城鎮更新路112-20號", "另有礁溪櫻花陵園、大同寒溪共 4 處"], fee: "依園區公告，頭城花葬灑葬區 2,500 元", note: "無縣府聯合海葬" },
  { county: "花蓮縣", methods: ["tree","flower","scatter","plant","sea"], sites: ["鳳林鎮 骨灰拋灑植存區 03-8762771#169 鳳林鎮民權路21巷26號", "吉安鄉 慈雲山懷恩園區環保植葬區 03-8523126#151 吉安鄉吉安路2段116號", "另有新城、玉里共 4 處"], fee: "依園區公告", note: "海葬為民眾自辦，符合資格者免費，其他縣市 5,000 元" },
  { county: "臺東縣", methods: ["tree","flower","scatter","sea"], sites: ["臺東市 生命紀念園區樹葬區 089-230016 民航路200巷150號", "卑南鄉 初鹿公墓 朝安堂多元化葬區 089-572320 卑南鄉梅園路朝安11巷1號", "另有太麻里、達仁共 4 處"], fee: "依園區公告", note: "海葬為民眾自辦，穴位按編碼順序使用，不得自行挑位" },
  { county: "澎湖縣", methods: ["tree","scatter"], sites: ["馬公市 懷恩堂生命紀念園區 06-9272173#103 馬公市興仁里199號", "西嶼鄉 第五公墓樹葬園區 0919612509 西嶼鄉池東村205-3號"], fee: "依園區公告", note: "無縣府聯合海葬" },
  { county: "金門縣", methods: ["tree","scatter"], sites: ["金城公墓 樹葬及灑葬區 082-311753 金寧鄉盤果路230號"], fee: "依園區公告", note: "無縣府聯合海葬" },
  { county: "連江縣", methods: ["tree","scatter"], sites: ["南竿鄉 生命紀念園區 0836-22757 南竿鄉清水村112號"], fee: "依園區公告", note: "無縣府聯合海葬" }
];

function renderEcoBurial() {
  const countySel = document.getElementById("ecoCounty");
  const methodSel = document.getElementById("ecoMethod");
  const keyword = document.getElementById("ecoKeyword");
  const box = document.getElementById("ecoResults");
  const count = document.getElementById("ecoCount");
  if (!countySel || !methodSel || !keyword || !box) return;
  if (!countySel.dataset.ready) {
    countySel.innerHTML = '<option value="all">全台灣</option>' + ECO_COUNTIES.map(c => `<option value="${c.county}">${c.county}</option>`).join("");
    methodSel.innerHTML = '<option value="all">所有葬法</option>' + Object.entries(ECO_METHODS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("");
    countySel.dataset.ready = 'true';
    countySel.addEventListener('change', renderEcoBurial);
    methodSel.addEventListener('change', renderEcoBurial);
    keyword.addEventListener('input', renderEcoBurial);
  }
  const term = keyword.value.trim().toLocaleLowerCase();
  const list = ECO_COUNTIES.filter(c =>
    (countySel.value === "all" || c.county === countySel.value) &&
    (methodSel.value === "all" || c.methods.includes(methodSel.value)) &&
    (!term || [c.county, c.sites.join(' '), c.fee, c.note].join(' ').toLocaleLowerCase().includes(term))
  );
  if (count) count.textContent = `找到 ${list.length} 個縣市／地區選項`;
  if (!list.length) {
    box.innerHTML = '<p class="eco-empty">沒有符合條件的資料。可清除關鍵字，或改選其他葬法／縣市。</p>';
    return;
  }
  box.innerHTML = list.map(c => {
    const tags = c.methods.map(m => `<span class="eco-tag">${ECO_METHODS[m].label}</span>`).join('');
    const places = c.sites.map(site => {
      const phoneMatch = site.match(/(?:0\d{1,2}|0\d{3})[-\d#]+/);
      const phone = phoneMatch ? phoneMatch[0] : '';
      const title = phone ? site.replace(phone, '').trim() : site;
      const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.county + ' ' + site)}`;
      return `<li><span>${title}</span>${phone ? ` <a href="tel:${phone.replace(/[^\d+]/g, '')}">${phone}</a>` : ''} <a href="${map}" target="_blank" rel="noopener noreferrer">地圖</a></li>`;
    }).join('');
    return `<article class="eco-card"><div class="eco-card-head"><div><p class="eco-kicker">${c.county}</p><h3>${c.county}環保葬選項</h3></div><div class="eco-tags">${tags}</div></div>
      <p class="eco-label"><b>可洽詢葬法</b></p><p class="eco-method-note">${methodSel.value !== 'all' ? ECO_METHODS[methodSel.value].desc : '實際可申辦方式依各園區及管理機關公告為準。'}</p>
      <p class="eco-label"><b>${methodSel.value === 'sea' ? '縣內環保葬園區（非海葬出海點）' : '園區與聯絡方式'}</b></p><ul class="eco-sites">${places}</ul>
      <p><b>費用／補助概況：</b>${c.fee}</p><p><b>申辦提醒：</b>${c.note}${methodSel.value === 'sea' ? ' 海葬出海港口、梯次及申請資格請向縣市殯葬管理機關確認。' : ''}</p>
      <a class="eco-official" href="https://mort.moi.gov.tw/#/GreenFuneral/?type=3" target="_blank" rel="noopener noreferrer">前往內政部全國殯葬資訊入口網查最新資料</a></article>`;
  }).join('');
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderEcoBurial);
else renderEcoBurial();
