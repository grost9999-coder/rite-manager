// Facility-level national eco-burial directory.
// The app embeds eco-burial-sites.json as <script id="ecoDirectoryData" type="application/json">.
const ECO_DATA = JSON.parse(document.getElementById('ecoDirectoryData').textContent);
const ECO_METHODS = {
  tree: { label: "樹葬", desc: "內政部114年12月報告的公墓內骨灰樹葬名錄。名錄分類依中央報告表格，個別園區現行受理葬法仍請向管理單位確認。" },
  flower: { label: "花葬", desc: "花葬資訊目前由官方縣市彙整頁面說明，中央逐筆名錄未逐園區標示花葬，避免誤配園區，請查地方主管機關資訊。" },
  scatter: { label: "灑葬", desc: "灑葬資訊目前由官方縣市彙整頁面說明，中央逐筆名錄未逐園區標示灑葬，避免誤配園區，請查地方主管機關資訊。" },
  plant: { label: "植存", desc: "內政部114年12月報告列出的公墓外（非公墓用地）骨灰植存地點。" },
  sea: { label: "海葬", desc: "縣市海葬服務範圍，不是陸上園區或固定出海港口；申請資格、梯次、費用與港口請向地方主管機關確認。" }
};
const ECO_GOV_URL = "https://www.gov.tw/News_Content_26_666371";
const ECO_MOI_URL = "https://mort.moi.gov.tw/#/GreenFuneral/?type=3";
const ecoEscape = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const ecoAll = [...ECO_DATA.facilities, ...ECO_DATA.seaServices];

function renderEcoBurial() {
  const countySel = document.getElementById("ecoCounty");
  const methodSel = document.getElementById("ecoMethod");
  const keyword = document.getElementById("ecoKeyword");
  const box = document.getElementById("ecoResults");
  const count = document.getElementById("ecoCount");
  if (!countySel || !methodSel || !keyword || !box) return;
  if (!countySel.dataset.ready) {
    const counties = [...new Set(ecoAll.map(row => row.county))].sort((a,b) => a.localeCompare(b, "zh-TW"));
    countySel.innerHTML = '<option value="all">全台灣</option>' + counties.map(c => `<option value="${ecoEscape(c)}">${ecoEscape(c)}</option>`).join("");
    methodSel.innerHTML = '<option value="all">所有葬法／服務</option>' + Object.entries(ECO_METHODS).map(([key, value]) => `<option value="${key}">${ecoEscape(value.label)}</option>`).join("");
    countySel.dataset.ready = "true";
    countySel.addEventListener("change", renderEcoBurial);
    methodSel.addEventListener("change", renderEcoBurial);
    keyword.addEventListener("input", renderEcoBurial);
  }
  const term = keyword.value.trim().toLocaleLowerCase();
  const selectedMethod = methodSel.value || "all";
  const list = ecoAll.filter(row =>
    (countySel.value === "all" || !countySel.value || row.county === countySel.value) &&
    (selectedMethod === "all" || row.method === selectedMethod) &&
    (!term || [row.county,row.name,row.address,row.phone,row.sourceName,row.note,row.sourceSection].join(" ").toLocaleLowerCase().includes(term))
  );
  const facilityCount = list.filter(row => row.kind === "facility").length;
  const seaCount = list.filter(row => row.kind === "countyService").length;
  if (count) count.textContent = selectedMethod === "all"
    ? `找到 ${facilityCount} 處逐筆設施、${seaCount} 筆海葬縣市服務（海葬服務不是陸上園區）。全台名錄共 ${ECO_DATA.facilities.filter(x => x.method === "tree").length} 處樹葬、${ECO_DATA.facilities.filter(x => x.method === "plant").length} 處植存。`
    : selectedMethod === "sea"
      ? `找到 ${seaCount} 筆縣市海葬服務（非實體園區）。`
      : `找到 ${facilityCount} 處逐筆設施。`;
  if (!list.length) {
    const extra = ["flower","scatter"].includes(selectedMethod)
      ? `<p>目前中央官方資料未逐園區標示${ecoEscape(ECO_METHODS[selectedMethod].label)}，因此不把縣市層級資料錯當成園區名錄。</p><a href="${ECO_GOV_URL}" target="_blank" rel="noopener noreferrer">查看政府各縣市環保葬資訊</a>`
      : "";
    box.innerHTML = `<p class="eco-empty">沒有符合條件的逐筆資料。可清除關鍵字或改選葬法／縣市。${extra}</p>`;
    return;
  }
  box.innerHTML = list.map(row => {
    const service = row.kind === "countyService";
    const method = ECO_METHODS[row.method];
    const mapQuery = [row.county,row.name,row.address].filter(Boolean).join(" ");
    const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
    const phoneNumbers = [...String(row.phone || "").matchAll(/(?:0\d{1,3}[- ]?\d{6,9})/g)].map(m => m[0].replace(/\s/g,""));
    const phoneLinks = phoneNumbers.length ? phoneNumbers.map((phone,i) => `<a href="tel:${phone.replace(/[^\d+]/g,"")}">${i ? "撥打分機／第二窗口" : "撥打電話"}</a>`).join("　") : "";
    const location = row.address ? `<p><b>地址：</b>${ecoEscape(row.address)}</p>` : `<p><b>服務範圍：</b>${ecoEscape(row.county)}（官方資料未列固定出海地址；依該年度場次公告）</p>`;
    const historical = row.historicalUseCount == null ? "" : `<p><b>累計辦理：</b>${Number(row.historicalUseCount).toLocaleString("zh-TW")} 位（截至114年12月，非即時名額）</p>`;
    const opened = row.openedYear ? `<p><b>啟用資料：</b>${ecoEscape(row.openedYear)}（依來源原記載）</p>` : "";
    const phone = row.phone ? `<p><b>聯絡電話：</b>${ecoEscape(row.phone)} ${phoneLinks}</p>` : `<p><b>聯絡電話：</b>請由官方來源頁查詢最新窗口。</p>`;
    const note = row.note ? `<p class="eco-method-note">${ecoEscape(row.note)}</p>` : "";
    return `<article class="eco-card" data-eco-id="${ecoEscape(row.id)}"><div class="eco-card-head"><div><p class="eco-kicker">${ecoEscape(row.county)} · ${service ? "海葬服務縣市" : method.label + "逐筆地點"}</p><h3>${ecoEscape(row.name)}</h3></div><div class="eco-tags"><span class="eco-tag">${ecoEscape(method.label)}</span>${service ? '<span class="eco-tag">非陸上園區</span>' : ""}</div></div>
      ${location}${phone}${opened}${historical}${note}
      <p class="eco-source-date"><b>來源資料日期：</b>${ecoEscape(row.sourceDate)} · <b>最後核對：</b>${ecoEscape(row.lastVerified)}</p>
      ${row.address ? `<a href="${ecoEscape(mapUrl)}" target="_blank" rel="noopener noreferrer">開啟地圖</a>　` : ""}<a class="eco-official" href="${ecoEscape(row.sourceUrl)}" target="_blank" rel="noopener noreferrer">查看官方資料來源</a></article>`;
  }).join("");
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", renderEcoBurial);
else renderEcoBurial();
