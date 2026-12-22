/* 自然科分層教室 主程式
   資料：localStorage（重新整理不會不見）；登入狀態：sessionStorage（關閉分頁就登出） */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* 連線版：live.bundle.js 提供 window.LV */
const LV = window.LV || null, SK = LV ? 'sci-live-sess' : 'sci-sess';
const CLS = ['306', '307', '405', '406'], KEY = LV ? 'sci-tier-live-v1' : 'sci-tier-v1', UIK = LV ? 'sci-tier-live-ui' : 'sci-tier-ui';
const TN = { e: '探索組', d: '解密組' };
const SEM = { '3a': '三上', '3b': '三下', '4a': '四上', '4b': '四下', '5a': '五上', '5b': '五下', '6a': '六上', '6b': '六下' };
const ST = { demo: '示範中', build: '建置中', plan: '規劃中' };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` };

/* ========== 資料 ========== */
const CODE_L = 'ABCDEFGHJKMNPRSTUVWXYZ';
const newCode = (used, rnd = Math.random) => { let c; do { c = CODE_L[Math.floor(rnd() * CODE_L.length)] + String(1000 + Math.floor(rnd() * 9000)) } while (used.has(c)); used.add(c); return c };
const allCodes = () => new Set(Object.values(S.classes).flat().map(s => s.code).filter(Boolean));
const uid = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* 單元名稱（115 學年度課程計畫） */
const UN = {
  '3a': ['多采多姿的植物', '生活中的力', '奇妙的空氣', '廚房裡的科學'], '3b': ['田園樂', '溫度變化對物質的影響', '我是動物解說員', '天氣變變變'],
  '4a': ['地表的靜與動', '水生生物與環境', '有趣的聲光現象', '好玩的電路'], '4b': ['白天和夜晚的天空', '水的移動', '昆蟲大解密', '自然資源與利用'],
  '5a': ['動物世界', '探索聲光世界', '神祕的天空', '燃燒與生鏽'], '5b': ['力與運動', '大地的奧祕', '植物世界面面觀', '熱的作用與傳播'],
  '6a': ['探索天氣的變化', '水溶液', '動物大解密', '電磁作用'], '6b': ['簡單機械', '能量與生活', '地球的生態']
};
const defUnits = () => [{ id: 'demo', sem: 'demo', no: 1, name: '水生植物', st: 'demo' }, ...Object.keys(UN).flatMap(k => UN[k].map((n, i) => ({ id: k + (i + 1), sem: k, no: i + 1, name: n, st: 'build' })))];
const defKits = () => { const k = {}, x = {}; for (const id in INFO) for (const g of 'ed') { k[id + ':' + g] = [...INFO[id].eq]; x[id + ':' + g] = INFO[id].x } return { k, x } };
/* 舊版資料升級：只補沒有改過的部分，學生與成績不動 */
function upgrade() {
  if (S.uv === 2) return; const old = ['', '空氣的組成與反應', '神秘的天空'], dk = defKits();
  for (const u of S.units) { const n = UN[u.sem]?.[u.no - 1]; if (n && u.id === u.sem + u.no && old.includes(u.name)) { u.name = n; if (u.st === 'plan') u.st = 'build' } }
  for (const k in dk.k) { S.kits[k] ||= dk.k[k]; S.kitx[k] ||= dk.x[k] }
  S.draft ||= {}; S.uv = 2; save();
}
function seed() {
  let x = 20261223; const rnd = () => { x = (x * 1664525 + 1013904223) % 4294967296; return x / 4294967296 };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const sur = '陳林黃張李王吳劉蔡楊許鄭謝洪郭邱曾廖賴徐'.split('');
  const a = '子品宥承柏冠宇睿彥佳思語詠芯羽沛妍欣雨恩'.split(''), b = '翔安廷恩宏辰瑋霖綺晴彤涵潔蓁妤瑄萱芸婕樂'.split('');
  const used = new Set(), names = new Set(), classes = {};
  const conf = { 306: [26, 68], 307: [25, 73], 405: [27, 71], 406: [26, 65] };
  const cl = v => Math.max(25, Math.min(100, Math.round(v)));
  for (const c of CLS) {
    const [n, m] = conf[c]; classes[c] = []; if (LV) continue;
    for (let i = 1; i <= n; i++) {
      let nm; do { nm = pick(sur) + pick(a) + pick(b) } while (names.has(nm) || nm[1] === nm[2]); names.add(nm);
      const z = (rnd() + rnd() + rnd() + rnd() - 2) * 1.7;
      let pre = cl(m + z * 17); if (i === 1) pre = 88; if (i === 2) pre = 52;
      const near = d => cl(pre * .6 + 34 + (rnd() - .5) * d);
      const s = { id: 's' + c + i, no: i, name: nm, code: newCode(used, rnd), grp: null, sc: { pre, w1: near(18), w2: near(18), r1: near(24) }, prog: {} };
      if (i === n) { s.sc.pre = null }
      if (rnd() < .06) s.sc.w2 = null;
      classes[c].push(s);
    }
    const P = [[3, 1, 1, 1.5], [5, 1, 3, 6], [6, 1, 2, 4.5], [8, 2, 0, 2.5], [9, 3, 0, 3], [11, 1, 0, 2], [12, 9, 0, 0], [14, 9, 0, 0], [15, 1, 2, .8]];
    const R = Object.keys(ROLES);
    P.forEach(([no, step, i, mins], k) => {
      const s = classes[c][no - 1], g = s.sc.pre >= 70 ? 'e' : 'd', last = g === 'e' ? 4 : 3;
      s.prog[g] = { step: Math.min(step, last), i: g === 'd' && step === 1 ? i : 0, role: g === 'd' ? R[k % 4] : null, roles: g === 'e' ? [R[k % 4]] : [], tick: [], notes: g === 'd' && step >= 2 ? { n1: '它浮在水面上，葉子是綠色的。', n2: '葉柄裡面有很多小洞。' } : g === 'e' && step >= 2 ? { r1: '葉柄剪開後看到很多小空洞，放進水裡會浮起來。' } : {}, done: step === 9, demo: mins };
    });
  }
  const units = defUnits(), dk = defKits();
  return {
    v: 1, uv: 2, draft: {}, th: 70, classes, units,
    cols: [{ id: 'pre', name: '前測', k: 'pre' }, { id: 'w1', name: '習作1', k: 'w' }, { id: 'w2', name: '習作2', k: 'w' }, { id: 'r1', name: '複習考1', k: 'r' }],
    kits: { ...dk.k, 'demo:e': ['beaker', 'magnifier', 'dropper', 'slide', 'microscope'], 'demo:d': ['beaker', 'magnifier'] },
    kitx: { ...dk.x, 'demo:e': '水盆、水生植物、剪刀', 'demo:d': '水盆、水生植物、剪刀（老師示範後使用）' }
  };
}
let S, mem = null, canStore = true;
/* 我的班級（真實資料）：只存在僅本人可讀寫的資料庫，不寫入 localStorage，也不在網頁檔裡。
   開啟時把 S 的 classes、cols、th 換成真實資料，示範資料暫放在 park */
let hasReal = false, probing = false;
/* 只有擁有者讀得到資料庫，讀得到才顯示「我的班級」 */
async function probe() { if (!inClaude || hasReal || probing) return; probing = true; try { db ||= await window.claude.use('db'); hasReal = !!(db && (await db.doc('real/config').get()).exists) } catch { } probing = false; if (hasReal && sess.t && !real) render() }
let real = null, park = null, db = null, busy = false, sent = {};
const part = o => ({ classes: o.classes, cols: o.cols, th: o.th });
const packs = () => ({ config: { cols: S.cols, th: S.th }, ...Object.fromEntries(CLS.map(c => [c, { students: S.classes[c] }])) });
let wT; function pushReal() { clearTimeout(wT); wT = setTimeout(() => real && flushReal(), 600) }
async function flushReal(now = packs()) {
  if (busy) return setTimeout(flushReal, 300, now); busy = true; let bad = false;
  for (const k in now) { const t = JSON.stringify(now[k]); if (sent[k] === t) continue; try { await db.doc('real/' + k).set(JSON.parse(t)); sent[k] = t } catch { bad = true } }
  busy = false; if (bad) toast('有修改還沒存好，請確認網路後再改一次'); else if (real && Object.entries(packs()).some(([k, v]) => sent[k] !== JSON.stringify(v))) pushReal();
}
async function openReal() {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    db ||= await Promise.race([window.claude.use('db'), wait(12000)]); if (!db) throw 0;
    let d; for (let n = 0; n < 4; n++) { d = await Promise.race([Promise.all(['config', ...CLS].map(k => db.doc('real/' + k).get())), wait(12000)]); if (d && d.every(x => !x.metadata?.fromCache)) break; d = null; await wait(1200) }
    if (!d) throw 0; if (!d[0].exists) return toast('讀不到班級資料，請確認是用您自己的 Claude 帳號開啟');
    if (!sess.t || real) return;
    const c = JSON.parse(JSON.stringify(d.map(x => x.data() || {})));
    park = part(S); real = true; S = { ...S, cols: c[0].cols, th: c[0].th, classes: Object.fromEntries(CLS.map((k, i) => [k, c[i + 1].students || []])) };
    sent = Object.fromEntries(Object.entries(packs()).map(([k, v]) => [k, JSON.stringify(v)])); sess.real = 1; keep(); render();
  } catch { sess.real = 0; keep(); toast('目前連不到班級資料，請確認網路後再試一次') }
}
function closeReal() { if (!real) return; clearTimeout(wT); flushReal(packs()); S = { ...S, ...park }; real = park = null; sess.real = 0 }
function load() { let t = mem; try { t = localStorage.getItem(KEY) } catch { canStore = false } let n = null; try { n = t ? JSON.parse(t) : null } catch { } const keepR = real && part(S); S = n; if (!S || S.v !== 1) { S = seed(); if (!real) save() } if (keepR) { park = part(S); S = { ...S, ...keepR } } else upgrade() }
function save() { mem = JSON.stringify(real ? { ...S, ...park } : S); try { localStorage.setItem(KEY, mem); canStore = true } catch { canStore = false } if (real) pushReal(); if (LV) liveSave() }
/* 連線版：學生上傳進度；老師上傳組別與單元設定（不含姓名、分數） */
function liveSave() { if (sess.sid && LV.me) LV.push(group(LV.me)); else if (sess.t && LV.isTeacher) LV.sync(CLS.flatMap(c => S.classes[c].map(s => ({ cls: c, no: s.no, g: group(s) }))), { units: S.units, kits: S.kits, kitx: S.kitx }) }
const liveSite = () => { if (LV.site) { S.units = LV.site.units; S.kits = LV.site.kits; S.kitx = LV.site.kitx } };
/* 換電腦時，用雲端的座號和組別補齊名單；姓名只在原本的電腦 */
function liveRoster() { for (const x of Object.values(LV.students)) { if (!S.classes[x.cls]) continue; let s = S.classes[x.cls].find(s => s.no === x.no); if (!s) S.classes[x.cls].push(s = { id: uid(), no: x.no, name: x.no + ' 號', code: '', grp: null, sc: {}, prog: {} }); if (!group(s) && x.g) s.grp = x.g } }
/* 可復原的修改 */
function change(msg, fn) { const old = JSON.stringify(S); fn(); save(); render(); toast(msg, () => { S = JSON.parse(old); save(); render(); toast('已復原') }) }
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { load(); if (!document.activeElement?.matches('input,textarea,select')) render() } });

/* 平均欄由兩個成績欄依比例計算，不能直接修改 */
const r2 = v => Math.round(v * 100) / 100;
const val = (s, c) => c.k !== 'avg' ? s.sc[c.id] : c.of.some(i => s.sc[i] == null) ? null : r2(c.of.reduce((a, i, n) => a + s.sc[i] * c.w[n], 0));
const group = s => s.grp || (s.sc.pre == null ? null : s.sc.pre >= S.th ? 'e' : 'd');
const unit = id => S.units.find(u => u.id === id);
const uName = u => u.sem === 'demo' ? u.name : `第${'一二三四五六七八九十'[u.no - 1] || u.no}單元　${u.name || '（名稱待填）'}`;

/* ========== 登入狀態與介面記憶 ========== */
var sess = {}, ui = { side: true, cls: '405', sem: '3a' };
try { sess = JSON.parse(sessionStorage.getItem(SK)) || {} } catch { }
try { Object.assign(ui, JSON.parse(localStorage.getItem(UIK))) } catch { }
if (!CLS.includes(ui.cls)) ui.cls = '405'; if (!SEM[ui.sem]) ui.sem = '3a';
const keep = () => { try { sessionStorage.setItem(SK, JSON.stringify(sess)); localStorage.setItem(UIK, JSON.stringify({ side: ui.side, cls: ui.cls, sem: ui.sem })) } catch { } };
const me = () => { if (LV) return sess.sid && LV.me ? { ...LV.me, ref: LV.me } : null; for (const c in S.classes) { const s = S.classes[c].find(s => s.id === sess.sid); if (s) return { ...s, ref: s, cls: c } } return null };

/* ========== 訊息與對話框 ========== */
let tT; function toast(m, undo) { const t = $('#toast'); t.innerHTML = `<span>${esc(m)}</span>${undo ? '<button id="undo">復原</button>' : ''}`; t.hidden = false; if (undo) $('#undo').onclick = undo; clearTimeout(tT); tT = setTimeout(() => t.hidden = true, undo ? 9000 : 4000) }
const dlg = $('#dlg');
function modal(html, cls = '') { dlg.className = cls; dlg.innerHTML = `<button class="x" data-a="close" aria-label="關閉">✕</button>${html}`; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0 }
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close() });
let onYes; function ask(t, p, yes, fn) { onYes = fn; modal(`<h2>${t}</h2><p>${p}</p><div class="row"><button class="btn" data-a="yes">${yes}</button><button class="btn ghost" data-a="close">取消</button></div>`, 'small') }

/* ========== 檔案輸出 ========== */
let dl = null; const inClaude = !!window.claude?.use;
if (inClaude) window.claude.use('downloads').then(d => dl = d).catch(() => { });
async function saveFile(name, data, type) {
  if (inClaude) {
    if (!dl) return toast('目前這個畫面不能下載檔案，請改用離線版網頁或稍後再試');
    try { await dl.save({ filename: name, data }); toast('已存檔：' + name) }
    catch (e) { toast(e?.code === 'declined' ? '已取消下載' : '沒有存成功，請再按一次') }
    return;
  }
  const u = URL.createObjectURL(new Blob([data], { type })), a = document.createElement('a');
  a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); toast('已下載：' + name);
}
/* CSV 加上 BOM，用 Excel 打開中文不會變亂碼 */
const csvCell = v => { v = String(v ?? ''); if (/^[=+@\t]/.test(v)) v = "'" + v; return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v };
const outCsv = (name, rows) => saveFile(name + '.csv', '\uFEFF' + rows.map(r => r.map(csvCell).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
function outXlsx(name, sheets) {
  if (!window.XLSX) return toast('Excel 元件還在載入，請稍等一下再按');
  const wb = XLSX.utils.book_new();
  for (const [n, rows] of sheets) { const ws = XLSX.utils.aoa_to_sheet(rows.map(r => r.map(v => v ?? ''))); ws['!cols'] = rows[0].map(h => ({ wch: Math.max(9, String(h).length * 2 + 3) })); XLSX.utils.book_append_sheet(wb, ws, n) }
  saveFile(name + '.xlsx', new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })]), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}
const sorted = c => S.classes[c].slice().sort((a, b) => a.no - b.no);
const gradeRows = c => [['班級', '座號', '姓名', ...S.cols.map(x => x.name), '組別'], ...sorted(c).map(s => [c, s.no, s.name, ...S.cols.map(x => val(s, x)), TN[group(s)] || '未分組'])];
const codeOf = (c, s) => LV ? LV.codes[c + '-' + s.no]?.code : s.code;
const codeRows = c => [['班級', '座號', '姓名', '學生代碼'], ...sorted(c).map(s => [c, s.no, s.name, codeOf(c, s)])];
const sample = m => m === 'roster' ? [['班級', '座號', '姓名'], [ui.cls, 1, '王小明'], [ui.cls, 2, '李小華']]
  : m === 'pre' ? [['班級', '座號', '姓名', '前測'], [ui.cls, 1, '王小明', 85], [ui.cls, 2, '李小華', 62]]
    : (cs => [['班級', '座號', '姓名', ...cs.map(c => c.name)], [ui.cls, 1, '王小明', ...cs.map((_, i) => 85 + i)], [ui.cls, 2, '李小華', ...cs.map((_, i) => 62 + i)]])(S.cols.filter(c => c.k !== 'avg'));

function printDoc(c) {
  return `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><title>${c} 學生代碼小卡</title><style>@page{size:A4;margin:12mm}body{font-family:"Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif;margin:0;color:#111}h1{font-size:15pt;margin:0 0 4mm}main{display:grid;grid-template-columns:repeat(3,1fr)}div{border:1px dashed #888;padding:4mm;break-inside:avoid;font-size:11pt;line-height:1.5}b{display:block;font-size:20pt;letter-spacing:2px;font-family:Consolas,monospace}small{color:#444;font-size:9pt}@media screen{body{max-width:190mm;margin:20px auto;padding:0 12px}}</style></head><body><h1>${c} 班　自然科分層教室　登入代碼</h1><main>${sorted(c).map(s => `<div>${c} 班　${s.no} 號　${esc(s.name)}<b>${esc(codeOf(c, s) || '尚未開通')}</b><small>選班級 → 選座號 → 輸入代碼</small></div>`).join('')}</main><script>addEventListener('load',()=>setTimeout(()=>print(),300))<\/script></body></html>`;
}

/* ========== 檔案匯入 ========== */
const norm = h => String(h ?? '').normalize('NFKC').replace(/\s/g, '').replace(/[一二三四五六七八九]/g, c => '一二三四五六七八九'.indexOf(c) + 1).replace(/(成績|分數)$/, m => '').replace('複習考', '複習');
let plan = null;
/* 學校成績系統匯出的格式：班級寫在上方，欄位名稱分兩列（定期一／平時成績、定期成績、平均） */
function schoolSheet(rows) {
  const h = rows.findIndex(r => r.some(c => norm(c) === '座號')); if (h < 0 || !rows[h + 1]?.some(c => /平時成績/.test(c))) return { rows };
  const m = rows.findIndex(r => r.some(c => norm(c) === '年級') && r.some(c => norm(c) === '班級')); let cls = null;
  if (m >= 0) { const g = rows[m].findIndex(c => norm(c) === '年級'), k = rows[m].findIndex(c => norm(c) === '班級'); cls = norm(rows[m + 1][g]) + String(parseInt(norm(rows[m + 1][k]), 10)).padStart(2, '0') }
  let up = ''; const w = {}, head = rows[h].map((c, i) => { const sub = String(rows[h + 1][i] ?? '').trim(); if (String(c).trim()) up = String(c).trim(); if (!sub) return c; const n = up + sub.replace(/[（(].*/, '').replace('成績', ''); w[norm(n)] = (parseFloat((sub.match(/(\d+)\s*%/) || [])[1]) || 0) / 100; return n });
  return { rows: [...rows.slice(0, h), head, [], ...rows.slice(h + 2)], cls, w };
}
async function readFiles(files, mode) {
  if (!window.XLSX) return toast('Excel 元件還在載入，請稍等一下再試');
  const p = { mode, file: files.map(f => f.name).join('、'), rows: [], errs: [], newCols: [], diff: 0 }, seen = new Set(), sheets = [];
  for (const file of files) try {
    const buf = await file.arrayBuffer(); let wb;
    if (/\.(csv|txt)$/i.test(file.name)) {
      let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf) } catch { t = new TextDecoder('big5').decode(buf) }
      wb = XLSX.read(t.replace(/^\uFEFF/, ''), { type: 'string', raw: true });
    } else if (/\.xlsx?$/i.test(file.name)) wb = XLSX.read(buf, { type: 'array' });
    else return toast('請選擇 CSV 或 Excel（.xlsx、.xls）檔案');
    for (const sn of wb.SheetNames) sheets.push({ sn, tag: files.length > 1 ? file.name + ' ' : wb.SheetNames.length > 1 ? sn + ' ' : '', ...schoolSheet(XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: true, defval: '' })) });
  } catch { return toast(`「${file.name}」打不開，請確認是 CSV 或 Excel 檔`) }
  let found = false;
  for (const { sn, tag, rows, cls: topCls, w } of sheets) {
    const hi = rows.slice(0, 15).findIndex(r => r.some(c => norm(c) === '座號'));
    if (hi < 0) continue; found = true;
    const H = rows[hi].map(norm), iC = H.indexOf('班級'), iN = H.indexOf('座號'), iM = H.indexOf('姓名'), map = [];
    if (mode !== 'roster') rows[hi].forEach((raw, i) => {
      const h = H[i]; let col = S.cols.find(c => norm(c.name) === h);
      if (mode === 'pre') { if (h === '前測' || h === '') col = String(raw).trim() ? S.cols[0] : null; else col = null }
      else if (col?.k === 'avg') col = null;
      else if (!col && /^(習作|複習|定期\d(平時|定期)$)\d*$/.test(h)) { col = p.newCols.find(c => norm(c.name) === h); if (!col) { col = { id: 'c' + Date.now().toString(36) + i, name: String(raw).trim(), k: h[0] === '習' ? 'w' : h[0] === '定' ? 't' : 'r', wt: w?.[h] }; p.newCols.push(col) } }
      if (col) map.push([i, col]);
    });
    if (mode !== 'roster' && !map.length) { p.errs.push(`工作表「${sn}」找不到${mode === 'pre' ? '「前測」' : '成績'}欄位`); continue }
    if (mode === 'roster' && iM < 0) { p.errs.push(`工作表「${sn}」找不到「姓名」欄位`); continue }
    const sheetCls = (sn.match(/\d{3}/) || [])[0];
    rows.slice(hi + 1).forEach((r, k) => {
      if (r.every(c => String(c).trim() === '')) return;
      const line = `${tag}第 ${hi + k + 2} 列`;
      const rawC = iC >= 0 && String(r[iC]).trim() !== '' ? String(r[iC]).normalize('NFKC').replace(/\D/g, '') : null;
      const cls = rawC || topCls || (CLS.includes(sheetCls) ? sheetCls : ui.cls);
      if (!CLS.includes(cls)) return p.errs.push(`${line}：班級「${cls}」不在四個班級裡`);
      const noT = String(r[iN]).normalize('NFKC').replace(/號$/, '').trim(), no = Number(noT);
      if (!noT || !Number.isInteger(no) || no < 1 || no > 99) return p.errs.push(`${line}：座號「${r[iN]}」不正確`);
      if (seen.has(cls + no)) return p.errs.push(`${line}：${cls} 班 ${no} 號重複出現，只採用第一筆`); seen.add(cls + no);
      const st = S.classes[cls].find(s => s.no === no), name = iM >= 0 ? String(r[iM]).trim() : '', vals = {};
      if (!st && !name) return p.errs.push(`${line}：${cls} 班沒有 ${no} 號，也沒有寫姓名，無法新增`);
      for (const [i, col] of map) {
        const t = String(r[i]).normalize('NFKC').trim(); if (t === '' || /^(缺考|請假|未考|-)$/.test(t)) continue;
        const v = Number(t); if (!isFinite(v) || v < 0 || v > 100) { p.errs.push(`${line}：${col.name}「${t}」不是 0 到 100 的分數，已略過`); continue }
        vals[col.id] = r2(v);
      }
      if (st && name && name !== st.name && mode !== 'roster') p.diff++, p.errs.push(`${line}：${no} 號檔案寫「${name}」，名單是「${st.name}」，會依座號匯入，請確認`);
      p.rows.push({ cls, no, name, vals, add: !st });
    });
  }
  if (!found) return modal(`<h2>找不到「座號」欄位</h2><p>檔案需要有「座號」欄位。請先下載範例檔案，照著格式填寫後再上傳。</p><div class="row"><button class="btn" data-a="sample" data-m="${mode}" data-f="xlsx">下載 Excel 範例</button></div>`, 'small');
  /* 平時與定期都有時，自動加上平均欄 */
  for (const a of p.newCols.filter(c => /平時$/.test(c.name))) { const b = p.newCols.find(c => c.name === a.name.replace(/平時$/, '定期')); if (b) p.newCols.splice(p.newCols.indexOf(b) + 1, 0, { id: b.id + 'a', name: a.name.replace(/平時$/, '平均'), k: 'avg', of: [a.id, b.id], w: [a.wt || .5, b.wt || .5] }) }
  plan = p; showPlan();
}
function showPlan() {
  const p = plan, cols = [...S.cols, ...p.newCols].filter(c => p.rows.some(r => c.id in r.vals)), adds = p.rows.filter(r => r.add).length;
  const byC = CLS.map(c => [c, p.rows.filter(r => r.cls === c).length]).filter(x => x[1]);
  modal(`<h2>確認匯入內容</h2><p>${esc(p.file)}：${byC.map(([c, n]) => `${c} 班 ${n} 人`).join('、') || '沒有可匯入的資料'}${adds ? `，其中 ${adds} 人是新學生（會自動建立代碼）` : ''}。${p.newCols.length ? `<br>會新增欄位：${p.newCols.map(c => esc(c.name)).join('、')}。` : ''}${p.mode === 'pre' ? `<br>匯入後會以 ${S.th} 分為標準自動分組。` : ''}${p.mode !== 'roster' ? '<br>檔案裡空白的格子不會改動原本的分數。' : ''}</p>
  ${p.errs.length ? `<div class="warn"><b>有 ${p.errs.length} 個地方要留意</b><ul>${p.errs.slice(0, 30).map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''}
  ${p.diff ? `<label class="tick"><input type="checkbox" id="ren"> 名單上的姓名改成檔案裡的姓名</label>` : ''}
  <div class="scroll tall"><table><thead><tr><th>班級</th><th>座號</th><th>姓名</th>${cols.map(c => `<th>${esc(c.name)}</th>`).join('')}${p.mode === 'pre' ? '<th>組別</th>' : ''}<th>狀態</th></tr></thead><tbody>${p.rows.map(r => `<tr><td>${r.cls}</td><td>${r.no}</td><td>${esc(r.name || S.classes[r.cls].find(s => s.no === r.no)?.name)}</td>${cols.map(c => `<td>${r.vals[c.id] ?? ''}</td>`).join('')}${p.mode === 'pre' ? `<td>${r.vals.pre == null ? '' : pill(r.vals.pre >= S.th ? 'e' : 'd')}</td>` : ''}<td>${r.add ? '新增' : '更新'}</td></tr>`).join('')}</tbody></table></div>
  <div class="row"><button class="btn" data-a="doImport" ${p.rows.length ? '' : 'disabled'}>確認匯入</button><button class="btn ghost" data-a="close">取消</button></div>`, 'wide');
}

/* ========== 共用畫面零件 ========== */
const pill = g => g ? `<span class="pill ${g}">${TN[g]}</span>` : '<span class="pill n">未分組</span>';
const stp = s => `<span class="st ${s}">${ST[s]}</span>`;
const clsTabs = () => `<div class="seg" role="group" aria-label="選擇班級">${CLS.map(c => `<button data-a="cls" data-c="${c}" aria-pressed="${ui.cls === c}">${c}</button>`).join('')}</div>`;
const head = (t, p, r = '') => `<div class="head"><div><h2>${t}</h2>${p ? `<p>${p}</p>` : ''}</div>${r}</div>`;

/* ========== 登入 ========== */
let L = { cls: null, no: null, tab: 's', err: '', fail: 0, until: 0 };
function vLogin() {
  const wait = Math.ceil((L.until - Date.now()) / 1000);
  if (L.tab === 't') return `<form class="login" id="tform"><h2>教師登入</h2><p>這裡是老師專用的管理後台。</p>
    <label>${LV ? 'Email' : '帳號'}<input id="tu" autocomplete="username" autocapitalize="off" spellcheck="false"></label><label>密碼<input id="tp" type="password" autocomplete="current-password"></label>
    <p class="err" role="alert">${esc(L.err)}</p><button class="btn" ${wait > 0 ? 'disabled' : ''}>登入後台</button><button type="button" class="link" data-a="tab" data-t="s">我是學生，回到學生登入</button></form>`;
  return `<form class="login" id="sform"><h2>${L.no ? `${L.cls} 班 ${L.no} 號，請輸入代碼` : L.cls ? '你是幾號？' : '你是哪一班？'}</h2>
    <ol class="steps"><li class="${L.cls ? 'ok' : 'on'}">班級</li><li class="${L.no ? 'ok' : L.cls ? 'on' : ''}">座號</li><li class="${L.no ? 'on' : ''}">代碼</li></ol>
    ${!L.cls ? `<div class="big">${CLS.map(c => `<button type="button" data-a="lc" data-c="${c}">${c}</button>`).join('')}</div>`
      : !L.no ? `<div class="seats">${(LV ? Array.from({ length: 35 }, (_, i) => ({ no: i + 1 })) : sorted(L.cls)).map(s => `<button type="button" data-a="ln" data-n="${s.no}">${s.no}</button>`).join('') || '<p>這一班還沒有學生名單，請告訴老師。</p>'}</div>`
        : `<label>專屬學生代碼<input id="code" class="codein" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="看老師發的小卡"></label><p class="err" role="alert">${esc(L.err)}</p><button class="btn" ${wait > 0 ? 'disabled' : ''}>進入我的自然教室</button>`}
    ${L.cls ? `<button type="button" class="link" data-a="lb">回上一步</button>` : ''}</form>`;
}
async function liveLogin(go, view) {
  const b = $('.login .btn'); if (b.disabled) return; b.disabled = true; b.textContent = '登入中…';
  try { const k = await go(); liveEnter(k, view); scrollTo(0, 0) } catch (e) { const m = e.code === 'none' ? e.message : LV.why(e); /代碼不對/.test(m) ? failed(view === 'room' ? '代碼不對喔，再看一次小卡；也要確認班級和座號有沒有選對。' : 'Email 或密碼不正確。') : (L.err = m, render()) }
}
function liveEnter(k, view) {
  if (!k) { sess = {}; keep(); return render() }
  if (view || !!sess.t !== (k === 't')) sess = k === 't' ? { t: 1, view: view || 'over' } : { sid: 'live', view: view || 'room' };
  L = { cls: null, no: null, tab: 's', err: '', fail: 0, until: 0 }; liveSite(); keep();
  if (k === 't') { liveRoster(); LV.watch(ui.cls); save() } render();
}
function failed(msg) { L.fail++; L.err = msg; if (L.fail >= 5) { L.fail = 0; L.until = Date.now() + 20000; L.err = '試太多次了，請等 20 秒再試。'; setTimeout(() => { L.err = ''; if (!sess.sid && !sess.t) render() }, 20100) } render() }
/* 教師密碼只存雜湊值 */
const HASH = '2d1c5b625d1f4f7b1b24fd7431d07a68274bdee0086bc947b2ea72ad2a7a7cb6';
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
const acct = () => { try { return localStorage.getItem('sci-tier-acct') || HASH } catch { return HASH } };
document.addEventListener('submit', async e => {
  e.preventDefault(); const id = e.target.id;
  if (Date.now() < L.until) return;
  if (id === 'sform') {
    if (!L.no) return;
    const code = $('#code').value.normalize('NFKC').replace(/\s/g, '').toUpperCase(), s = S.classes[L.cls].find(s => s.no === L.no);
    if (!code) { L.err = '請輸入老師發給你的代碼。'; return render() }
    if (LV) return liveLogin(() => LV.loginStudent(L.cls, L.no, code), 'room');
    if (s && s.code && s.code === code) { sess = { sid: s.id, view: 'room' }; L = { cls: null, no: null, tab: 's', err: '', fail: 0, until: 0 }; keep(); render(); scrollTo(0, 0) }
    else failed('代碼不對喔，再看一次小卡；也要確認班級和座號有沒有選對。');
  }
  if (id === 'tform') {
    if (LV) { const e = $('#tu').value.trim(), w = $('#tp').value; return liveLogin(() => LV.loginTeacher(e, w), 'over') }
    const h = await sha(`自然教室|${$('#tu').value.trim()}|${$('#tp').value}`);
    if (h === acct()) { closeReal(); probe(); sess = { t: 1, view: 'over' }; L = { cls: null, no: null, tab: 's', err: '', fail: 0, until: 0 }; keep(); render(); scrollTo(0, 0) }
    else failed('帳號或密碼不正確。');
  }
  if (id === 'pwform') {
    const [u, o, n, n2] = ['#pu', '#po', '#pn', '#pn2'].map(x => $(x).value), er = $('#pwerr');
    if (await sha(`自然教室|${$('#pou').value.trim()}|${o}`) !== acct()) return er.textContent = '目前的帳號或密碼不正確。';
    if (!u.trim() || n.length < 8) return er.textContent = '新帳號不能空白，新密碼至少 8 個字。';
    if (n !== n2) return er.textContent = '兩次輸入的新密碼不一樣。';
    try { localStorage.setItem('sci-tier-acct', await sha(`自然教室|${u.trim()}|${n}`)); e.target.reset(); er.textContent = ''; toast('已更新教師帳號密碼') } catch { er.textContent = '這個瀏覽器不允許儲存，沒有更新。' }
  }
});

/* ========== 外框：上方列＋側欄 ========== */
const NAV_S = [['room', '我的教室'], ['equip', '實驗器材查詢']];
const NAV_T = [['over', '課堂進度'], ['roster', '班級與學生代碼'], ['pre', '前測與分組'], ['grades', '成績表'], ['equip', '器材查詢與材料清單'], ['units', '單元管理'], ['plan', '學期進度'], ['set', '設定']];
const SY = { ok: '已存到雲端', wait: '儲存中', off: '沒有網路，恢復後會補傳', bad: '沒有存成功，請告訴老師' };
function side(teacher) {
  const cur = sess.view, d = unit('demo');
  const item = u => `<button data-a="go" data-v="u:${u.id}" aria-current="${cur === 'u:' + u.id}"><span>${esc(uName(u))}</span>${stp(u.st)}</button>`;
  return `<nav class="side" aria-label="主選單">${teacher && (hasReal || real) ? `<div class="src"><p>資料來源</p><div class="seg" role="group" aria-label="資料來源"><button data-a="src" data-s="0" aria-pressed="${!real}">示範資料</button><button data-a="src" data-s="1" aria-pressed="${!!real}">我的班級</button></div></div>` : ''}<div class="grp">${(teacher ? NAV_T : NAV_S).map(([v, n]) => `<button class="main" data-a="go" data-v="${v}" aria-current="${cur === v}">${n}</button>`).join('')}</div>
  <h3>示範區</h3><div class="grp demo">${item(d)}</div><h3>學期目錄</h3>
  ${Object.keys(SEM).map(k => { const us = S.units.filter(u => u.sem === k); return `<details data-sem="${k}" ${ui.open?.[k] || us.some(u => cur === 'u:' + u.id) ? 'open' : ''}><summary>${SEM[k]}<small>${us.length} 個單元</small></summary><div class="grp">${us.map(item).join('')}</div></details>` }).join('')}</nav>`;
}
function render() {
  const st = sess.sid ? me() : null; if (sess.sid && !st) { sess = {}; keep() }
  const app = $('#app');
  document.body.classList.toggle('in', !!(st || sess.t));
  if (!st && !sess.t) { $('#login').hidden = false; app.hidden = true; $('#card').innerHTML = vLogin(); $('#tentry').hidden = L.tab === 't'; ($('#code') || $('#tu'))?.focus({ preventScroll: true }); return }
  $('#login').hidden = true; app.hidden = false;
  const fid = document.activeElement?.id, sy = $('.side')?.scrollTop || 0;
  const views = sess.t ? V_T : V_S; let v = sess.view || '', f = views[v.split(':')[0]]; if (!f) { v = sess.view = sess.t ? 'over' : 'room'; f = views[v] }
  app.className = ui.side ? 'open' : ''; 
  app.innerHTML = `<header><button class="burger" data-a="side" aria-label="展開或收合側欄" aria-expanded="${ui.side}"><i></i><i></i><i></i></button><h1>自然科分層教室</h1><span class="who">${sess.t ? '教師後台' : `${st.cls} 班 ${st.no} 號　${esc(st.name)}`}</span>${LV && st ? `<span id="sync" class="sync ${LV.state}">${SY[LV.state]}</span>` : ''}<button class="out" data-a="logout">登出</button></header>
  <div class="veil" data-a="side"></div>${side(!!sess.t)}<main>${canStore ? '' : '<div class="warn">這個瀏覽器目前不能儲存資料，重新整理後修改會消失。請改用一般（非無痕）視窗。</div>'}${real ? '<div class="note">目前是真實學生資料。投影、錄影或借人使用前，請先切回示範資料。<button class="link" data-a="src" data-s="0">切回示範資料</button></div>' : ''}${f(st, v.split(':').slice(1))}</main>`;
  $('.side').scrollTop = sy; if (fid) document.getElementById(fid)?.focus({ preventScroll: true });
  after(st);
}
document.addEventListener('toggle', e => { const k = e.target.dataset?.sem; if (k) (ui.open ||= {})[k] = e.target.open }, true);

/* ========== 示範單元內容（影片與題目為占位） ========== */
const pot = '<rect x="60" y="150" width="240" height="90" rx="10" fill="none" stroke="#12304a" stroke-width="5"/>';
var STEPS = [
  { t: '盆子裝水', who: '總務官', txt: '把水盆放在桌上，倒入半盆水。', svg: pot + '<rect x="66" y="236" width="228" height="0" fill="#4cc0d3" opacity=".75"><animate attributeName="y" from="236" to="170" dur="2.4s" fill="freeze"/><animate attributeName="height" from="0" to="66" dur="2.4s" fill="freeze"/></rect>' },
  { t: '放入水生植物', who: '總務官', txt: '輕輕把水生植物放進水裡，觀察它是浮起來還是沉下去。', svg: pot + '<rect x="66" y="170" width="228" height="66" fill="#4cc0d3" opacity=".75"/><g><animateTransform attributeName="transform" type="translate" values="0,-70;0,0;0,3;0,0" dur="2.4s" fill="freeze"/><ellipse cx="180" cy="168" rx="46" ry="12" fill="#2f8f5b"/><path d="M160 168q-10-26 4-34M180 166q0-30 12-36M200 168q10-22-2-32" stroke="#2f8f5b" stroke-width="5" fill="none"/></g>' },
  { t: '用放大鏡看', who: '吟遊詩人', txt: '用放大鏡看葉子和葉柄，找找看有沒有細細的毛。', svg: '<rect x="60" y="170" width="240" height="70" rx="10" fill="#4cc0d3" opacity=".5"/><ellipse cx="180" cy="168" rx="46" ry="12" fill="#2f8f5b"/><g><animateTransform attributeName="transform" type="translate" values="-90,0;0,0;0,0;20,0" dur="3.2s" repeatCount="indefinite"/><circle cx="180" cy="130" r="38" fill="#fff" fill-opacity=".35" stroke="#12304a" stroke-width="6"/><path d="M208 158L250 205" stroke="#12304a" stroke-width="9" stroke-linecap="round"/><path d="M160 140l-6-12M172 142l-4-16M184 142l2-16M196 140l6-12" stroke="#2f8f5b" stroke-width="2"/></g>' },
  { t: '剪開葉柄', who: '船長', txt: '老師示範後，由船長用剪刀剪開葉柄，看看裡面是什麼樣子。', svg: '<rect x="70" y="180" width="220" height="30" rx="14" fill="#2f8f5b"/><g fill="#fff" fill-opacity=".85"><circle cx="110" cy="195" r="7"/><circle cx="145" cy="195" r="7"/><circle cx="180" cy="195" r="7"/><circle cx="215" cy="195" r="7"/><circle cx="250" cy="195" r="7"/></g><g><animateTransform attributeName="transform" type="rotate" values="0 180 120;-10 180 120;0 180 120" dur="1.2s" repeatCount="indefinite"/><path d="M180 150L150 70M180 150L210 70" stroke="#12304a" stroke-width="7" stroke-linecap="round"/><circle cx="150" cy="64" r="12" fill="none" stroke="#e2603f" stroke-width="6"/><circle cx="210" cy="64" r="12" fill="none" stroke="#e2603f" stroke-width="6"/></g>' },
  { t: '寫下觀察', who: '史學家', txt: '史學家先把看到的寫在習作上，其他人接著補充。', svg: '<rect x="100" y="60" width="160" height="190" rx="8" fill="#fff" stroke="#12304a" stroke-width="5"/><path d="M120 100H240M120 130H240M120 160H200" stroke="#5b7186" stroke-width="4"/><g><animateTransform attributeName="transform" type="translate" values="-20,0;60,0;-20,0" dur="2.4s" repeatCount="indefinite"/><path d="M170 190l40-40l10 10l-40 40z" fill="#e2603f"/></g>' }
];
const stage = i => `<div class="stage"><svg viewBox="40 40 280 215" role="img" aria-label="示意動畫：${STEPS[i].t}">${STEPS[i].svg}</svg></div>`;
var ROLES = {
  '總務官': ['取水盆、放大鏡和水生植物', '實驗後把器材放回原位、整理桌面'],
  '船長': ['確認每一步的順序', '老師示範後，用剪刀剪開葉柄'],
  '史學家': ['第一個在習作寫下觀察記錄', '把大家的補充唸出來'],
  '吟遊詩人': ['用放大鏡看細毛與氣室，說給組員聽', '代表小組發表實驗結果']
};
const LAB = { d: ['抽角色', '看動畫做實驗', '我的習作', '準備發表'], e: ['看影片分工', '做實驗記錄', '實驗題', '深層探究', '發表'] };
const NOTE = { n1: '我看到了什麼？（外形、顏色、浮或沉）', n2: '我放大看到了什麼？', n3: '我覺得它為什麼能浮起來？', pub: '小組發表稿', r1: '我們的觀察記錄', x1: '我們查到的資料與想法（寫上資料出處）', p2: '小組發表稿' };
const blank = () => ({ step: 0, i: 0, role: null, roles: [], tick: [], notes: {}, ans: {}, done: false, at: Date.now() });
let pv = null; /* 老師預覽用，不會存檔 */
const prog = (st, g) => st ? (st.ref.prog[g] ||= blank()) : (pv?.g === g ? pv.p : (pv = { g, p: blank() }).p);
let mir = null; /* 老師查看學生畫面 */
const ctx = () => mir ? mir : sess.t ? { g: sess.view.split(':')[1], p: prog(null, sess.view.split(':')[1]) } : (() => { const m = me(), g = group(m); return { g, p: prog(m, g) } })();
function step(fn) { const { p } = ctx(); fn(p); p.at = Date.now(); delete p.demo; if (!sess.t) save(); render(); scrollTo(0, 0) }
const ta = (p, k, ph = '') => `<label class="q">${NOTE[k]}<textarea id="t-${k}" data-note="${k}" maxlength="600" placeholder="${ph}">${esc(p.notes[k])}</textarea></label>`;
const quiz = (p, k, q, a, b, ok, no) => { const v = p.ans?.[k]; return `<fieldset class="q"><legend>${q}</legend>${[['a', a], ['b', b]].map(([x, t]) => `<button class="opt ${v === x ? (x === 'a' ? 'yes' : 'no') : ''}" data-a="ans" data-k="${k}" data-x="${x}">${t}</button>`).join('')}<div role="status" class="fb">${!v ? '' : v === 'a' ? ok : no}</div></fieldset>` };
const nextB = (t, a = 'next', dis = '') => `<div class="row">${ctx().p.step ? '<button class="btn ghost" data-a="back">上一步</button>' : ''}<button class="btn" data-a="${a}" ${dis}>${t}</button></div>`;

function kitBox(uid, g) {
  const ids = S.kits[uid + ':' + g] || [], x = S.kitx[uid + ':' + g];
  if (!ids.length && !x) return '';
  return `<section class="kit"><h3>實驗材料清單</h3><p>做實驗前，點一點認識每樣器材。</p><div class="kits">${ids.map(i => EQUIP.find(q => q.id === i)).filter(Boolean).map(q => `<button data-a="eq" data-id="${q.id}">${eqSvg(q)}<span>${q.n}</span></button>`).join('')}</div>${x ? `<p><b>還要準備：</b>${esc(x)}</p>` : ''}</section>`;
}
function flow(g, p) {
  const bar = `<ol class="bar ${g}">${LAB[g].map((l, i) => `<li class="${p.done || i < p.step ? 'done' : i === p.step ? 'on' : ''}">${l}</li>`).join('')}</ol>`;
  if (p.done) return bar + `<div class="panel fin"><h2>任務完成，太棒了！</h2><p>老師已經看得到你的進度，記得把器材放回原位。</p><div class="row"><button class="btn ghost" data-a="redo">再看一次任務</button><button class="btn ghost" data-a="go" data-v="equip">認識更多器材</button></div></div>`;
  let h = '';
  if (g === 'd') {
    if (p.step === 0) h = `<h2>抽出你的角色卡</h2><p>每個人都有一張任務卡，抽到什麼角色，就負責那一部分。</p><div class="cards">${Object.keys(ROLES).map(r => `<div class="${p.role === r ? 'got' : ''}">${p.role === r ? r : '?'}</div>`).join('')}</div>
      ${p.role ? `<div class="task"><h3>你是【${p.role}】</h3><ul>${ROLES[p.role].map(x => `<li>${x}</li>`).join('')}</ul><p>每個人都要完成自己的習作。</p></div>` : ''}<div class="row"><button class="btn ${p.role ? 'ghost' : ''}" data-a="draw">${p.role ? '重新抽卡' : '抽卡'}</button>${p.role ? '<button class="btn" data-a="next">看好任務卡，出發</button>' : ''}</div>`;
    if (p.step === 1) { const i = p.i, s = STEPS[i], mine = s.who === p.role; h = `<h2>第 ${i + 1} 步：${s.t}</h2>${stage(i)}<p><span class="turn ${mine ? 'me' : ''}">這一步由【${s.who}】做${mine ? '，輪到你了！' : ''}</span></p><p>${s.txt}</p><label class="tick"><input type="checkbox" id="tk" data-tick="${i}" ${p.tick[i] ? 'checked' : ''}> 我們完成這一步了</label><div class="row"><button class="btn ghost" data-a="sp">上一步</button><button class="btn" data-a="sn">${i === 4 ? '完成實驗' : '下一步'}</button></div>` }
    if (p.step === 2) h = `<h2>我的習作</h2>${ta(p, 'n1', '例如：它浮在水面上，葉子是綠色的。')}${ta(p, 'n2')}${ta(p, 'n3')}${quiz(p, 'c1', '小檢核：水生植物的氣室對漂浮有什麼幫助？', '裡面有空氣，讓植物比較輕', '讓植物比較重，沉在水底', '答對了！空氣讓植物變輕。', '再想想：裡面裝的是空氣，空氣比水輕。')}${nextB('下一步：準備發表')}`;
    if (p.step === 3) h = `<h2>準備發表</h2><p>${p.role === '吟遊詩人' ? '你是吟遊詩人，由你代表小組發表。' : '發表由吟遊詩人負責，你可以幫忙補充。'}</p><div class="task"><h3>發表句型</h3><p>我們這一組觀察的是＿＿＿＿＿。<br>我們發現它有＿＿＿＿＿和＿＿＿＿＿。<br>我們覺得它能浮起來，是因為＿＿＿＿＿。</p></div>${ta(p, 'pub')}${nextB('完成任務', 'fin')}`;
  } else {
    if (p.step === 0) h = `<h2>快速看完實驗影片</h2>${stage(2)}<p class="mut">目前是占位動畫，正式版會換成完整的實驗影片。</p><h3>小組自己分工</h3><p>四個角色你們自己決定誰來當，點一下你負責的角色。</p><div class="chips">${Object.keys(ROLES).map(r => `<button data-a="role" data-r="${r}" aria-pressed="${p.roles.includes(r)}">${r}</button>`).join('')}</div>${nextB('我們分好了')}`;
    if (p.step === 1) h = `<h2>做實驗並記錄</h2><p>用你們自己的順序完成實驗：裝水、放入植物、用放大鏡觀察、剪開葉柄看裡面。</p>${ta(p, 'r1')}${nextB('記錄好了')}`;
    if (p.step === 2) h = `<h2>實驗相關題目</h2>${quiz(p, 'e1', '浮在水面的水生植物，常有哪一種構造幫助漂浮？', '氣室', '很重的根塊', '答對了！', '再想想，浮起來需要的是輕。')}${nextB('進入深層探究')}`;
    if (p.step === 3) h = `<h2>深層探究</h2><div class="task"><p><b>你們發現漂浮的水生植物有細毛和氣室。人類利用植物的這些結構，發明了哪些仿生工具或想法？</b></p></div><details class="hint"><summary>我需要一點提示</summary><p>先想想「氣室」像什麼？浮在水上的東西有哪些，例如救生用品？再用「仿生」兩個字查查看。</p></details><p>可以查的方向：仿生、浮力、救生、植物構造</p>${ta(p, 'x1')}${nextB('整理好了')}`;
    if (p.step === 4) h = `<h2>準備發表</h2><p>吟遊詩人代表小組，用 2 分鐘說明。</p><div class="task"><h3>發表句型</h3><p>我們發現了＿＿＿＿＿。<br>我們查到的資料是＿＿＿＿＿（出處：＿＿＿＿＿）。<br>我們的想法是＿＿＿＿＿。</p></div>${ta(p, 'p2')}${nextB('完成任務', 'fin')}`;
  }
  return bar + `<div class="panel ${g}">${h}</div>`;
}

/* ========== 學生畫面 ========== */
const INTRO = { e: '快速看完實驗影片，自己分工做實驗，再往更深的問題探究。', d: '抽出你的角色，跟著分段動畫，一步一步完成實驗。' };
const V_S = {
  room(st) {
    const g = group(st), d = unit('demo');
    if (d.st !== 'demo') return head(`${esc(st.name)}，歡迎回來`, '今天的任務老師還沒開放，可以先認識實驗器材。') + `<button class="btn" data-a="go" data-v="equip">去看實驗器材</button>`;
    if (!g) return head(`${esc(st.name)}，歡迎回來`, '老師正在幫你準備任務，等一下就會出現。先來認識實驗器材吧！') + `<button class="btn" data-a="go" data-v="equip">去看實驗器材</button>`;
    const p = st.ref.prog[g], pct = !p ? 0 : p.done ? 100 : Math.round(p.step / LAB[g].length * 100);
    return head(`${esc(st.name)}，歡迎回來`, '') + `<section class="mission ${g}"><div><p>示範單元：${esc(d.name)}</p><h3>你是${TN[g]}</h3><p>${INTRO[g]}</p><button class="btn" data-a="go" data-v="task">${!p ? '開始任務' : p.done ? '看我的任務' : '繼續任務'}</button><div class="meter" role="img" aria-label="完成 ${pct}%"><i style="width:${pct}%"></i></div><small>完成 ${pct}%</small></div>${LILY}</section>${kitBox('demo', g)}`;
  },
  task(st) { const g = group(st); if (!g || unit('demo').st !== 'demo') return V_S.room(st); return `<button class="link" data-a="go" data-v="room">回到我的教室</button>` + flow(g, prog(st, g)) },
  equip: () => vEquip(false),
  u(st, [id]) {
    const u = unit(id); if (!u) return V_S.room(st); if (id === 'demo') return V_S.room(st);
    return `<section class="soon">${TANK}<div><h2>${esc(uName(u))}</h2><p>${stp(u.st)}</p><p>這個單元的任務正在準備中，下面可以先預習。想做任務的話，先到示範區，看看水裡的植物怎麼浮起來吧！</p><button class="btn" data-a="go" data-v="room">回到示範區：水生植物</button></div></section>${unitInfo(u, false)}<h3>${SEM[u.sem]}的單元</h3>${cards(u.sem, false)}`;
  }
};
const LILY = '<svg class="art" viewBox="0 0 320 240" aria-hidden="true"><path d="M0 70Q40 58 80 70T160 70T240 70T320 70V240H0Z" fill="#4cc0d3"/><path d="M0 130Q80 116 160 130T320 130V240H0Z" fill="#1f7a8c"/><path d="M0 214Q90 194 180 212T320 206V240H0Z" fill="#c9a26a"/><path d="M112 78Q124 150 104 214M206 84Q186 150 200 210" stroke="#2f8f5b" stroke-width="9" fill="none"/><g fill="#d7f3ee"><circle cx="118" cy="110" r="3"/><circle cx="118" cy="132" r="3"/><circle cx="115" cy="154" r="3"/><circle cx="198" cy="116" r="3"/><circle cx="194" cy="138" r="3"/><circle cx="193" cy="160" r="3"/></g><ellipse cx="112" cy="76" rx="62" ry="15" fill="#2f8f5b"/><path d="M112 76L150 64L166 72Z" fill="#4cc0d3"/><ellipse cx="216" cy="84" rx="50" ry="12" fill="#3fa36c"/><path d="M196 74Q182 48 204 52Q208 30 218 52Q240 46 228 74Q212 82 196 74Z" fill="#f7b7a3"/><path d="M206 74Q204 54 212 50Q222 54 219 74Z" fill="#fbe3da"/><g fill="#e2603f"><path d="M34 160Q56 142 80 160Q56 178 34 160ZM80 160L96 148V172Z"/><circle cx="46" cy="157" r="3" fill="#12304a"/></g><path d="M262 208Q250 180 264 156M276 208Q290 184 278 160M288 206Q300 190 298 172" stroke="#57b97f" stroke-width="6" fill="none"/></svg>';
const TANK = '<svg class="art" viewBox="0 0 320 240" aria-hidden="true"><rect x="40" y="70" width="240" height="140" rx="10" fill="#d8eef1" stroke="#12304a" stroke-width="6"/><path d="M46 140Q90 130 130 140T210 140T274 140V204H46Z" fill="#4cc0d3"/><path d="M46 192Q120 178 274 190V204H46Z" fill="#c9a26a"/><path d="M100 192Q90 170 104 152M116 192Q128 168 118 150" stroke="#2f8f5b" stroke-width="7" fill="none"/><path d="M190 40H250V54H190ZM196 54L186 128M244 54L254 128M193 78H247M190 104H250" stroke="#a9713a" stroke-width="7" fill="#d9a866"/><path d="M170 168Q190 152 212 168Q190 184 170 168ZM212 168L226 158V178Z" fill="#e2603f"/><circle cx="181" cy="165" r="3" fill="#12304a"/></svg>';
/* 單元細節：學生看預習內容，老師另外看到週次、安全提醒與分層任務草案 */
const actName = (u, c) => { const a = (ACTS[u] || []).find(a => a[0] === c); return a ? a[1] : '' };
const weeksOf = u => (PLAN[u.sem] || []).map((w, i) => [i + 1, w]).filter(([, w]) => w[1].includes(u.no) && u.id === u.sem + u.no);
const drafts = (id, g) => S.draft[id + ':' + g] ?? INFO[id]?.[g].join('\n') ?? '';
function unitInfo(u, teacher) {
  const f = INFO[u.id]; if (!f) return teacher && u.id !== 'demo' ? '<p class="mut">這是自行新增的單元，還沒有內容。</p>' : '';
  const w = weeksOf(u), acts = ACTS[u.id] || [];
  return `<section class="uinfo"><div class="ask"><p>探究問題</p><h3>${f.q}</h3></div>
  <div class="two"><div><h3>${teacher ? '學習重點' : '我會學到'}</h3><ul class="ticks">${f.learn.map(x => `<li>${x}</li>`).join('')}</ul></div>
  <div><h3>活動${f.pg ? '與課本頁碼' : ''}</h3><ol class="acts">${acts.map(([c, n], i) => `<li><b>${c}</b><span>${n}</span>${f.pg ? `<em>第 ${f.pg[i]} 頁</em>` : ''}</li>`).join('')}</ol></div></div>
  <div><h3>關鍵詞</h3><p class="keys">${f.key.map(k => `<span>${k}</span>`).join('')}</p></div>
  ${teacher && w.length ? `<p><b>教學週次：</b>第 ${w[0][0]}–${w.at(-1)[0]} 週（${w[0][1][0].split('-')[0]}–${w.at(-1)[1][0].split('-')[1]}），每週 3 節</p>` : ''}${teacher && f.note ? `<p class="note">${f.note}</p>` : ''}
  <p class="safe all"><b>安全提醒</b>${f.safe}</p></section>
  ${teacher ? `<section class="uinfo"><h3>分層任務草案</h3><p class="mut">一行是一個任務，可以直接修改，會自動儲存。學生看不到草案。</p><div class="two">${['e', 'd'].map(g => `<label class="q">${TN[g]}<textarea id="df-${g}" rows="7" data-draft="${u.id}:${g}">${esc(drafts(u.id, g))}</textarea></label>`).join('')}</div></section>` : ''}
  ${kitBox(u.id, teacher ? 'e' : group(me()) || 'e')}`;
}
/* 今天在哪個學期、第幾週（115 學年度：上學期 2026/8 起，下學期 2027/2 起） */
function nowWeek(sem) {
  const t = new Date(); t.setHours(0, 0, 0, 0);
  return PLAN[sem].findIndex(([d]) => { const [m, n] = d.split('-')[0].split('/').map(Number), a = new Date(sem[1] === 'b' || m < 8 ? 2027 : 2026, m - 1, n), z = new Date(a); z.setDate(a.getDate() + 7); return t >= a && t < z });
}
const weekText = (sem, w) => w[2].length ? w[2].map(x => { const [n, c] = x.split(':'); return `${c} ${actName(sem + n, c)}` }) : w[1].length ? ['科學閱讀與單元統整'] : ['畢業週'];
const weekUnit = (sem, w) => w[1].map(n => esc(uName(unit(sem + n) || { sem, no: n, name: UN[sem][n - 1] })));
const planRows = sem => [['週次', '日期', '單元', '活動', '課本頁碼'], ...PLAN[sem].map((w, i) => [i + 1, w[0], w[1].map(n => `第${n}單元 ${unit(sem + n)?.name || UN[sem][n - 1]}`).join('、'), weekText(sem, w).join('、'), pgs(sem, w)])];
const pgs = (sem, w) => w[2].map(x => { const [n, c] = x.split(':'), i = ACTS[sem + n].findIndex(a => a[0] === c); return INFO[sem + n].pg?.[i] }).filter(Boolean).join('、');
function cards(sem, teacher) {
  return `<div class="ucards">${S.units.filter(u => u.sem === sem).map(u => {
    const n = ['e', 'd'].map(g => (S.kits[u.id + ':' + g] || []).length);
    return teacher ? `<article class="ucard ${u.st}"><label>第 ${u.no} 單元名稱<input id="un-${u.id}" data-uname="${u.id}" value="${esc(u.name)}" placeholder="名稱待填" maxlength="30"></label>
      <label>派發狀態<select id="us-${u.id}" data-ust="${u.id}">${Object.keys(ST).map(k => `<option value="${k}" ${u.st === k ? 'selected' : ''}>${ST[k]}</option>`).join('')}</select></label>
      <p class="mut">${u.id === 'demo' ? '教材已完成，可以操作' : u.st === 'demo' ? '教材還沒放進來，學生仍會看到準備中的提示' : '學生任務待製作'}。材料清單：探索組 ${n[0]} 項、解密組 ${n[1]} 項</p>
      ${INFO[u.id] ? `<button class="btn sm" data-a="go" data-v="u:${u.id}">看單元細節</button>` : ''}
      ${u.id === 'demo' ? '<div class="row"><button class="btn sm" data-a="go" data-v="pv:e">預覽探索組任務</button><button class="btn sm" data-a="go" data-v="pv:d">預覽解密組任務</button></div>' : `<div class="row"><button class="link" data-a="kitgo" data-u="${u.id}">設定材料清單</button><button class="link del" data-a="udel" data-u="${u.id}">刪除單元</button></div>`}</article>`
      : `<button class="ucard ${u.st}" data-a="go" data-v="u:${u.id}"><b>${esc(uName(u))}</b>${stp(u.st)}<span class="mut">${esc(INFO[u.id]?.q || '教材準備中')}</span></button>`
  }).join('')}</div>`;
}

/* ========== 器材查詢 ========== */
let E = { q: '', c: '', kit: false, ku: 'demo', kg: 'e', id: null, on: 0 };
const kk = () => E.ku + ':' + E.kg;
function vEquip(teacher) {
  if (!unit(E.ku)) E.ku = 'demo';
  return head('實驗器材查詢區', '點一下器材，看看每個部位叫什麼、怎麼安全使用。') + (teacher ? `<section class="assign"><label class="tick"><input type="checkbox" id="kiton" data-kiton ${E.kit ? 'checked' : ''}> 編輯實驗材料清單</label>${E.kit ? `<div class="row"><label>單元<select id="ku" data-ku>${S.units.map(u => `<option value="${u.id}" ${E.ku === u.id ? 'selected' : ''}>${u.sem === 'demo' ? '示範區' : SEM[u.sem]}　${esc(uName(u))}</option>`).join('')}</select></label><label>分層任務<select id="kg" data-kg><option value="e" ${E.kg === 'e' ? 'selected' : ''}>探索組</option><option value="d" ${E.kg === 'd' ? 'selected' : ''}>解密組</option></select></label><label class="grow">其他材料（自行填寫）<input id="kx" data-kx value="${esc(S.kitx[kk()])}" placeholder="例如：水盆、剪刀" maxlength="80"></label></div><p>勾選下方器材，立刻加入清單；已選 <b id="kn">${(S.kits[kk()] || []).length}</b> 項。</p>` : ''}</section>` : '') +
    `<div class="find"><label class="grow"><span class="sr">搜尋器材</span><input id="eqq" data-eqq type="search" value="${esc(E.q)}" placeholder="搜尋器材或部位，例如：磁鐵、刻度"></label><div class="chips">${[['', '全部'], ...CATS].map(([c, n]) => `<button data-a="cat" data-c="${c}" aria-pressed="${E.c === c}">${n}</button>`).join('')}</div></div><div id="eqlist">${eqList(teacher)}</div>`;
}
function eqList(teacher) {
  const q = E.q.normalize('NFKC').trim().toLowerCase(), hit = x => !q || q.split(/\s+/).every(w => (x.n + x.k + x.use + x.parts.map(p => p[0]).join()).toLowerCase().includes(w));
  const kit = S.kits[kk()] || [];
  const out = CATS.filter(([c]) => !E.c || E.c === c).map(([c, n]) => { const l = EQUIP.filter(x => x.c === c && hit(x)); return l.length ? `<h3>${n}<small>${l.length} 項</small></h3><div class="eqs">${l.map(x => `<div class="eqc ${teacher && E.kit && kit.includes(x.id) ? 'sel' : ''}"><button data-a="eq" data-id="${x.id}">${eqSvg(x)}<b>${x.n}</b></button>${teacher && E.kit ? `<label><input type="checkbox" id="k-${x.id}" data-kit="${x.id}" ${kit.includes(x.id) ? 'checked' : ''}> 加入清單</label>` : ''}</div>`).join('')}</div>` : '' }).join('');
  return out || `<p class="empty">找不到「${esc(E.q)}」。換一個詞試試，例如：燒杯、磁鐵、觀察。</p>`;
}
function eqOpen() {
  const q = EQUIP.find(x => x.id === E.id), p = q.parts[E.on];
  const h = `<div class="eqd"><div class="eqpic">${eqSvg(q, true, E.on)}<p>點圖上的號碼或部位</p></div><div><h2>${q.n}</h2><p>${q.use}</p>
  <div class="parts" role="group" aria-label="構造部位">${q.parts.map((x, i) => `<button data-a="part" data-i="${i}" aria-pressed="${i === E.on}"><i>${i + 1}</i>${x[0]}</button>`).join('')}</div>
  <div class="pinfo" aria-live="polite"><h3>${p[0]}</h3><p><b>功能</b>${p[1]}</p><p class="safe"><b>安全</b>${p[2]}</p></div><p class="safe all"><b>使用${q.n}時</b>${q.safe}</p></div></div>`;
  const y = dlg.scrollTop, open = dlg.open; modal(h, 'wide'); if (open) dlg.scrollTop = y;
}

/* ========== 教師畫面 ========== */
const stay = p => p.demo ?? Math.min(999, (Date.now() - p.at) / 60000);
const where = (g, p) => p.done ? '已完成' : LAB[g][p.step] + (g === 'd' && p.step === 1 ? `：${STEPS[p.i].t}` : '');
const avg = a => { a = a.filter(x => x != null); return a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : '—' };
function liveRosterView() {
  const l = sorted(ui.cls), has = s => LV.students[ui.cls + '-' + s.no], code = s => LV.codes[ui.cls + '-' + s.no]?.code, n = l.filter(s => !has(s)).length;
  return head('班級與學生代碼', `${ui.cls} 班共 ${l.length} 人，${l.length - n} 人已開通。姓名只存在這台電腦，不會上傳。`, clsTabs()) + `<div class="tools">${l.length ? `<button class="btn sm" data-a="open" ${n ? '' : 'disabled'}>${n ? `開通 ${n} 個帳號` : '全班都已開通'}</button><button class="btn sm ghost" data-a="print">列印代碼小卡</button><button class="btn sm ghost" data-a="codes" data-f="xlsx">匯出代碼 Excel</button>` : '<button class="btn sm" data-a="test3">加入 3 位測試學生</button>'}<button class="btn sm ghost" data-a="up" data-m="roster">匯入名單</button><button class="link" data-a="sample" data-m="roster" data-f="xlsx">下載名單範例</button></div>
  <div class="scroll"><table class="edit"><thead><tr><th>座號</th><th>姓名</th><th>組別</th><th>學生代碼</th><th></th></tr></thead><tbody>${l.map(s => `<tr><td>${s.no}</td><td><input id="nm-${s.id}" data-nm="${s.id}" value="${esc(s.name)}" maxlength="20" aria-label="${s.no} 號姓名"></td><td>${pill(group(s))}</td><td>${has(s) ? `<code>${esc(code(s) || '')}</code>` : '<span class="mut">未開通</span>'}</td><td class="r">${has(s) ? `<button class="link" data-a="recode" data-n="${s.no}">換代碼</button>` : ''}<button class="link del" data-a="del" data-id="${s.id}" aria-label="刪除 ${esc(s.name)}">刪除</button></td></tr>`).join('') || '<tr><td colspan="5">還沒有學生。請先用測試學生試一次，再匯入名單。</td></tr>'}</tbody></table></div>
  <form class="tools add" id="addf"><label>座號<input id="an" class="n" inputmode="numeric" value="${(l.at(-1)?.no || 0) + 1}"></label><label>姓名<input id="am" maxlength="20" placeholder="新學生姓名"></label><button type="button" class="btn sm" data-a="add">新增學生</button>${l.length ? '<button type="button" class="link del" data-a="clear">清空本班名單</button>' : ''}</form><p class="mut">還沒有前測成績的學生，請到「前測與分組」手動選組別，學生才看得到任務。</p>`;
}
const V_T = {
  over() {
    const L = sorted(ui.cls).map(s => { const p = LV ? LV.progress[ui.cls + '-' + s.no] : group(s) && s.prog[group(s)], g = LV && p ? p.g : group(s); return { s, g, p, m: p && !p.done ? stay(p) : 0 } });
    const run = L.filter(x => x.p && !x.p.done), fin = L.filter(x => x.p?.done), help = run.filter(x => x.m >= 4);
    const od = x => !x.p ? 3 : x.p.done ? 2 : x.m >= 4 ? 0 : 1;
    L.sort((a, b) => od(a) - od(b) || a.s.no - b.s.no);
    return head('課堂進度', '示範單元：水生植物。同一步停留超過 4 分鐘會標示「建議關注」。' + (LV ? '學生每完成一步就會自動更新。' : ''), clsTabs()) + thisWeek() + `<div class="stats"><div><b>${run.length}</b>進行中</div><div><b>${fin.length}</b>已完成</div><div class="hot"><b>${help.length}</b>建議關注</div><div><b>${L.length - run.length - fin.length}</b>還沒開始</div></div>
    <div class="scroll"><table><thead><tr><th>座號</th><th>姓名</th><th>組別</th><th>角色</th><th>目前步驟</th><th class="r">停留（分）</th><th>狀態</th><th>${LV ? '畫面' : '作答'}</th></tr></thead><tbody>${L.map(({ s, g, p, m }) => `<tr class="${m >= 4 ? 'help' : ''}"><td>${s.no}</td><td>${esc(s.name)}</td><td>${pill(g)}</td><td>${p ? esc(p.role || p.roles.join('、') || '未選') : ''}</td><td>${p ? where(g, p) : ''}</td><td class="r">${p && !p.done ? m.toFixed(1) : ''}</td><td>${!p ? '還沒開始' : p.done ? '完成' : m >= 4 ? '<span class="pill hot">建議關注</span>' : '進行中'}</td><td>${LV ? (p ? `<button class="link" data-a="go" data-v="mir:${ui.cls}:${s.no}">查看</button>` : '') : p && Object.values(p.notes).some(Boolean) ? `<button class="link" data-a="notes" data-id="${s.id}">查看</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
  },
  mir(_, [c, no]) {
    const p = LV?.progress[c + '-' + no], s = S.classes[c]?.find(s => s.no === +no); if (!p) return V_T.over();
    mir = { g: p.g, p }; let h; try { h = flow(p.g, p) } finally { mir = null }
    const ago = Math.max(0, Math.round((Date.now() - p.seen) / 1000));
    return `<div class="note">${c} 班 ${no} 號 ${esc(s?.name || '')} 的畫面，最後更新：${ago < 60 ? ago + ' 秒前' : Math.round(ago / 60) + ' 分鐘前'}。這裡只能看，不能操作。<button class="link" data-a="go" data-v="over">回到課堂進度</button></div><div class="mir" inert>${h}</div>`;
  },
  roster() {
    if (LV) return liveRosterView();
    const l = sorted(ui.cls);
    return head('班級與學生代碼', `${ui.cls} 班共 ${l.length} 人。姓名和座號可以直接在表格裡修改。`, clsTabs()) + `<div class="tools">${real ? '' : '<button class="btn sm" data-a="gen">一鍵產生全班代碼</button><button class="btn sm ghost" data-a="print">列印代碼小卡</button><button class="btn sm ghost" data-a="codes" data-f="xlsx">匯出 Excel</button><button class="btn sm ghost" data-a="codes" data-f="csv">匯出 CSV</button>'}<button class="btn sm ghost" data-a="up" data-m="roster">匯入名單</button><button class="link" data-a="sample" data-m="roster" data-f="xlsx">下載名單範例</button></div>${real ? '<p class="note">真實班級資料目前只供老師查看，學生還不能用它登入，所以這裡不提供登入代碼。</p>' : ''}
    <div class="scroll"><table class="edit"><thead><tr><th>座號</th><th>姓名</th><th>組別</th>${real ? '' : '<th>學生代碼</th>'}<th></th></tr></thead><tbody>${l.map(s => `<tr><td><input class="n" id="no-${s.id}" data-no="${s.id}" value="${s.no}" inputmode="numeric" aria-label="座號"></td><td><input id="nm-${s.id}" data-nm="${s.id}" value="${esc(s.name)}" maxlength="20" aria-label="${s.no} 號姓名"></td><td>${pill(group(s))}</td>${real ? '' : `<td><code>${esc(s.code || '尚未產生')}</code></td>`}<td class="r">${real ? '' : `<button class="link" data-a="gen1" data-id="${s.id}">換代碼</button>`}<button class="link del" data-a="del" data-id="${s.id}" aria-label="刪除 ${esc(s.name)}">刪除</button></td></tr>`).join('')}</tbody></table></div>
    <form class="tools add" id="addf"><label>座號<input id="an" class="n" inputmode="numeric" value="${(l.at(-1)?.no || 0) + 1}"></label><label>姓名<input id="am" maxlength="20" placeholder="新學生姓名"></label><button type="button" class="btn sm" data-a="add">新增學生</button><button type="button" class="link del" data-a="clear">清空本班名單</button></form>`;
  },
  pre() {
    const l = sorted(ui.cls), col = g => l.filter(s => group(s) === g);
    return head('前測與分組', '上傳前測成績後，系統依標準分數自動分組，也可以手動調整。') + `<section class="drop" id="drop"><div><h3>上傳前測成績</h3><p>把 CSV 或 Excel 檔拖到這裡，或按按鈕選擇檔案。檔案有「班級」欄位時，可以一次匯入四個班；沒有的話會匯入 ${ui.cls} 班。</p></div><div class="tools"><button class="btn" data-a="up" data-m="pre">選擇檔案</button><button class="link" data-a="sample" data-m="pre" data-f="xlsx">下載 Excel 範例</button><button class="link" data-a="sample" data-m="pre" data-f="csv">下載 CSV 範例</button></div></section>
    <section class="thr"><label for="th">分組標準：<b id="thv">${S.th}</b> 分以上是探索組，未滿是解密組</label><input id="th" type="range" min="40" max="95" value="${S.th}" data-th></section>
    <h3>各班前測分布</h3><p class="key"><span><i class="e"></i>探索組</span><span><i class="d"></i>解密組</span></p><div id="hist">${hist()}</div>
    <div class="head sub"><h3>${ui.cls} 班分組名單</h3>${clsTabs()}</div><div class="teams">${[['e', '探索組'], ['d', '解密組'], [null, '未分組（還沒有前測成績）']].map(([g, n]) => { const c = col(g); return g || c.length ? `<div class="tm ${g || 'n'}"><h4>${n}<small>${c.length} 人</small></h4>${c.map(s => `<div><span>${s.no} ${esc(s.name)}</span><span class="mut">${s.sc.pre ?? '未測'}${s.grp ? '・手動' : ''}</span><select id="g-${s.id}" data-grp="${s.id}" aria-label="${esc(s.name)}的組別"><option value="" ${s.grp ? '' : 'selected'}>自動</option><option value="e" ${s.grp === 'e' ? 'selected' : ''}>探索組</option><option value="d" ${s.grp === 'd' ? 'selected' : ''}>解密組</option></select></div>`).join('')}</div>` : '' }).join('')}</div>
    <button class="btn sm ghost" data-a="auto">全班改回依前測自動分組</button>`;
  },
  grades() {
    const l = sorted(ui.cls);
    return head('成績表', '直接點分數就能修改，按 Enter 跳到下一位。空白表示還沒有成績。可以一次選四個班的學校成績匯出檔。', clsTabs()) + `<div class="tools"><button class="btn sm" data-a="up" data-m="grades">匯入成績</button><button class="btn sm ghost" data-a="exp" data-f="xlsx">匯出 Excel</button><button class="btn sm ghost" data-a="exp" data-f="csv">匯出 CSV</button><button class="btn sm ghost" data-a="exp" data-f="all">四班匯出成一個 Excel</button><button class="link" data-a="sample" data-m="grades" data-f="xlsx">下載成績範例</button></div>
    <div class="scroll"><table class="edit gr"><thead><tr><th>座號</th><th>姓名</th><th>組別</th>${S.cols.map(c => `<th>${esc(c.name)}${c.k === 'pre' ? '' : `<button class="cx" data-a="cdel" data-c="${c.id}" aria-label="刪除${esc(c.name)}欄位">✕</button>`}</th>`).join('')}</tr></thead><tbody>${l.map((s, r) => `<tr><td>${s.no}</td><td>${esc(s.name)}</td><td id="gp-${s.id}">${pill(group(s))}</td>${S.cols.map((c, k) => c.k === 'avg' ? `<td id="va-${s.id}-${c.id}">${val(s, c) ?? ''}</td>` : `<td><input class="n" id="sc-${r}-${k}" data-sc="${s.id}" data-c="${c.id}" value="${s.sc[c.id] ?? ''}" inputmode="decimal" aria-label="${esc(s.name)} ${esc(c.name)}"></td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr><td></td><th>全班平均</th><td></td>${S.cols.map(c => `<td id="av-${c.id}">${avg(l.map(s => val(s, c)))}</td>`).join('')}</tr></tfoot></table></div>
    <div class="tools"><button class="btn sm ghost" data-a="cadd" data-k="w">新增習作欄位</button><button class="btn sm ghost" data-a="cadd" data-k="r">新增複習考欄位</button></div>`;
  },
  equip: () => vEquip(true),
  units() { return head('單元管理', '設定每個單元的名稱與派發狀態，學生側欄會同步更新。') + `<h3>示範區</h3>${cards('demo', true)}<div class="head sub"><h3>學期單元</h3><div class="seg" role="group" aria-label="選擇學期">${Object.keys(SEM).map(k => `<button data-a="sem" data-k="${k}" aria-pressed="${ui.sem === k}">${SEM[k]}</button>`).join('')}</div></div>${cards(ui.sem, true)}<button class="btn sm ghost" data-a="uadd">在${SEM[ui.sem]}新增單元</button><p class="mut">單元名稱與活動依您提供的 115 學年度康軒版課程計畫整理。</p>` },
  u(_, [id]) {
    const u = unit(id); if (!u) return V_T.units(); const demo = id === 'demo'; if (!demo) ui.sem = u.sem;
    return `<button class="link" data-a="go" data-v="units">回到單元管理</button>` + head(`${demo ? '示範區' : SEM[u.sem]}　${esc(uName(u))}`, '', `<label class="stsel">派發狀態<select id="us-${u.id}" data-ust="${u.id}">${Object.keys(ST).map(k => `<option value="${k}" ${u.st === k ? 'selected' : ''}>${ST[k]}</option>`).join('')}</select></label>`) +
      (demo ? `<p>對應四上第二單元「水生生物與環境」的活動 2-1 認識水生植物，課本第 48–57 頁。</p><div class="row"><button class="btn sm" data-a="go" data-v="pv:e">預覽探索組任務</button><button class="btn sm" data-a="go" data-v="pv:d">預覽解密組任務</button><button class="btn sm ghost" data-a="go" data-v="u:4a2">看四上第二單元細節</button></div>${kitBox('demo', 'e')}`
        : unitInfo(u, true) + `<div class="row"><button class="btn sm ghost" data-a="kitgo" data-u="${u.id}">修改材料清單</button>${id === '4a2' ? '<button class="btn sm" data-a="go" data-v="u:demo">看示範區任務</button>' : ''}</div>`);
  },
  plan() {
    const k = ui.sem, n = nowWeek(k);
    return head('學期進度', '依 115 學年度康軒版課程計畫，每週 3 節。', `<button class="btn sm ghost" data-a="planx">匯出 Excel</button>`) + `<div class="seg" role="group" aria-label="選擇學期">${Object.keys(SEM).map(x => `<button data-a="sem" data-k="${x}" aria-pressed="${k === x}">${SEM[x]}</button>`).join('')}</div>
    <div class="scroll"><table class="wrapt"><thead><tr><th>週次</th><th>日期</th><th>單元</th><th>活動</th><th>課本頁碼</th></tr></thead><tbody>${PLAN[k].map((w, i) => `<tr class="${i === n ? 'help' : ''}"><td>${i + 1}${i === n ? ' <span class="pill hot">本週</span>' : ''}</td><td>${w[0]}</td><td>${w[1].map((u, j) => unit(k + u) ? `<button class="link" data-a="go" data-v="u:${k + u}">${weekUnit(k, w)[j]}</button>` : weekUnit(k, w)[j]).join('')}</td><td>${weekText(k, w).join('<br>')}</td><td>${pgs(k, w)}</td></tr>`).join('')}</tbody></table></div>${k > '5' ? '<p class="mut">五、六年級還沒有課本檔案，所以沒有頁碼。</p>' : k === '3b' ? '<p class="mut">您提供的三下課本中，天氣是第三單元、動物是第四單元；這裡的順序依課程計畫，頁碼依課本。</p>' : ''}`;
  },
  pv(_, [g]) { if (!TN[g]) return V_T.units(); return `<div class="note">老師預覽：這是${TN[g]}學生看到的任務，操作不會存檔。<button class="link" data-a="go" data-v="units">結束預覽</button></div>` + flow(g, prog(null, g)) + kitBox('demo', g) },
  set() {
    if (LV) return head('設定', '') + `<section class="box"><h3>檢查連線與權限</h3><p>第一次使用、或修改 Firebase 規則後，請按一次。會用一個測試帳號，實際確認學生看不到別人的資料。</p><button class="btn" data-a="check">開始檢查</button><ol id="chk" class="chk"></ol></section><section class="box"><h3>清除 ${ui.cls} 班的學習紀錄</h3><p>學生的步驟和作答會從雲端永久刪除，帳號和代碼會保留。適合每次課堂開始前、或研究結束後使用。</p>${clsTabs()}<button class="btn ghost" data-a="wipe">清除 ${ui.cls} 班紀錄</button></section><section class="box"><h3>資料存在哪裡</h3><p><b>雲端（Firebase）：</b>班級、座號、組別、登入代碼、學生的步驟和作答。</p><p><b>只在這台電腦：</b>學生姓名、前測與各項成績。換電腦時需要重新匯入。</p><p>教師密碼請到 Firebase 的「Authentication」修改。</p></section>`;
    return head('設定', '') + `<section class="box"><h3>重置示範資料</h3><p>把四個班的學生、代碼、成績、學生作答、單元狀態和材料清單，全部還原成一開始的模擬資料。教師帳號密碼不會改變。</p><button class="btn" data-a="reset">重置示範資料</button></section>
    <section class="box"><h3>修改教師帳號密碼</h3><form id="pwform" class="pw"><label>目前帳號<input id="pou" autocomplete="off"></label><label>目前密碼<input id="po" type="password" autocomplete="current-password"></label><label>新帳號<input id="pu" autocomplete="off"></label><label>新密碼（至少 8 個字）<input id="pn" type="password" autocomplete="new-password"></label><label>再輸入一次新密碼<input id="pn2" type="password" autocomplete="new-password"></label><p class="err" id="pwerr" role="alert"></p><button class="btn sm">更新</button></form></section>
    <section class="box"><h3>資料存在哪裡</h3><p><b>示範資料</b>只存在這台裝置的這個瀏覽器裡，清除瀏覽資料會一起消失。懂電腦的人可能從瀏覽器看到，所以請不要把真實學生資料匯入示範資料。</p>${hasReal || real ? '<p><b>我的班級</b>存在這個網頁的資料庫，只有用您自己的 Claude 帳號開啟網頁才讀得到，換電腦也能看。' : '<p>這裡只有示範資料，可以放心試用。'}</p></section>`;
  }
};
function thisWeek() {
  for (const t of 'ab') { const k = ui.cls[0] + t, n = nowWeek(k); if (n >= 0) { const w = PLAN[k][n]; return `<p class="week"><b>${SEM[k]}第 ${n + 1} 週（${w[0]}）</b>${w[1].map((u, j) => `<button class="link" data-a="go" data-v="u:${k + u}">${weekUnit(k, w)[j]}</button>`).join('')}<span>${weekText(k, w).join('、')}</span></p>` } }
  return '';
}
/* 前測分布：每 10 分一組，依組別上色 */
function hist() {
  return CLS.map(c => {
    const l = S.classes[c], bins = Array.from({ length: 10 }, () => ({ e: 0, d: 0 }));
    l.forEach(s => { if (s.sc.pre != null) bins[Math.min(9, Math.floor(s.sc.pre / 10))][group(s)]++ });
    const mx = Math.max(8, ...bins.map(b => b.e + b.d)), n = g => l.filter(s => group(s) === g).length, no = l.filter(s => s.sc.pre == null).length;
    return `<figure><figcaption><b>${c} 班</b><span>平均 ${avg(l.map(s => s.sc.pre))}</span></figcaption><div class="bars">${bins.map((b, i) => { const t = b.e + b.d, r = `${i * 10}–${i === 9 ? 100 : i * 10 + 9} 分`; return `<div tabindex="0" data-tip="${r}：${t} 人${b.e && b.d ? `（探索 ${b.e}、解密 ${b.d}）` : ''}" aria-label="${r} ${t} 人"><em>${t || ''}</em>${b.e ? `<i class="e" style="height:${b.e / mx * 100}%"></i>` : ''}${b.d ? `<i class="d" style="height:${b.d / mx * 100}%"></i>` : ''}</div>` }).join('')}</div><div class="ax"><span>0</span><span>50</span><span>100 分</span></div><p>探索組 <b>${n('e')}</b> 人，解密組 <b>${n('d')}</b> 人${no ? `，未測 ${no} 人` : ''}</p></figure>`;
  }).join('');
}
function after() { const d = $('#drop'); if (d) { d.ondragover = e => { e.preventDefault(); d.classList.add('over') }; d.ondragleave = () => d.classList.remove('over'); d.ondrop = e => { e.preventDefault(); d.classList.remove('over'); const f = [...e.dataTransfer.files]; if (f.length) readFiles(f, 'pre') } } }

/* ========== 事件 ========== */
const find = id => Object.values(S.classes).flat().find(s => s.id === id);
const TA = new Set(['open', 'recode', 'test3', 'check', 'wipe', 'src', 'cls', 'gen', 'gen1', 'print', 'codes', 'up', 'sample', 'del', 'add', 'clear', 'auto', 'exp', 'cdel', 'cadd', 'sem', 'planx', 'uadd', 'udel', 'kitgo', 'reset', 'notes', 'doImport']);
const A = {
  close: () => dlg.close(), yes: () => { dlg.close(); onYes?.() },
  tab: d => { L = { ...L, tab: d.t, err: Date.now() < L.until ? L.err : '' }; render() },
  lc: d => { L.cls = d.c; render() }, ln: d => { L.no = +d.n; L.err = ''; render() }, lb: () => { if (L.no) L.no = null; else L.cls = null; L.err = ''; render() },
  src: d => { if (d.s === '1') { if (!real) { sess.view = 'grades'; toast('正在讀取我的班級…'); openReal() } } else { closeReal(); keep(); render() } },
  logout: async () => { if (LV) { const b = $('.out'); b.disabled = true; b.textContent = '登出中…'; await LV.logout() } closeReal(); sess = {}; pv = null; E = { q: '', c: '', kit: false, ku: 'demo', kg: 'e', id: null, on: 0 }; keep(); render(); scrollTo(0, 0) },
  side: () => { ui.side = !ui.side; keep(); render() },
  go: d => { sess.view = d.v; if (d.v.startsWith('pv')) pv = null; if (innerWidth < 900) ui.side = false; keep(); render(); scrollTo(0, 0) },
  /* 學生任務 */
  draw: () => { const { p } = ctx(), n = Object.keys(ROLES).filter(r => r !== p.role); step(p => p.role = n[Math.floor(Math.random() * n.length)]) },
  next: () => step(p => { p.step++; p.i = 0 }), back: () => step(p => { p.step--; p.i = p.step === 1 && ctx().g === 'd' ? 4 : 0 }),
  sn: () => step(p => { p.tick[p.i] = true; if (p.i === 4) p.step = 2; else p.i++ }), sp: () => step(p => { if (p.i) p.i--; else p.step = 0 }),
  fin: () => step(p => p.done = true), redo: () => step(p => { p.done = false; p.step = 0; p.i = 0 }),
  ans: d => { const { p } = ctx(); (p.ans ||= {})[d.k] = d.x; if (!sess.t) save(); render() },
  role: d => { const { p } = ctx(); p.roles = p.roles.includes(d.r) ? p.roles.filter(x => x !== d.r) : [...p.roles, d.r]; if (!sess.t) save(); render() },
  /* 器材 */
  cat: d => { E.c = d.c; $$('.find .chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === E.c)); $('#eqlist').innerHTML = eqList(!!sess.t) },
  eq: d => { E.id = d.id; E.on = 0; eqOpen() }, part: d => { E.on = +d.i; eqOpen(); dlg.querySelector(`.parts [data-i="${E.on}"]`)?.focus({ preventScroll: true }) },
  /* 教師 */
  cls: d => { ui.cls = d.c; if (LV) LV.watch(d.c); keep(); render() }, sem: d => { ui.sem = d.k; if (sess.view.startsWith('u:')) sess.view = 'units'; keep(); render() },
  open: async () => {
    const b = $('[data-a=open]'), l = sorted(ui.cls).filter(s => !LV.students[ui.cls + '-' + s.no]).map(s => ({ no: s.no, g: group(s) })); b.disabled = true;
    try { await LV.provision(ui.cls, l, (n, t) => { const x = $('[data-a=open]'); if (x) { x.disabled = true; x.textContent = `開通中 ${n}/${t}` } }); toast('帳號都開通了，可以列印代碼小卡') } catch (e) { toast(e.code === 'auth/too-many-requests' ? '開通太多帳號，請一小時後再繼續' : LV.why(e)) } render();
  },
  recode: d => ask('更換代碼？', `${ui.cls} 班 ${+d.n} 號的舊代碼會失效。`, '更換', async () => { try { await LV.recode(ui.cls, +d.n); toast('已更換代碼') } catch (e) { toast(LV.why(e)) } }),
  test3: () => { S.classes[ui.cls].push(...[1, 2, 3].map(n => ({ id: uid(), no: n, name: '測試' + n, code: '', grp: n === 1 ? 'e' : 'd', sc: {}, prog: {} }))); save(); render(); toast('已加入 3 位測試學生，接著按「開通」') },
  check: async () => { const b = $('[data-a=check]'), o = $('#chk'); b.disabled = true; o.innerHTML = ''; let bad = 0, n = 0; try { await LV.check((t, ok, w) => { n++; if (!ok) bad++; const li = document.createElement('li'); li.className = ok ? 'ok' : 'bad'; li.textContent = (ok ? '通過：' : '沒通過：') + t + (w ? `（${w}）` : ''); o.append(li) }) } catch (e) { bad++; toast(LV.why(e)) } const p = document.createElement('p'); p.innerHTML = bad ? '<b>還不能給學生用。</b>請把上面的結果截圖給我。' : `<b>${n} 項都通過，可以開始測試。</b>`; o.after(p); b.disabled = false },
  wipe: () => ask(`清除 ${ui.cls} 班的學習紀錄？`, '雲端上的步驟和作答會永久刪除，不能復原。', '永久清除', async () => { try { await LV.wipe(); toast('已清除') } catch (e) { toast(LV.why(e)) } }),
  gen: () => ask('重新產生全班代碼？', `${ui.cls} 班的舊代碼會全部失效，需要重新發小卡給學生。`, '產生新代碼', () => change(`已產生 ${ui.cls} 班新代碼`, () => { const u = allCodes(); S.classes[ui.cls].forEach(s => s.code = newCode(u)) })),
  gen1: d => change('已更換代碼', () => { find(d.id).code = newCode(allCodes()) }),
  codes: d => { const n = `${ui.cls}_學生代碼_${today()}`; d.f === 'csv' ? outCsv(n, codeRows(ui.cls)) : outXlsx(n, [[ui.cls, codeRows(ui.cls)]]) },
  print: () => {
    if (inClaude) { saveFile(`${ui.cls}_代碼小卡.html`, printDoc(ui.cls), 'text/html'); return }
    $('#pf')?.remove(); const f = document.createElement('iframe'); f.id = 'pf'; f.srcdoc = printDoc(ui.cls); document.body.append(f);
  },
  del: d => { const s = find(d.id); if (LV) return ask(`刪除 ${s.no} 號？`, '雲端上的學習紀錄也會一起永久刪除。', '刪除', async () => { try { await LV.remove(ui.cls, [s.no]); S.classes[ui.cls] = S.classes[ui.cls].filter(x => x !== s); save(); render(); toast('已刪除') } catch (e) { toast(LV.why(e)) } }); change(`已刪除 ${s.no} 號 ${s.name}`, () => S.classes[ui.cls] = S.classes[ui.cls].filter(x => x !== s)) },
  add: () => { const no = +$('#an').value, nm = $('#am').value.trim(); if (!Number.isInteger(no) || no < 1 || no > 99) return toast('座號請填 1 到 99'); if (!nm) return toast('請填姓名'); if (S.classes[ui.cls].some(s => s.no === no)) return toast(`${no} 號已經有人了`); change(`已新增 ${no} 號 ${nm}`, () => S.classes[ui.cls].push({ id: uid(), no, name: nm, code: newCode(allCodes()), grp: null, sc: {}, prog: {} })) },
  clear: () => LV ? ask('清空本班名單？', '全班的學習紀錄也會從雲端永久刪除。', '清空', async () => { try { await LV.remove(ui.cls, S.classes[ui.cls].map(s => s.no)); S.classes[ui.cls] = []; save(); render(); toast('已清空') } catch (e) { toast(LV.why(e)) } }) : ask('清空本班名單？', `${ui.cls} 班所有學生、代碼和成績都會移除。適合換成真正的班級名單前使用。`, '清空', () => change(`已清空 ${ui.cls} 班`, () => S.classes[ui.cls] = [])),
  auto: () => change('已改回自動分組', () => S.classes[ui.cls].forEach(s => s.grp = null)),
  up: d => { const f = $('#file'); f.value = ''; f.dataset.m = d.m; f.click() },
  sample: d => { const n = { roster: '名單', pre: '前測', grades: '成績' }[d.m] + '匯入範例', r = sample(d.m); d.f === 'csv' ? outCsv(n, r) : outXlsx(n, [['範例', r]]) },
  doImport: () => {
    const p = plan, ren = $('#ren')?.checked; dlg.close(); const cls = p.rows[0].cls; if (!p.rows.some(r => r.cls === ui.cls)) ui.cls = cls; keep();
    change(`已匯入 ${p.rows.length} 位學生的資料`, () => {
      S.cols.push(...p.newCols); const u = allCodes();
      for (const r of p.rows) { let s = S.classes[r.cls].find(s => s.no === r.no); if (!s) S.classes[r.cls].push(s = { id: uid(), no: r.no, name: r.name, code: newCode(u), grp: null, sc: {}, prog: {} }); if ((p.mode === 'roster' || ren) && r.name) s.name = r.name; Object.assign(s.sc, r.vals); if (p.mode === 'pre' && 'pre' in r.vals) s.grp = null }
    });
  },
  exp: d => { const n = `${d.f === 'all' ? '四班' : ui.cls}_成績表_${today()}`; d.f === 'csv' ? outCsv(n, gradeRows(ui.cls)) : outXlsx(n, (d.f === 'all' ? CLS : [ui.cls]).map(c => [c, gradeRows(c)])) },
  cadd: d => { const w = d.k === 'w' ? '習作' : '複習考'; let n = 1; while (S.cols.some(c => c.name === w + n)) n++; change(`已新增「${w + n}」`, () => { const at = d.k === 'w' ? S.cols.findLastIndex(c => c.k !== 'r') + 1 : S.cols.length; S.cols.splice(at, 0, { id: 'c' + Date.now().toString(36), name: w + n, k: d.k }) }) },
  cdel: d => { const c = S.cols.find(c => c.id === d.c); ask(`刪除「${esc(c.name)}」？`, '四個班在這一欄的分數都會移除。', '刪除欄位', () => change(`已刪除「${c.name}」`, () => { S.cols = S.cols.filter(x => x.id !== d.c && !x.of?.includes(d.c)); Object.values(S.classes).flat().forEach(s => delete s.sc[d.c]) })) },
  planx: () => outXlsx(`${SEM[ui.sem]}_學期進度_${today()}`, [[SEM[ui.sem], planRows(ui.sem)]]),
  uadd: () => change('已新增單元', () => { const n = Math.max(0, ...S.units.filter(u => u.sem === ui.sem).map(u => u.no)) + 1; S.units.push({ id: ui.sem + 'x' + Date.now().toString(36), sem: ui.sem, no: n, name: '', st: 'plan' }) }),
  udel: d => { const u = unit(d.u); change('已刪除單元', () => { S.units = S.units.filter(x => x !== u); for (const g of 'ed') { delete S.kits[u.id + ':' + g]; delete S.kitx[u.id + ':' + g] } }) },
  kitgo: d => { E.kit = true; E.ku = d.u; sess.view = 'equip'; keep(); render(); scrollTo(0, 0) },
  notes: d => { const s = find(d.id), p = s.prog[group(s)]; modal(`<h2>${s.no} 號 ${esc(s.name)} 的作答</h2>${Object.entries(p.notes).filter(x => x[1]).map(([k, v]) => `<h3>${NOTE[k]}</h3><p class="ans">${esc(v)}</p>`).join('')}`, 'small') },
  reset: () => real ? toast('請先切回示範資料，再重置') : ask('重置示範資料？', '目前所有修改都會還原成一開始的模擬資料。需要保留的成績請先匯出。', '確定重置', () => change('已還原示範資料', () => { S = seed() }))
};
document.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (!t || t.disabled) return; const a = t.dataset.a; if (TA.has(a) && !sess.t) return; A[a]?.(t.dataset) });
$('#file').onchange = e => { const f = e.target.files[0]; if (f && sess.t) readFiles([...e.target.files], e.target.dataset.m) };

document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (d.note) { const { p } = ctx(); p.notes[d.note] = t.value; if (!sess.t) save() }
  if ('eqq' in d) { E.q = t.value; if (!e.isComposing) $('#eqlist').innerHTML = eqList(!!sess.t) }
  if (!sess.t) return;
  if ('th' in d) { S.th = +t.value; $('#thv').textContent = S.th; $('#hist').innerHTML = hist() }
  if (d.draft) { S.draft[d.draft] = t.value; save() }
  if ('kx' in d) { S.kitx[kk()] = t.value; save() }
});
document.addEventListener('compositionend', e => { if ('eqq' in e.target.dataset) { E.q = e.target.value; $('#eqlist').innerHTML = eqList(!!sess.t) } });
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (d.tick) { const { p } = ctx(); p.tick[d.tick] = t.checked; if (!sess.t) save() }
  if (!sess.t) return;
  if (d.sc) {
    const s = find(d.sc), v = t.value.normalize('NFKC').trim(), n = Number(v);
    if (v && (!isFinite(n) || n < 0 || n > 100)) { t.value = s.sc[d.c] ?? ''; t.classList.add('bad'); setTimeout(() => t.classList.remove('bad'), 1500); return toast('分數請填 0 到 100，已還原成原本的分數') }
    s.sc[d.c] = v ? r2(n) : null; t.value = s.sc[d.c] ?? ''; save();
    $('#gp-' + s.id).innerHTML = pill(group(s)); for (const c of S.cols) { if (c.id === d.c || c.of?.includes(d.c)) $('#av-' + c.id).textContent = avg(S.classes[ui.cls].map(x => val(x, c))); if (c.of?.includes(d.c)) $(`#va-${s.id}-${c.id}`).textContent = val(s, c) ?? '' }
  }
  if (d.nm) { const v = t.value.trim(); if (v) { find(d.nm).name = v; save() } else { t.value = find(d.nm).name; toast('姓名不能空白') } }
  if (d.no) { const s = find(d.no), n = Number(t.value.normalize('NFKC')); if (!Number.isInteger(n) || n < 1 || n > 99) { t.value = s.no; toast('座號請填 1 到 99') } else if (S.classes[ui.cls].some(x => x !== s && x.no === n)) { t.value = s.no; toast(`${n} 號已經有人了`) } else { s.no = n; save(); render() } }
  if ('th' in d) { save(); render() }
  if (d.grp) { find(d.grp).grp = t.value || null; save(); render() }
  if (d.uname) { unit(d.uname).name = t.value.trim(); save(); render() }
  if (d.ust) { unit(d.ust).st = t.value; save(); render() }
  if ('kiton' in d) { E.kit = t.checked; render() }
  if ('ku' in d) { E.ku = t.value; render() } if ('kg' in d) { E.kg = t.value; render() }
  if (d.kit) { const k = S.kits[kk()] ||= []; S.kits[kk()] = t.checked ? [...k, d.kit] : k.filter(x => x !== d.kit); save(); t.closest('.eqc').classList.toggle('sel', t.checked); $('#kn').textContent = S.kits[kk()].length }
});
document.addEventListener('keydown', e => {
  if (e.isComposing) return;
  const m = e.target.id?.match(/^sc-(\d+)-(\d+)$/);
  if (m && ['Enter', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); const n = $(`#sc-${+m[1] + (e.key === 'ArrowUp' ? -1 : 1)}-${m[2]}`); if (n) { n.focus(); n.select() } else e.target.blur() }
  if (e.key === 'Enter' && e.target.id === 'am') { e.preventDefault(); A.add() }
});

if (innerWidth < 900) ui.side = false;
if (LV) {
  LV.on = k => {
    if (k === 'state') { const e = $('#sync'); if (e) { e.className = 'sync ' + LV.state; e.textContent = SY[LV.state] } return }
    if (k === 'err') return toast(LV.err);
    if (k === 'site' || k === 'me') { liveSite(); if (sess.sid && !document.activeElement?.matches('textarea')) render(); return }
    if (!sess.t || dlg.open || document.activeElement?.matches('.edit input, .add input, .uinfo textarea')) return;
    const v = sess.view.split(':')[0]; if (k === 'progress' ? ['over', 'mir'].includes(v) : v === 'roster') render();
  };
  document.querySelector('.lnote').textContent = '連線版';
}
load(); if (LV) { $('#card').innerHTML = '<div class="login"><h2>連線中…</h2></div>'; LV.boot().then(k => liveEnter(k)) } else { render() } if (!LV && sess.t) { probe(); if (sess.real) openReal() }
setInterval(() => { if (sess.t && ['over', 'mir'].includes(sess.view.split(':')[0]) && !dlg.open && !getSelection()?.toString()) render() }, 30000);
}
