/* ===== Typy cviků =====
   Každý cvik se zapisuje podle toho, čím se měří. Hlavní číslo série je vždy v poli r (opakování, sekundy, minuty, metry),
   zátěž v poli w. Kardio má navíc kilometry (d), guma barvu (b). Ke každé sérii jde napsat poznámka (n).
   wr  váha × opakování (výchozí)
   bw  vlastní váha, volitelně s přídavnou zátěží (+kg)
   as  asistovaný stroj: kg asistence, čím méně, tím lépe
   tm  výdrž na čas: sekundy, volitelně se závažím
   cd  kardio: minuty a kilometry
   ds  nošení a tlačení: kg a metry
   bd  guma: barva gumy a opakování */
const XT = {
  wr: { n: 'Váha × opakování', a: 'kg', b: 'opakování' },
  bw: { n: 'Vlastní váha (+ zátěž)', a: '+kg', b: 'opakování', tag: 'vlastní váha' },
  as: { n: 'S asistencí (méně = lépe)', a: 'asistence kg', b: 'opakování', tag: 's asistencí' },
  tm: { n: 'Výdrž na čas', a: 'kg', b: 'sekundy', tag: 'na čas' },
  cd: { n: 'Kardio (minuty a km)', a: 'minuty', b: 'km', tag: 'kardio' },
  ds: { n: 'Vzdálenost (kg a metry)', a: 'kg', b: 'metry', tag: 'na vzdálenost' },
  bd: { n: 'Guma (barva a opakování)', a: 'guma', b: 'opakování', tag: 'guma' }
};
const BANDS = ['žlutá', 'červená', 'zelená', 'modrá', 'černá', 'fialová', 'oranžová', 'šedá'];
const XT_ASSIST = new Set(['assch', 'dipm']);
const BW_OK = new Set(['pullbar', 'box', 'trx', 'bench', 'fitball', 'abwheel', 'rack', 'rope']);
const xtCache = {};
function xtype(x) {
  const e = exOf(x);
  if (e.t && XT[e.t]) return e.t;
  if (xtCache[x]) return xtCache[x];
  let t = 'wr';
  const u = parseReps(e.r).unit;
  const tags = (EQ_OF[x] || []).concat(HOME_OF[x] || []).flatMap(v => v.split('|'));
  if (XT_ASSIST.has(x)) t = 'as';
  else if (u === 'min') t = 'cd';
  else if (u === 's') t = 'tm';
  else if (u === 'm') t = 'ds';
  else if (tags.includes('bands') && !tags.some(v => ['db', 'bb', 'kb', 'med'].includes(v))) t = 'bd';
  else if ((EQ_OF[x] || HOME_OF[x]) && tags.every(v => BW_OK.has(v))) t = 'bw';
  if (!e.custom) xtCache[x] = t;
  return t;
}
/* do objemu (kg × opakování) se počítají jen cviky, kde váha opravdu znamená zátěž */
const volType = t => t === 'wr' || t === 'bw';
function setVol(x, s) { return volType(xtype(x)) ? (s.w || 0) * (s.r || 0) : 0; }
/* hodnota pro rekord: váha, u výdrže čas; asistence, kardio a guma rekordy nemají */
function prVal(x, s) {
  const t = xtype(x);
  if (t === 'tm') return s.r || 0;
  if (t === 'wr' || t === 'bw' || t === 'ds') return s.w || 0;
  return 0;
}
const prUnit = x => xtype(x) === 'tm' ? 's' : 'kg';
function bestVal(x) {
  let v = 0;
  for (const l of S.logs) for (const it of l.items) if (it.x === x) for (const s of it.sets) if (s.ok !== false) v = Math.max(v, prVal(x, s));
  return v;
}
/* zápis série podle typu, např. "60×8", "+10 kg × 6", "45 s", "20 min · 3,2 km" */
function fmtSet(x, s) {
  const t = xtype(x), w = s.w || 0, r = s.r || 0;
  switch (t) {
    case 'bw': return w > 0 ? `${r} (+${fmtKg(w)} kg)` : `${r}×`;
    case 'as': return `${r} (asist. ${fmtKg(w)} kg)`;
    case 'tm': return `${r} s${w > 0 ? ' s ' + fmtKg(w) + ' kg' : ''}`;
    case 'cd': return `${r} min${s.d ? ' · ' + fmtKg(s.d) + ' km' : ''}`;
    case 'ds': return `${w > 0 ? fmtKg(w) + ' kg × ' : ''}${r} m`;
    case 'bd': return `${r}× ${s.b || 'guma'}`;
    default: return `${fmtKg(w)}×${r}`;
  }
}
/* tabulka rekordů podle počtu opakování: nejtěžší váha, se kterou jsi dal aspoň N opakování */
const REP_COLS = [1, 2, 3, 5, 8, 10, 12, 15];
function repRecords(x) {
  const t = xtype(x); if (t !== 'wr' && t !== 'bw') return [];
  const best = {};
  for (const l of S.logs) for (const it of l.items) if (it.x === x) for (const s of it.sets) {
    if (s.ok === false || !(s.w > 0) || !(s.r > 0)) continue;
    for (const n of REP_COLS) if (s.r >= n && (!best[n] || s.w > best[n].w || (s.w === best[n].w && l.date < best[n].t))) best[n] = { w: s.w, r: s.r, t: l.date };
  }
  /* stejná série platí pro víc sloupců; nechá se jen jednou, u nejvyššího počtu opakování */
  const rows = REP_COLS.filter(n => best[n]).map(n => Object.assign({ n }, best[n]));
  return rows.filter((r, i) => !rows.slice(i + 1).some(o => o.w === r.w && o.r === r.r && o.t === r.t));
}
function repRecordsHtml(x) {
  const rows = repRecords(x); if (!rows.length) return '';
  const pre = xtype(x) === 'bw' ? '+' : '';
  return `<div class="stack" style="gap:6px"><span class="lbl">Rekordy podle počtu opakování</span>
    <table class="rtab"><thead><tr><th>Opak.</th><th>Váha</th><th>Odhad maxima</th><th>Kdy</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.r}</td><td><b>${pre}${fmtKg(r.w)} kg</b></td><td>${pre ? '–' : fmtKg(Math.round(e1rm(r.w, r.r))) + ' kg'}</td><td>${fmtShort(r.t)}</td></tr>`).join('')}</tbody></table>
    <div class="muted" style="font-size:13px">Nejtěžší váha pro daný počet opakování. Když jsi s nějakou váhou dal víc opakování, platí i pro méně.</div></div>`;
}
/* poslední vlastní poznámka ke cviku z deníku */
function lastNote(x) {
  for (const l of S.logs.slice().sort((a, b) => b.date - a.date)) for (const it of l.items) if (it.x === x) {
    const sn = it.sets.filter(s => s.n).map(s => s.n);
    if (it.n || sn.length) return { t: l.date, text: [it.n].concat(sn).filter(Boolean).join(' · ') };
  }
  return null;
}
/* ---------- Jak na to ---------- */
function howtoDialog(x) {
  const e = exOf(x), h = howOf(x), t = xtype(x);
  const imgs = h && h[0] ? `<div class="howimgs">${[0, 1].map(i => `<img src="${imgOf(x, i)}" alt="${esc(e.n)}: ${i ? 'konec' : 'začátek'} pohybu" loading="lazy" crossorigin="anonymous" onerror="this.style.display='none'">`).join('')}</div>` : '';
  const steps = h ? `<ol class="steps">${h.slice(1).map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : '';
  openDlg(`<h2>${esc(e.n)}</h2>${imgs}
    <div class="row"><span class="tag">${esc(CATMAP[e.c] || '')}</span>${XT[t].tag ? `<span class="tag" style="background:var(--surface2);color:var(--muted)">${XT[t].tag}</span>` : ''}</div>
    <div class="mach">Vybavení: <b>${esc(e.m)}</b></div><div class="mach">Svaly: <b>${esc(e.mu)}</b></div>${benchHtml(x)}
    ${steps || '<p class="muted" style="margin:0">Popis k vlastnímu cviku zatím není, níže je tvoje poznámka.</p>'}
    ${e.tip ? `<div class="card" style="padding:10px;font-size:14px"><span class="tag">Tip</span> ${esc(e.tip)}</div>` : ''}
    <div class="num muted" style="font-size:13px">Doporučeno ${e.s} × ${esc(e.r)} · pauza ${e.rest} s</div>
    ${imgs ? '<div class="muted" style="font-size:12px">Obrázek je ilustrační, vybavení se může lišit. Zdroj: Free Exercise DB (volné dílo).</div>' : ''}
    <button class="btn" data-act="close">Zavřít</button>`);
}
/* obrázky cviků z dnešního tréninku se načtou dopředu, aby byly k dispozici i bez signálu */
function prefetchImgs(xs) {
  if (typeof Image === 'undefined') return;
  xs.forEach(x => [0, 1].forEach(i => { const u = imgOf(x, i); if (u) { const im = new Image(); im.crossOrigin = 'anonymous'; im.src = u; } }));
}
/* ---------- Poznámky k sérii a cviku ---------- */
function noteDialog(i, j) {
  const it = S.sess.items[i], set = j == null ? null : it.sets[j];
  const cur = set ? set.n : it.mn;
  openDlg(`<h2>${set ? `Poznámka k sérii ${j + 1}` : 'Poznámka ke cviku'}</h2><div class="muted" style="font-size:14px">${esc(exOf(it.x).n)}</div>
    <label class="field"><span class="lbl">${set ? 'Např. těžké poslední opakování, pomoc parťáka' : 'Např. nastavení sedáku 4, úchop užší'}</span><textarea id="nt-text" rows="3" maxlength="200">${esc(cur || '')}</textarea></label>
    <div class="row"><button class="btn pri grow" data-act="ntsave" data-i="${i}"${set ? ` data-j="${j}"` : ''}>Uložit</button>${cur ? `<button class="btn ghost bad" data-act="ntdel" data-i="${i}"${set ? ` data-j="${j}"` : ''}>Smazat</button>` : ''}<button class="btn" data-act="close">Zpět</button></div>`);
}
function setNote(el, v) {
  const it = S.sess.items[+el.dataset.i]; if (!it) return;
  if (el.dataset.j != null) { const z = it.sets[+el.dataset.j]; if (z) { if (v) z.n = v; else delete z.n; } }
  else { if (v) it.mn = v; else delete it.mn; }
  closeDlg(); persist(); render();
}
/* ---------- Statistiky tréninků ---------- */
const STATS = { freq: ['Tréninky za týden', ''], dur: ['Průměrná délka', 'min'], vol: ['Objem za týden', 't'], sets: ['Série za týden', ''] };
const weekStart = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
function weeklyStats(n = 12) {
  const w0 = weekStart(Date.now()), weeks = [];
  for (let i = n - 1; i >= 0; i--) { const d = new Date(w0); d.setDate(d.getDate() - 7 * i); weeks.push({ t: d.getTime(), freq: 0, durSum: 0, vol: 0, sets: 0 }); }
  S.logs.forEach(l => {
    const ws = weekStart(l.date), w = weeks.find(x => x.t === ws); if (!w) return;
    w.freq++; w.durSum += (l.dur || 0) / 60;
    l.items.forEach(it => it.sets.forEach(s => { w.sets++; w.vol += setVol(it.x, s); }));
  });
  weeks.forEach(w => { w.dur = w.freq ? Math.round(w.durSum / w.freq) : 0; w.vol = Math.round(w.vol / 100) / 10; });
  return weeks;
}
function barSvg(vals, labels, unit, label) {
  const W = 360, H = 170, L = 30, R = 8, T = 18, B = 24, n = vals.length, max = Math.max(1, ...vals);
  const bw = (W - L - R) / n, Y = v => T + (1 - v / max) * (H - T - B);
  const bars = vals.map((v, i) => `<rect x="${(L + i * bw + 3).toFixed(1)}" y="${Y(v).toFixed(1)}" width="${(bw - 6).toFixed(1)}" height="${(H - B - Y(v)).toFixed(1)}" rx="3" fill="var(--accent)" opacity="${i === n - 1 ? 1 : .55}"/>${v ? `<text x="${(L + i * bw + bw / 2).toFixed(1)}" y="${(Y(v) - 4).toFixed(1)}" text-anchor="middle" font-size="10" font-family="JetBrains Mono,monospace" fill="var(--muted)">${fmtKg(v)}</text>` : ''}`).join('');
  const xl = labels.map((s, i) => (n - 1 - i) % 2 === 0 ? `<text x="${(L + i * bw + bw / 2).toFixed(1)}" y="${H - 7}" text-anchor="middle" font-size="10" font-family="JetBrains Mono,monospace" fill="var(--muted)">${s}</text>` : '').join('');
  return `<div class="chartbox"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(label)}${unit ? ' (' + unit + ')' : ''} po týdnech">
    <line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="var(--line)"/>${bars}${xl}</svg></div>`;
}
function streakWeeks() {
  const set = new Set(S.logs.map(l => weekStart(l.date)));
  let t = weekStart(Date.now()), n = 0;
  if (!set.has(t)) { const d = new Date(t); d.setDate(d.getDate() - 7); t = d.getTime(); }
  while (set.has(t)) { n++; const d = new Date(t); d.setDate(d.getDate() - 7); t = d.getTime(); }
  return n;
}
function statsHtml() {
  if (S.logs.length < 2) return '';
  const k = STATS[ui.stat] ? ui.stat : 'freq', wk = weeklyStats(12);
  const vals = wk.map(w => w[k]), labels = wk.map(w => { const d = new Date(w.t); return d.getDate() + '.' + (d.getMonth() + 1); });
  const act = wk.filter(w => w.freq), avg = (act.reduce((a, w) => a + w.freq, 0) / 12);
  const durs = S.logs.filter(l => l.dur > 0).map(l => l.dur / 60), avgDur = durs.length ? Math.round(durs.reduce((a, b) => a + b, 0) / durs.length) : 0;
  const chips = Object.keys(STATS).map(id => `<button class="chip" aria-pressed="${id === k}" data-act="stat" data-v="${id}">${STATS[id][0]}</button>`).join('');
  return `<div class="card stack"><span class="lbl">Statistiky za 12 týdnů</span>
    <div class="grid2"><div class="stat"><span class="lbl">Průměr</span><b class="num">${fmtKg(Math.round(avg * 10) / 10)}×</b><span class="muted">tréninků týdně</span></div>
      <div class="stat"><span class="lbl">Délka</span><b class="num">${avgDur} min</b><span class="muted">průměrný trénink</span></div>
      <div class="stat"><span class="lbl">V řadě</span><b class="num">${streakWeeks()}</b><span class="muted">týdnů s tréninkem</span></div></div>
    <div class="chips" role="group" aria-label="Co graf ukazuje">${chips}</div>
    ${barSvg(vals, labels, STATS[k][1], STATS[k][0])}
    <div class="muted" style="font-size:13px">${STATS[k][0]}${STATS[k][1] ? ' (' + STATS[k][1] + ')' : ''}, poslední sloupec je tento týden.${k === 'vol' ? ' Objem počítá jen cviky se zátěží, ne kardio, výdrže ani asistenci.' : ''}</div></div>`;
}

const TYPE_ACTIONS = {
  howto: el => howtoDialog(el.dataset.x),
  setnote: el => noteDialog(+el.dataset.i, +el.dataset.j),
  exnote: el => noteDialog(+el.dataset.i, null),
  ntsave: el => setNote(el, (($('#nt-text', dlg) || {}).value || '').trim().slice(0, 200)),
  ntdel: el => setNote(el, ''),
  stat: el => { ui.stat = el.dataset.v; render(); },
  holdgo: el => holdStart(+el.dataset.i, +el.dataset.j),
  holdstop: () => holdStop(false),
  holdcancel: () => { if (S.sess) { S.sess.hold = null; persist(); render(); } }
};
