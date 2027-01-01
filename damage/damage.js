/* DAMAGES & RETURNS tab. Entries hold customer data, so they stay in this browser only and are never put in data/state.json. */
const DM_LS = 'stk_damage_v1', DM_DR = 'stk_damage_draft_v1', DM_LP = 'stk_damage_lastprint_v1';
/* spelling matches the drop-downs in the "DAMAGE & inventory tracker sheet" exactly, so pasted rows pass its validation */
const DM_LIST = ['MISSING SCEW OF THE LENS', 'DAMAGED TIP', 'NO TIGHTENING BALL', 'SCREW GONE OUT OF FRAME', 'FRAME SCRATCH AND SCREW', 'SREW GONE FROM DISPLAY', 'FRAME SCRATCH AND CRACKS', 'BROKEN', 'FRAME HAS DEFECT', 'BROKEN LENS', 'CRACKED LENS', 'DAMAGED - CUSTOMER RETURN', 'NO LENS', 'BROKEN TEMPLE', 'OPEN BOX', 'DAMAGED FRAME', 'DEFECTIVE LENS COLOR', 'MISSING LENS/LOOSE TEMPLE', 'RUSTED TEMPLE', 'SCRATCH LENS', 'BROKEN FRAME', 'OTHRES', 'BROKEN HINGE', 'MISSING NOSE PAD', 'BROKEN SCREW', 'WITH POWER', 'SCRATCH FRAME', 'MISSING LENS', '1 BOX MISSING', 'MISSING SCREW/SCRATCH LENS'];
/* how the reasons are grouped on screen; every DM_LIST value must be here. MANUFACTURING DEFECT is ours, the tracker has no such option, so it is logged as OTHRES + remark */
const DM_GROUPS = [
  ['🏭 عيوب تصنيع', [['MANUFACTURING DEFECT', 'عيب تصنيع'], ['FRAME HAS DEFECT', 'عيب في الفريم'], ['DEFECTIVE LENS COLOR', 'عيب في لون العدسة']]],
  ['👓 الفريم والدراع', [['BROKEN', 'مكسورة'], ['BROKEN FRAME', 'فريم مكسور'], ['DAMAGED FRAME', 'فريم تالف'], ['SCRATCH FRAME', 'خدش في الفريم'], ['FRAME SCRATCH AND CRACKS', 'خدوش وشروخ في الفريم'], ['BROKEN TEMPLE', 'دراع مكسور'], ['RUSTED TEMPLE', 'دراع مصدّي'], ['BROKEN HINGE', 'مفصلة مكسورة'], ['DAMAGED TIP', 'طرف الدراع تالف'], ['MISSING NOSE PAD', 'مسند الأنف ناقص']]],
  ['🔍 العدسة', [['BROKEN LENS', 'عدسة مكسورة'], ['CRACKED LENS', 'عدسة مشروخة'], ['SCRATCH LENS', 'خدش في العدسة'], ['NO LENS', 'من غير عدسات'], ['MISSING LENS', 'عدسة ناقصة'], ['MISSING LENS/LOOSE TEMPLE', 'عدسة ناقصة ودراع سايب'], ['WITH POWER', 'فيها مقاس نظر']]],
  ['🔩 المسامير', [['MISSING SCEW OF THE LENS', 'مسمار العدسة ناقص'], ['SCREW GONE OUT OF FRAME', 'مسمار خرج من الفريم'], ['SREW GONE FROM DISPLAY', 'مسمار ضاع من العرض'], ['BROKEN SCREW', 'مسمار مكسور'], ['FRAME SCRATCH AND SCREW', 'خدش في الفريم ومسمار'], ['MISSING SCREW/SCRATCH LENS', 'مسمار ناقص وخدش في العدسة'], ['NO TIGHTENING BALL', 'كرة التثبيت ناقصة']]],
  ['📦 العلبة وغيره', [['OPEN BOX', 'علبة مفتوحة'], ['1 BOX MISSING', 'علبة ناقصة'], ['DAMAGED - CUSTOMER RETURN', 'تالف راجع من عميل'], ['OTHRES', 'سبب تاني']]]];
const DM_PRE = /^(return|exchange|warranty)\s*-\s*/i;
const DM_MON = ['JANUARY', 'FEBRUARY', 'March', 'April', 'MAY', 'June', 'July', 'August', 'september', 'october', 'November', 'December'];
const DM_COLS = ['DATE', 'STORE CODE', 'SKU', 'ITEM NAME', 'QTY.', 'DAMAGED DESCRIPTION', 'MONTH OF DAMAGED', 'EYEWACARE (YES/NO)', 'REMARKS', 'RETAIL PRICE', 'TOTAL VALUE', 'AM APPROVAL', 'OPS APPROVAL'];
const DM_CODE = 'OSCTBK', DM_STORE = 'the optical club - tabuk park';
const DM_TY = [['damage', 'تالف'], ['return', 'استرجاع'], ['exchange', 'استبدال'], ['warranty', 'WARRANTY']];
const DM_PFX = {return: 'Return - ', exchange: 'Exchange - ', warranty: 'Warranty - '};
const DM_ROWS = [
  {ttl: 1, h: 10}, {k: 'date', l: 'DATE:', h: 9, c: 'b c'}, {bar: 1, h: 3},
  {k: 'store', l: 'STORE:', h: 10, c: 'b'}, {k: 'sku', l: 'ITEM SKU:', h: 10}, {k: 'name', l: 'ITEM NAME:', h: 13, ta: 1}, {k: 'qty', l: 'QUANTITY:', h: 9}, {k: 'desc', l: 'DAMAGE DESCRIPTION:', h: 14, ta: 1}, {k: 'by', l: 'PREPARED BY:', h: 10},
  {bar: 1, h: 3}, {full: 'for CUSTOMER RETURNED DAMAGES', h: 9}, {bar: 1, h: 3},
  {k: 'rdate', l: 'DATE OF RETURN:', h: 9}, {k: 'inv', l: 'INVOICE NUMBER:', h: 10}, {care: 1, l: 'EYEWACARE:', h: 13}, {k: 'cust', l: 'CUSTOMER NAME:', h: 11}, {k: 'tel', l: 'CONTACT #:', h: 10}, {k: 'appr', l: 'APPROVED BY:', h: 11},
  {bar: 1, h: 3}, {l: 'CHECKED BY:', h: 17, c: 'lft'}, {l: '', sig: 1, h: 8}, {gbar: 1, h: 3}];
const DM_ORDER = DM_ROWS.filter(r => r.k).map(r => r.k);
const DM_SKU = /^[a-z]{2}\d+-[a-z0-9]{2,5}-\d+-\d+-\d+$/i;

/* ---------- data ---------- */
const dmRead = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
function dmLog() { const a = dmRead(DM_LS, []); return Array.isArray(a) ? a : []; }
function dmStore(a) { try { localStorage.setItem(DM_LS, JSON.stringify(a)); return true; } catch (e) { return false; } }
function dmToday() { const d = new Date(); return `${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}`; }
function dmNew(by) { return {ty: 'damage', date: dmToday(), store: DM_STORE, sku: '', name: '', qty: '1', desc: '', by: by || '', rdate: '', inv: '', care: 'NO', cust: '', tel: '', appr: ''}; }
let DM = (() => { const d = dmRead(DM_DR, null); return Array.isArray(d) && d.length === 2 ? d.map(t => Object.assign(dmNew(), t)) : [dmNew(), dmNew()]; })();
let dmMonth = '', dmPick = new Set(), dmArchV = '';
function dmDraft() { try { localStorage.setItem(DM_DR, JSON.stringify(DM)); } catch (e) {} }
const dmUsed = t => ['sku', 'name', 'desc', 'rdate', 'inv', 'cust', 'tel', 'appr'].some(k => String(t[k] || '').trim());
const dmOne = s => String(s ?? '').replace(/[\t\r\n]+/g, ' ').trim();
function dmParts(s) { const m = String(s || '').trim().match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})$/); return m && +m[2] >= 1 && +m[2] <= 12 ? {m: +m[2], y: m[3].length === 2 ? 2000 + +m[3] : +m[3]} : null; }
const dmMonthOf = r => { const p = dmParts(r.date); return p ? DM_MON[p.m - 1] : ''; };
const dmYm = r => { const p = dmParts(r.date); return p ? `${p.y}-${String(p.m).padStart(2, '0')}` : ''; };
/* a scanner types keys, so with the PC on Arabic the code arrives as Arabic letters: turn it back */
const DM_KEYS = {'ض': 'q', 'ص': 'w', 'ث': 'e', 'ق': 'r', 'ف': 't', 'غ': 'y', 'ع': 'u', 'ه': 'i', 'خ': 'o', 'ح': 'p', 'ش': 'a', 'س': 's', 'ي': 'd', 'ب': 'f', 'ل': 'g', 'ا': 'h', 'ت': 'j', 'ن': 'k', 'م': 'l', 'ئ': 'z', 'ء': 'x', 'ؤ': 'c', 'ر': 'v', 'ى': 'n', 'ة': 'm'};
function dmSku(s) {
  s = String(s || '').trim().replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
  if (/[\u0600-\u06FF]/.test(s)) s = s.replace(/لا/g, 'b').replace(/[\u0600-\u06FF]/g, c => DM_KEYS[c] || c);
  s = s.toLowerCase();
  return typeof S !== 'undefined' && S && S.skus && Object.prototype.hasOwnProperty.call(S.skus, s) ? S.skus[s] : s;
}
function dmListed(d) { d = dmOne(d).replace(DM_PRE, '').toUpperCase(); return DM_LIST.find(x => x === d) || ''; }
function dmRow(r) {
  const q = parseFloat(r.qty), p = parseFloat(r.price), listed = dmListed(r.desc);
  return [dmOne(r.date), DM_CODE, dmOne(r.sku), dmOne(r.name), dmOne(r.qty), r.ld || listed || 'OTHRES', dmMonthOf(r), r.care || '', dmOne(r.rem != null ? r.rem : listed && !DM_PRE.test(r.desc) ? '' : r.desc), r.price ? dmOne(r.price) : '', isFinite(q) && isFinite(p) ? String(+(q * p).toFixed(2)) : '', '', ''];
}

/* ---------- tag ---------- */
function dmFit(txt, wMm, hMm, pt, bold) { const f = {css: 'Arial, Helvetica, sans-serif', fw: bold ? 700 : 400}; for (; pt > 6; pt -= 0.5) { const n = Math.ceil(textW(txt, pt, f) * 1.08 / wMm); if (n * pt * 0.3528 * 1.15 <= hMm) break; } return pt; }
/* one-line boxes (code, invoice, names): shrink to a single line first, wrap only when that would be too small to read */
function dmFitLine(txt, wMm, hMm, pt, bold) { const f = {css: 'Arial, Helvetica, sans-serif', fw: bold ? 700 : 400}; for (let p = pt; p >= 7; p -= 0.5) if (textW(txt, p, f) * 1.03 <= wMm) return p; return dmFit(txt, wMm, hMm, pt, bold); }
/* same on screen: a long text makes its own box use a smaller font until all of it shows */
function dmFitBox(el) {
  el.style.removeProperty('font-size');
  const over = () => el.tagName === 'TEXTAREA' ? el.scrollHeight > el.clientHeight + 1 : el.scrollWidth > el.clientWidth;
  for (let p = parseFloat(getComputedStyle(el).fontSize) - 0.5; p >= 6 && over(); p -= 0.5) el.style.setProperty('font-size', p + 'px', 'important');
}
function dmFitAll() { document.querySelectorAll('.dmgv .dsheet [data-dk]').forEach(dmFitBox); }
function dmTag(t, k, live) {
  return `<div class="dt" data-dt="${k}">` + DM_ROWS.map(r => {
    const st = `style="--h:${r.h}"`;
    if (r.bar) return `<div class="dr dbar" ${st}></div>`;
    if (r.gbar) return `<div class="dr dgb" ${st}></div>`;
    if (r.full) return `<div class="dr full" ${st}>${r.full}</div>`;
    if (r.ttl) return `<div class="dr ttl" ${st}><div class="l"></div><div class="v">DAMAGED ITEM TAG</div></div>`;
    if (r.sig) return `<div class="dr sig" ${st}><div class="l"></div><div class="v">OM / AM - Signature</div></div>`;
    let v = '';
    if (r.care) v = `<div class="dcare">${['YES', 'NO'].map(x => live ? `<button type="button" data-care="${x}" aria-pressed="${t.care === x}"><i>${t.care === x ? '✓' : ''}</i>${x}</button>` : `<div><i>${t.care === x ? '✓' : ''}</i>${x}</div>`).join('')}</div>`;
    else if (r.k && live) {
      const a = `data-dk="${r.k}" aria-label="${r.l}" autocomplete="off" spellcheck="false"`;
      v = r.ta ? `<textarea ${a}>${esc(t[r.k])}</textarea>` : `<input type="text" ${a} ${r.k === 'by' ? 'list="dmBy"' : ''} value="${esc(t[r.k])}">`;
    } else if (r.k) { const x = dmOne(t[r.k]), b = /\bb\b/.test(r.c || ''); v = `<div class="t" style="font-size:${(r.ta ? dmFit : dmFitLine)(x, 82, r.h - 1.5, b ? 12.5 : 11, b)}pt">${esc(x)}</div>`; }
    return `<div class="dr ${r.c || ''}" ${st}><div class="l">${r.l}</div><div class="v">${v}</div></div>`;
  }).join('') + '</div>';
}
function dmCtl(k) {
  const t = DM[k], rec = t.id && !t.dirty;
  return `<span class="dno"><b>التاج ${k + 1}</b><span class="dst ${rec ? 'ok' : ''}">${rec ? 'محفوظ ✓' : dmUsed(t) ? 'مش محفوظ' : ''}</span></span>` + DM_TY.map(([v, n]) => `<button class="tb ${t.ty === v ? 'on' : ''}" data-dty="${v}" data-k="${k}">${n}</button>`).join('') +
    `<button class="tb" data-dlist="${k}">أسباب التلف ▾</button><button class="tb" data-dclear="${k}">فضّي</button>`;
}
function dmPaintCtl() { document.querySelectorAll('[data-dctl]').forEach(el => { el.innerHTML = dmCtl(+el.dataset.dctl); }); dmPaintWipe(); }
function dmPaintTags() { const s = $('.dmgv .dsheet'); if (s) s.innerHTML = dmTag(DM[0], 0, true) + '<div class="dcut"></div>' + dmTag(DM[1], 1, true); dmFitAll(); dmPaintCtl(); }
function dmTouch(k) { const t = DM[k]; if (t.id) t.dirty = true; dmDraft(); dmPaintCtl(); }
function dmSet(k, o) { Object.assign(DM[k], o); if (DM[k].id) DM[k].dirty = true; }

/* ---------- page ---------- */
function renderDmg() {
  const wrap = $('#wrap'); wrap.style.width = ''; wrap.style.height = '';
  wrap.innerHTML = `<div class="dmgv">
    <div class="chd"><div><b>التالف والمرتجعات 📦 <span dir="ltr">DAMAGES &amp; RETURNS</span> 🔁</b><small>اكتب أو الصق الكود في خانة التاج، وبعدها احفظ واطبع. الورقة فيها تاجين وبينهم خط قص.</small></div>
      <div class="dbtns"><button class="tb pri" data-dact="saveprint">احفظ واطبع 🖨️</button><button class="tb" data-dact="save">احفظ بس 💾</button><button class="tb" data-dact="print">اطبع بس</button><button class="tb" data-dact="new" id="dmWipe">فضّي القالبين 🧹</button><button class="tb" data-dact="blank">اطبع قالب فاضي</button></div></div>
    <div class="dctl"><div data-dctl="0"></div><div data-dctl="1"></div></div>
    <div class="dsheet"></div><datalist id="dmBy"></datalist>
    <div class="dlog"><div class="chd"><div><b>سجل التالف والمرتجعات 📋</b><small>نفس أعمدة شيت الدامج. علّم على صفوف معينة، أو سيبها من غير علامة وياخد كل اللي ظاهر.</small></div>
      <div class="dbtns"><button class="tb pri" data-dact="mail">📧 الإيميل</button><button class="tb" data-dact="last">رجّع آخر طباعة ↩️</button><select class="fl" id="dmMon" aria-label="الشهر"></select><button class="tb pri" data-dact="copy">انسخ الصفوف للشيت 📋</button><button class="tb" data-dact="xlsx">نزّل إكسيل ⬇️</button></div></div>
      <div class="darch" id="dmArchBar"></div>
      <div class="dscr"><table class="dtab"></table></div>
      <div class="dnote">السجل محفوظ على المتصفح ده بس عشان فيه بيانات عملاء والموقع مفتوح للكل. نزّل إكسيل كل فترة كنسخة احتياطية.</div></div></div>`;
  $('#warn').style.display = 'none';
  dmPaintTags(); dmPaintLog();
}
function dmView() { return dmLog().filter(r => dmArchV ? (r.arch && (dmArchV === 'all' || r.arch === dmArchV)) : !r.arch); }
function dmBatches() { const m = new Map(); dmLog().forEach(r => { if (r.arch) m.set(r.arch, (m.get(r.arch) || 0) + 1); }); return [...m.entries()].sort((a, b) => b[0].localeCompare(a[0])); }
function dmBLabel(iso) { const d = new Date(iso); return isNaN(d) ? iso : d.toLocaleDateString('ar-EG', {day: 'numeric', month: 'long', year: 'numeric'}) + ' — ' + d.toLocaleTimeString('ar-EG', {hour: 'numeric', minute: '2-digit'}); }
function dmPaintArch() {
  const el = $('#dmArchBar'); if (!el) return; const bs = dmBatches();
  el.innerHTML = dmArchV ? `<div class="darchon"><b>🗂️ السجلات القديمة</b><select class="fl" id="dmArch"><option value="all" ${dmArchV === 'all' ? 'selected' : ''}>كل اللي اتنزل قبل كده (${bs.reduce((a, b) => a + b[1], 0)} صف)</option>${bs.map(([k, n]) => `<option value="${esc(k)}" ${k === dmArchV ? 'selected' : ''}>اتنزل يوم ${esc(dmBLabel(k))} — ${n} صف</option>`).join('')}</select>${dmArchV !== 'all' ? '<button class="tb" data-dact="restore">رجّع الدفعة دي للسجل الحالي ↩️</button>' : ''}<button class="tb pri" data-dact="archback">رجوع للسجل الحالي</button></div>`
    : `<button class="tb" data-dact="arch" ${bs.length ? '' : 'disabled'}>🗂️ السجلات القديمة (${bs.length} دفعة)</button><small>أول ما تنزّل الإكسيل، الصفوف اللي نزلت بتتنقل هنا والسجل بيتفضى.</small>`;
}
function dmShown() { return dmView().filter(r => !dmMonth || dmYm(r) === dmMonth); }
function dmChosen() { const a = dmShown(), p = a.filter(r => dmPick.has(r.id)); return p.length ? p : a; }
function dmPaintLog() {
  if (!$('.dtab')) return;
  dmPaintArch();
  const all = dmView(), yms = [...new Set(all.map(dmYm).filter(Boolean))].sort().reverse();
  if (dmMonth && !yms.includes(dmMonth)) dmMonth = '';
  $('#dmMon').innerHTML = `<option value="">كل الشهور (${all.length})</option>` + yms.map(y => `<option value="${y}" ${y === dmMonth ? 'selected' : ''}>${MONA[+y.slice(5) - 1]} ${y.slice(0, 4)}</option>`).join('');
  $('#dmBy').innerHTML = [...new Set(all.map(r => dmOne(r.by)).filter(Boolean))].map(x => `<option value="${esc(x)}">`).join('');
  const rows = dmShown();
  $('.dtab').innerHTML = `<tr><th class="cap" colspan="${DM_COLS.length + 2}">TABUK PARK MALL</th></tr><tr class="hd"><th></th>${DM_COLS.map(c => `<th>${c}</th>`).join('')}<th></th></tr>` + (rows.length ? rows.map(r => {
    const v = dmRow(r);
    return `<tr data-id="${esc(r.id)}"><td><input type="checkbox" data-dpick="1" aria-label="اختيار الصف" ${dmPick.has(r.id) ? 'checked' : ''}></td>` + v.map((x, i) => {
      if (i === 5) return `<td><select data-dl="ld">${DM_LIST.map(o => `<option ${o === x ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></td>`;
      if (i === 8) return `<td><input type="text" data-dl="rem" value="${esc(x)}"></td>`;
      if (i === 9) return `<td><input type="text" inputmode="decimal" data-dl="price" value="${esc(x)}"></td>`;
      return `<td class="${i < 3 ? 'sk' : i === 3 ? 'nm' : ''}" ${i === 10 ? 'data-tot="1"' : ''}>${esc(x)}</td>`;
    }).join('') + `<td class="ac"><button data-dedit="1">عدّل أو اطبع</button><button class="del" data-ddel="1">احذف</button></td></tr>`;
  }).join('') : `<tr><td class="dempty" colspan="${DM_COLS.length + 2}">${dmArchV ? 'مفيش صفوف في الدفعة دي.' : dmBatches().length ? 'السجل فاضي ✓ اللي نزّلته قبل كده موجود في «السجلات القديمة».' : 'لسه مفيش حاجة متسجلة. أول تاج تحفظه هيظهر هنا.'}</td></tr>`);
}

/* ---------- actions ---------- */
function dmScanIn(raw) {
  const sku = dmSku(raw); if (!sku) return;
  let k = DM.findIndex(t => !String(t.sku).trim());
  if (k < 0) { if (DM.some(t => !t.id || t.dirty)) { toast('الورقة فيها تاجين لسه ما اتحفظوش. احفظ الأول وبعدها اضرب الجديد'); return; } DM = DM.map(t => dmNew(t.by)); k = 0; }
  dmSet(k, {sku}); dmDraft(); dmPaintTags();
  toast(`نزل في التاج ${k + 1} ✓`);
}
/* returns 'ok' | 'stop' | 'full' */
function dmSave() {
  const use = DM.filter(dmUsed);
  if (!use.length) { toast('الورقة فاضية. اكتب الكود الأول'); return 'stop'; }
  const bad = DM.findIndex(t => dmUsed(t) && !String(t.sku).trim());
  if (bad >= 0) { toast(`ناقص كود النظارة في التاج ${bad + 1}`); const el = $(`[data-dt="${bad}"] [data-dk="sku"]`); if (el) el.focus(); return 'stop'; }
  const nd = DM.findIndex(t => dmUsed(t) && !dmParts(t.date));
  if (nd >= 0) { toast('اكتب التاريخ يوم-شهر-سنة، زي 31-12-2026'); const el = $(`[data-dt="${nd}"] [data-dk="date"]`); if (el) el.focus(); return 'stop'; }
  const log = dmLog(), next = DM.map(t => Object.assign({}, t));
  next.forEach(t => {
    if (!dmUsed(t)) return;
    t.sku = dmSku(t.sku);
    let i = t.id ? log.findIndex(r => r.id === t.id) : -1;
    if (i >= 0 && !t.edit && log[i].sku !== t.sku) i = -1; /* another frame typed over a saved tag is a new entry */
    const rec = {}; ['ty', 'date', 'store', 'sku', 'name', 'qty', 'desc', 'by', 'rdate', 'inv', 'care', 'cust', 'tel', 'appr'].forEach(f => { rec[f] = f === 'sku' ? t.sku : dmOne(t[f]); });
    if (i >= 0) { const old = log[i]; if (old.desc !== rec.desc) { delete old.ld; delete old.rem; } log[i] = Object.assign({}, old, rec); }
    else { t.id = uid() + uid(); log.push(Object.assign({id: t.id, at: Date.now()}, t.pid ? {pid: t.pid} : {}, rec)); }
    t.dirty = false;
  });
  if (!dmStore(log)) { modal('<div class="sb"><b>ما اتحفظش في السجل ⚠️</b><p>مساحة المتصفح مليانة. نزّل إكسيل، واحذف صفوف قديمة، وجرّب تاني.</p><button class="btn" onclick="closeModal()">تمام</button></div>'); return 'full'; }
  DM = next; dmDraft(); dmPaintTags(); dmPaintLog(); return 'ok';
}
/* empties both tags for the next frames; keeps the "prepared by" name */
let dmBack = null, dmBackT = 0;
function dmWipe(undo) {
  dmBack = undo && DM.some(dmUsed) ? {tags: DM, at: Date.now()} : null;
  DM = DM.map(t => dmNew(t.by)); dmDraft(); dmPaintTags();
  clearTimeout(dmBackT); if (dmBack) dmBackT = setTimeout(() => { dmBack = null; dmPaintWipe(); }, 10000);
  
}
function dmPaintWipe() { if (dmBack && DM.some(dmUsed)) dmBack = null; const b = $('#dmWipe'); if (b) b.textContent = dmBack ? 'رجّع اللي اتمسح ↩️' : 'فضّي القالبين 🧹'; }
function dmPrint(tags) {
  $('#pageStyle').textContent = '@page{size:A4 landscape;margin:0}';
  $('#printRoot').innerHTML = `<div class="dpg"><div class="dsheet">${tags.map((t, k) => t ? dmTag(t, k, false) : '<div class="dt" style="visibility:hidden"></div>').join('<div class="dcut"></div>')}</div></div>`;
  setTimeout(() => { try { window.print(); } catch (e) { toast('الطباعة مش متاحة هنا'); } }, 120);
}
function dmPrintNow() { if (!DM.some(dmUsed)) return toast('الورقة فاضية. لو عاوزها فاضية اضغط «اطبع قالب فاضي»'); DM.forEach(t => { if (dmUsed(t)) t.pid = uid() + uid(); }); dmDraft();
  dmLast = DM.map(t => dmUsed(t) ? Object.assign({}, t) : null); try { localStorage.setItem(DM_LP, JSON.stringify(dmLast)); } catch (e) {}
  dmPrint(dmLast);
}
/* puts the last printed sheet back in the two tags. pid links a sheet printed before it was saved to its later log row, so saving again never duplicates it */
let dmLast = dmRead(DM_LP, null);
function dmLastBack(b) {
  if (!Array.isArray(dmLast) || !dmLast.some(Boolean)) return toast('لسه مفيش ورقة متطبوعة أرجّعها');
  if (DM.some(t => dmUsed(t) && (!t.id || t.dirty)) && !b.dataset.sure) toast('الورقة فيها بيانات ما اتحفظتش وهتتمسح');
  if (DM.some(t => dmUsed(t) && (!t.id || t.dirty)) && !dmSure(b)) return;
  const log = dmLog(), by = (DM.find(t => t.by) || {}).by;
  DM = [0, 1].map(k => {
    const t = dmLast[k]; if (!t) return dmNew(by);
    const rec = log.find(x => x.sku === dmSku(t.sku) && (x.id === t.id || (x.pid && x.pid === t.pid)));
    const n = Object.assign(dmNew(), rec || t); ['ld', 'rem', 'price', 'at'].forEach(f => delete n[f]);
    n.dirty = false; if (rec) n.edit = true; else { delete n.id; delete n.edit; }
    return n;
  });
  dmBack = null; dmDraft(); dmPaintTags(); $('.dmgv').scrollIntoView({behavior: 'smooth'}); toast('رجعت آخر ورقة. اضغط «اطبع بس» عشان تطبعها تاني');
}
function dmSure(b) { if (b.dataset.sure) return true; const o = b.textContent; b.dataset.sure = '1'; b.classList.add('sure'); b.textContent = 'متأكد؟ اضغط تاني'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.classList.remove('sure'); b.textContent = o; } }, 3000); return false; }
async function dmExcel() {
  const rows = dmChosen(); if (!rows.length) return toast('السجل فاضي');
  try { await loadScript('https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js'); } catch (e) { return toast('محتاج إنترنت عشان ينزّل الإكسيل'); }
  const X = window.XLSX, bd = {style: 'thin', color: {rgb: '333333'}}, border = {top: bd, bottom: bd, left: bd, right: bd}, al = {horizontal: 'center', vertical: 'center', wrapText: true};
  const num = v => v !== '' && isFinite(v) ? +v : v;
  const body = rows.map(r => dmRow(r).map((v, i) => [4, 9, 10].includes(i) ? num(v) : v));
  const ws = X.utils.aoa_to_sheet([['TABUK PARK MALL'], [], DM_COLS, ...body]);
  const paint = (w, r0, r1, n, s) => { for (let r = r0; r <= r1; r++) for (let c = 0; c < n; c++) { const a = X.utils.encode_cell({r, c}); (w[a] = w[a] || {t: 's', v: ''}).s = s; } };
  paint(ws, 0, 1, 13, {fill: {fgColor: {rgb: '808080'}}, font: {bold: true, sz: 14}, alignment: al});
  paint(ws, 2, 2, 13, {fill: {fgColor: {rgb: 'E0A526'}}, font: {bold: true, sz: 10}, alignment: al, border});
  paint(ws, 3, 2 + body.length, 13, {font: {sz: 10}, alignment: al, border});
  ws['!ref'] = 'A1:M' + (3 + body.length); ws['!merges'] = [{s: {r: 0, c: 0}, e: {r: 1, c: 12}}];
  ws['!cols'] = [12, 11, 30, 30, 7, 30, 13, 13, 32, 12, 12, 14, 14].map(wch => ({wch})); ws['!rows'] = [{hpt: 18}, {hpt: 10}, {hpt: 30}];
  const H2 = ['TYPE', 'DATE', 'ITEM SKU', 'ITEM NAME', 'QUANTITY', 'DAMAGE DESCRIPTION', 'PREPARED BY', 'DATE OF RETURN', 'INVOICE NUMBER', 'EYEWACARE', 'CUSTOMER NAME', 'CONTACT #', 'APPROVED BY'];
  const w2 = X.utils.aoa_to_sheet([H2, ...rows.map(r => [r.ty.toUpperCase(), r.date, r.sku, r.name, num(r.qty), r.desc, r.by, r.rdate, r.inv, r.care, r.cust, r.tel, r.appr])]);
  paint(w2, 0, 0, 13, {fill: {fgColor: {rgb: 'E0A526'}}, font: {bold: true, sz: 10}, alignment: al, border});
  paint(w2, 1, rows.length, 13, {font: {sz: 10}, alignment: al, border});
  w2['!cols'] = [11, 12, 30, 30, 10, 34, 20, 15, 24, 12, 24, 18, 16].map(wch => ({wch}));
  const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'DAMAGES & RETURNS'); X.utils.book_append_sheet(wb, w2, 'TAG DETAILS');
  const out = X.write(wb, {bookType: 'xlsx', type: 'array'});
  const ok = await saveFile(`Damages-Returns_${dmMonth || dmToday()}.xlsx`, new Blob([out], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  if (ok && !dmArchV) { const ids = new Set(rows.map(r => r.id)), stamp = new Date().toISOString(), log = dmLog();
    log.forEach(r => { if (ids.has(r.id)) r.arch = stamp; });
    if (dmStore(log)) { dmPick.clear(); dmPaintLog(); toast(`نزل الإكسيل ✓ واتنقل ${ids.size} صف للسجلات القديمة`); } }
}

/* ---------- paste ---------- */
const DM_LAB = {}; DM_ROWS.forEach(r => { if (r.k) DM_LAB[r.l.replace(':', '')] = r.k; }); DM_LAB.EYEWACARE = 'care';
/* true when the pasted block was placed; false lets the browser paste normally */
function dmPaste(txt, k, key) {
  const rows = String(txt).replace(/\r/g, '').replace(/\n+$/, '').split('\n').map(l => l.split('\t').map(c => c.trim().replace(/^"|"$/g, '')));
  const lab = c => DM_LAB[String(c).toUpperCase().replace(/\s*:\s*$/, '').trim()];
  if (rows.filter(r => r.length > 1 && lab(r[0])).length) { /* a whole tag copied with its labels */
    const o = {}; rows.forEach(r => { const f = lab(r[0]); if (!f) return; const rest = r.slice(1); if (f === 'care') { const b = rest.map(x => x.toUpperCase()); if (b[0] === 'TRUE' || b.includes('YES')) o.care = 'YES'; else if (b[1] === 'TRUE' || b.includes('NO')) o.care = 'NO'; } else o[f] = rest.find(Boolean) || ''; });
    if (o.sku) o.sku = dmSku(o.sku);
    dmSet(k, o); return true;
  }
  if (rows.some(r => r.length > 1)) { /* rows of the tracker sheet */
    let n = 0, skip = 0;
    rows.filter(r => r.some(Boolean)).forEach(r => {
      const at = k + n; if (at > 1) { skip++; return; }
      const i = r.findIndex(c => DM_SKU.test(c)), o = {};
      if (i >= 0) {
        o.sku = dmSku(r[i]); const put = (f, d) => { if (r[i + d]) o[f] = r[i + d]; };
        put('name', 1); put('qty', 2); put('desc', 3); put('date', -2);
        const c = (r[i + 5] || '').toUpperCase(); if (c === 'YES' || c === 'NO') o.care = c;
      } else { const f0 = DM_ORDER.indexOf(key || 'sku'); r.forEach((c, j) => { const f = DM_ORDER[f0 + j]; if (f && c) o[f] = c; }); }
      dmSet(at, o); n++;
    });
    if (skip) toast(`الورقة بتشيل تاجين بس، فاضل ${skip} صف ما نزلش`);
    return true;
  }
  if (rows.length > 1) { /* one column: codes, or values going down the tag */
    if (rows.every(r => DM_SKU.test(r[0]))) { rows.forEach((r, j) => { if (k + j < 2) dmSet(k + j, {sku: dmSku(r[0])}); }); if (rows.length > 2 - k) toast(`الورقة بتشيل تاجين بس، فاضل ${rows.length - 2 + k} كود ما نزلش`); return true; }
    if (!key) return false;
    const f0 = DM_ORDER.indexOf(key), o = {}; rows.forEach((r, j) => { const f = DM_ORDER[f0 + j]; if (f && r[0]) o[f] = f === 'sku' ? dmSku(r[0]) : r[0]; }); dmSet(k, o); return true;
  }
  return false;
}

/* ---------- events ---------- */
$('#wrap').addEventListener('paste', e => {
  if (!DMGV) return; const el = e.target, scan = el.id === 'dmScan'; if (!scan && !el.dataset.dk) return;
  const txt = (e.clipboardData || window.clipboardData).getData('text'), empty = DM.findIndex(t => !dmUsed(t));
  if (scan && /[\t\n]/.test(txt.trim()) && empty < 0) { e.preventDefault(); toast('الورقة مليانة. احفظها أو فضّي القالبين الأول'); return; }
  if (dmPaste(txt, scan ? empty < 0 ? 0 : empty : +el.closest('[data-dt]').dataset.dt, scan ? '' : el.dataset.dk)) { e.preventDefault(); dmDraft(); dmPaintTags(); }
});
$('#wrap').addEventListener('input', e => {
  if (!DMGV || !e.target.dataset.dk) return;
  const k = +e.target.closest('[data-dt]').dataset.dt; DM[k][e.target.dataset.dk] = e.target.value; dmFitBox(e.target); dmTouch(k);
});
$('#wrap').addEventListener('focusin', e => { if (DMGV && e.target.dataset.dk) e.target._was = e.target.value; });
$('#wrap').addEventListener('keydown', e => {
  if (!DMGV || e.key !== 'Enter' || e.isComposing) return; const el = e.target;
  if (el.id === 'dmScan') { e.preventDefault(); dmScanIn(el.value); el.value = ''; return; }
  if (!el.dataset.dk) return; e.preventDefault();
  const k = +el.closest('[data-dt]').dataset.dt, f = el.dataset.dk;
  if (f !== 'sku' && DM_SKU.test(dmSku(el.value))) { DM[k][f] = el._was || ''; dmPaintTags(); dmScanIn(el.value);  return; } /* scanned while standing in another cell */
  if (f === 'sku') { el.value = DM[k].sku = dmSku(el.value); dmFitBox(el); dmTouch(k); }
  const nx = $(`[data-dt="${k}"] [data-dk="${DM_ORDER[DM_ORDER.indexOf(f) + 1]}"]`); if (nx) { nx.focus(); nx.select(); }
});
$('#wrap').addEventListener('change', e => {
  if (!DMGV) return; const el = e.target;
  if (el.dataset.dk === 'sku') { const k = +el.closest('[data-dt]').dataset.dt; el.value = DM[k].sku = dmSku(el.value); dmFitBox(el); dmDraft(); return; }
  if (el.id === 'dmMon') { dmMonth = el.value; dmPick.clear(); dmPaintLog(); return; }
  if (el.id === 'dmArch') { dmArchV = el.value; dmMonth = ''; dmPick.clear(); dmPaintLog(); return; }
  const tr = el.closest('tr[data-id]'); if (!tr) return;
  if (el.dataset.dpick) { el.checked ? dmPick.add(tr.dataset.id) : dmPick.delete(tr.dataset.id); return; }
  if (el.dataset.dl) { const log = dmLog(), r = log.find(x => x.id === tr.dataset.id); if (!r) return; r[el.dataset.dl] = el.value.trim(); if (!dmStore(log)) toast('ما اتحفظش، مساحة المتصفح مليانة'); tr.querySelector('[data-tot]').textContent = dmRow(r)[10]; }
});
$('#wrap').addEventListener('click', e => {
  if (!DMGV) return; const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.care) { const k = +b.closest('[data-dt]').dataset.dt; dmSet(k, {care: d.care}); dmDraft(); dmPaintTags(); }
  else if (d.dty) { const k = +d.k, t = DM[k], bare = String(t.desc).replace(DM_PRE, ''); dmSet(k, {ty: d.dty, desc: (DM_PFX[d.dty] || '') + bare}); dmDraft(); dmPaintTags(); const el = $(`[data-dt="${k}"] [data-dk="desc"]`); el.focus({preventScroll: true}); el.setSelectionRange(el.value.length, el.value.length); }
  else if (d.dlist != null) {
    const k = +d.dlist, now = dmOne(DM[k].desc).replace(DM_PRE, '').toUpperCase();
    const m = modal(`<div class="dwhy"><div class="dwh"><b>سبب التلف للتاج ${k + 1}</b><button class="tb" data-x="">إغلاق ✕</button></div>${DM_GROUPS.map(([g, a]) => `<section><h3>${g}</h3><div>${a.map(([x, ar]) => `<button data-x="${esc(x)}" class="${x === now ? 'on' : ''}"><b dir="ltr">${esc(x)}</b><span>${ar}</span></button>`).join('')}</div></section>`).join('')}</div>`);
    m.classList.add('dwide');
    m.onclick = ev => { const q = ev.target.closest('[data-x]'); if (!q) return; m.onclick = null; if (q.dataset.x) { const pre = (String(DM[k].desc).match(DM_PRE) || [''])[0]; dmSet(k, {desc: pre + q.dataset.x}); dmDraft(); dmPaintTags(); } closeModal(); };
  }
  else if (d.dclear != null) { const k = +d.dclear, t = DM[k]; if (dmUsed(t) && (!t.id || t.dirty) && !dmSure(b)) return; DM[k] = dmNew(t.by); dmDraft(); dmPaintTags(); }
  else if (d.dact === 'save') { if (dmSave() === 'ok') { dmWipe(); toast('اتحفظ في السجل ✓ والورقة جاهزة للجديد'); } }
  else if (d.dact === 'saveprint') { const ok = dmSave(); if (ok !== 'stop') dmPrintNow(); if (ok === 'ok') { dmWipe(); toast('اتحفظ في السجل ✓ والورقة جاهزة للجديد'); } } /* the print copy is built before the wipe; not wiped if the save failed */
  else if (d.dact === 'print') dmPrintNow();
  else if (d.dact === 'blank') dmPrint([0, 1].map(() => Object.assign(dmNew(), {date: '', qty: '', care: ''})));
  else if (d.dact === 'new') {
    if (dmBack && !DM.some(dmUsed)) { if (Date.now() - dmBack.at < 700) return; /* second half of a double click */ DM = dmBack.tags; dmBack = null; dmDraft(); dmPaintTags(); toast('البيانات رجعت ✓'); return; }
    if (!DM.some(dmUsed)) { dmWipe(); return toast('القالبين فاضيين'); }
    dmWipe(true); toast('القالبين فاضيين. لو مسحت بالغلط اضغط «رجّع اللي اتمسح»');
  }
  else if (d.dact === 'copy') { const a = dmChosen(); copyText(a.map(r => dmRow(r).slice(0, 9).join('\t')).join('\n'), `${a.length} صف`); }
  else if (d.dact === 'last') dmLastBack(b);
  else if (d.dact === 'mail') dmMail();
  else if (d.dact === 'arch') { const bs = dmBatches(); if (!bs.length) return; dmArchV = bs[0][0]; dmMonth = ''; dmPick.clear(); dmPaintLog(); }
  else if (d.dact === 'archback') { dmArchV = ''; dmMonth = ''; dmPick.clear(); dmPaintLog(); }
  else if (d.dact === 'restore') { const k = dmArchV, log = dmLog(); let n = 0; log.forEach(r => { if (r.arch === k) { delete r.arch; n++; } }); if (dmStore(log)) { dmArchV = ''; dmMonth = ''; dmPick.clear(); dmPaintLog(); toast(`رجع ${n} صف للسجل الحالي ✓`); } }
  else if (d.dact === 'xlsx') dmExcel();
  else if (d.dedit) {
    const r = dmLog().find(x => x.id === b.closest('tr').dataset.id); if (!r) return;
    let k = DM.findIndex(t => t.id === r.id); if (k < 0) k = DM.findIndex(t => !dmUsed(t)); if (k < 0) k = DM.findIndex(t => t.id && !t.dirty);
    if (k < 0) return toast('الورقة فيها تاجين لسه ما اتحفظوش. احفظهم الأول');
    const t = Object.assign(dmNew(), r); ['ld', 'rem', 'price', 'at'].forEach(f => delete t[f]); t.edit = true; t.dirty = false; DM[k] = t; dmDraft(); dmPaintTags(); $('.dmgv').scrollIntoView({behavior: 'smooth'}); toast('رجع للورقة. عدّل واحفظ، أو اطبع على طول');
  }
  else if (d.ddel) { if (!dmSure(b)) return; const id = b.closest('tr').dataset.id; if (!dmStore(dmLog().filter(r => r.id !== id))) return toast('ما اتحذفش، جرّب تاني'); dmPick.delete(id); DM.forEach(t => { if (t.id === id) { delete t.id; delete t.edit; } }); dmDraft(); dmPaintCtl(); dmPaintLog(); toast('اتحذف ✓'); }
});
window.addEventListener('resize', () => { if (DMGV) dmFitAll(); });
window.addEventListener('storage', e => { if (DMGV && e.key === DM_LS) dmPaintLog(); });


/* ---------- TO request e-mail ---------- */
const DMM_EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
let DMMAIL = (() => { let o = {}; try { o = JSON.parse(localStorage.getItem('stk_dm_mail') || '{}'); } catch (e) {} return Object.assign({kind: 'req', mode: 'one', a: '', b: ''}, o); })();
function dmMailSave() { try { localStorage.setItem('stk_dm_mail', JSON.stringify(DMMAIL)); } catch (e) {} }
function dmIso(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function dmP(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? {y: +m[1], m: +m[2], d: +m[3]} : null; }
function dmDash(iso) { const p = dmP(iso); return p ? `${p.d}-${p.m}-${p.y}` : '____'; }
function dmLong(iso) { const p = dmP(iso); return p ? `${p.d} ${DMM_EN[p.m - 1]} ${p.y}` : '____'; }
function dmLogRange() {
  let src = dmShown(); if (!src.length && !dmArchV) { const bs = dmBatches(); if (bs.length) src = dmLog().filter(r => r.arch === bs[0][0]); }
  const ds = src.map(r => { const m = /^(\d{1,2})-(\d{1,2})-(\d{4})$/.exec(String(r.date || '').trim()); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }).filter(Boolean).sort((x, y) => x - y);
  return ds.length ? [dmIso(ds[0]), dmIso(ds[ds.length - 1])] : null;
}
function dmMailText() {
  const M = DMMAIL, one = M.mode === 'one' || !M.b || M.a === M.b;
  const subj = M.kind === 'fu' ? 'Follow-up: Request to open Transfer Order (TO) for Damaged Items — OC TBK' : 'Request to open Transfer Order (TO) for Damaged Items — OC TBK';
  const sign = '\n\nThanks and best regards,\nOPTICAL CLUB – TABUK PARK';
  let body;
  if (M.kind === 'fu') body = `Hi Team,\n\nJust following up on the below request regarding the damaged items recorded ${one ? 'on ' + dmLong(M.a) : 'from ' + dmLong(M.a) + ' to ' + dmLong(M.b)}. Kindly provide the TO number once available.` + sign;
  else body = `Dear Team,\n\nPlease open a Transfer Order (TO) for the damaged items listed in the attached "Damage Inventory Tracker" from [OC TBK]. The attachment includes SKU codes and quantities.\n\nPlease note that all frames dated ${one ? dmDash(M.a) : 'from ' + dmDash(M.a) + ' to ' + dmDash(M.b)} are included in this TO request as per the attached tracker.\n\nKindly confirm receipt and provide the TO number or any further instructions.` + sign;
  return {subj, body};
}
function dmMail() {
  if (!DMMAIL.a) DMMAIL.a = dmIso(new Date());
  const M = DMMAIL, seg = (k, opts) => opts.map(([v, t]) => `<button class="btn ${M[k] === v ? 'pri' : ''}" data-mk="${k}" data-mv="${v}">${t}</button>`).join('');
  const m = modal(`<div class="sb dmmail"><b style="font-size:19px">📧 إيميل طلب TO للتالف</b>
    <div class="dmrow"><span>نوع الإيميل</span><div class="row">${seg('kind', [['req', 'طلب فتح TO'], ['fu', 'متابعة (Follow-up)']])}</div></div>
    <div class="dmrow"><span>التاريخ</span><div class="row">${seg('mode', [['one', 'يوم واحد'], ['range', 'من تاريخ لتاريخ']])}</div></div>
    <div class="dmrow"><span>${M.mode === 'one' ? 'اليوم' : 'من'}</span><input type="date" id="dmA" value="${esc(M.a)}">${M.mode === 'range' ? `<span>إلى</span><input type="date" id="dmB" value="${esc(M.b)}">` : ''}</div>
    <div class="dmrow"><span>بسرعة</span><div class="row"><button class="btn" data-mq="today">النهارده</button><button class="btn" data-mq="month">الشهر ده كله</button><button class="btn" data-mq="prev">الشهر اللي فات</button><button class="btn" data-mq="log">من السجل (الشهر المختار)</button></div></div>
    <label class="dml">الموضوع</label><input type="text" id="dmSubj" class="ltr" readonly>
    <label class="dml">الرسالة</label><textarea id="dmBody" class="ltr" rows="11" readonly></textarea>
    <div class="row dmact"><button class="btn pri" data-ma="cs">انسخ الموضوع 📋</button><button class="btn pri" data-ma="cb">انسخ الرسالة 📋</button><button class="btn" data-ma="gm">افتح في Gmail ✉️</button><button class="btn" data-ma="xl">نزّل الإكسيل للمرفق ⬇️</button><button class="btn" data-ma="x">إغلاق</button></div>
    <small class="dmhint">الإيميل مش بيتبعت لوحده: انسخه أو افتحه في Gmail، وضيف المرفق والناس وابعته إنت.</small></div>`);
  m.classList.add('dmmw');
  const paint = () => { const t = dmMailText(); m.querySelector('#dmSubj').value = t.subj; m.querySelector('#dmBody').value = t.body; };
  paint();
  m.oninput = e => { if (e.target.id === 'dmA') M.a = e.target.value; if (e.target.id === 'dmB') M.b = e.target.value; dmMailSave(); paint(); };
  m.onclick = e => {
    const k = e.target.closest('[data-mk]'); if (k) { M[k.dataset.mk] = k.dataset.mv; if (M.mode === 'range' && !M.b) M.b = M.a; dmMailSave(); dmMail(); return; }
    const q = e.target.closest('[data-mq]');
    if (q) { const n = new Date(), v = q.dataset.mq;
      if (v === 'today') { M.mode = 'one'; M.a = dmIso(n); }
      if (v === 'month' || v === 'prev') { const y = n.getFullYear(), mo = n.getMonth() - (v === 'prev' ? 1 : 0); M.mode = 'range'; M.a = dmIso(new Date(y, mo, 1)); M.b = dmIso(v === 'prev' ? new Date(y, mo + 1, 0) : n); }
      if (v === 'log') { const r = dmLogRange(); if (!r) { toast('السجل فاضي في الشهر المختار'); return; } M.a = r[0]; M.b = r[1]; M.mode = r[0] === r[1] ? 'one' : 'range'; }
      dmMailSave(); dmMail(); return; }
    const a = e.target.closest('[data-ma]'); if (!a) return; const t = dmMailText();
    if (a.dataset.ma === 'cs') copyText(t.subj, 'الموضوع');
    if (a.dataset.ma === 'cb') copyText(t.body, 'الرسالة');
    if (a.dataset.ma === 'gm') window.open('https://mail.google.com/mail/?view=cm&fs=1&su=' + encodeURIComponent(t.subj) + '&body=' + encodeURIComponent(t.body), '_blank');
    if (a.dataset.ma === 'xl') dmExcel();
    if (a.dataset.ma === 'x') closeModal();
  };
}
