/* ===== Vykreslení: společné části, Dnes, Trénink ===== */
const TABS = [['home', 'Dnes'], ['plans', 'Plány'], ['lib', 'Cviky'], ['hist', 'Deník']];

function render() {
  const coach = MODE === 'coach', tabs = coach ? COACH_TABS : TABS, cur = coach ? ui.ctab : ui.tab;
  const view = coach ? viewCoach() : { home: viewHome, plans: viewPlans, lib: viewLib, hist: viewHist }[ui.tab]();
  const nav = tabs.map(([id, n]) => `<button data-act="${coach ? 'ctab' : 'tab'}" data-v="${id}"${cur === id ? ' aria-current="page"' : ''}>${n}</button>`).join('');
  $('#app').innerHTML = `<div class="wrap">${view}</div><nav class="nav" style="grid-template-columns:repeat(${tabs.length},1fr)" aria-label="Hlavní navigace">${nav}</nav>`;
  if (S.sess && !tick) startTick();
}

function setVolume(logs) {
  let v = 0; for (const l of logs) for (const it of l.items) for (const s of it.sets) v += setVol(it.x, s);
  return v;
}

function nextDayFor(p) {
  const last = S.logs.find(l => l.planId === p.id);
  if (!last) return 0;
  const i = p.days.findIndex(d => d.t === last.dayT);
  return i < 0 ? 0 : (i + 1) % p.days.length;
}

function viewHome() {
  if (S.sess) return viewSession();
  const week = S.logs.filter(l => Date.now() - l.date < 7 * 864e5);
  const stats = `<div class="grid2">
    <div class="stat"><span class="lbl">Za 7 dní</span><b class="num">${week.length}×</b><span class="muted">tréninků</span></div>
    <div class="stat"><span class="lbl">Objem 7 dní</span><b class="num">${Math.round(setVolume(week) / 1000 * 10) / 10} t</b><span class="muted">kg × opakování</span></div>
    <div class="stat"><span class="lbl">Celkem</span><b class="num">${S.logs.length}</b><span class="muted">uložených tréninků</span></div>
  </div>`;
  let body;
  if (!S.plans.length) {
    body = `<div class="card stack"><h2>Začni plánem</h2>
      <p class="muted" style="margin:0">Nech si sestavit rozpis podle cíle a úrovně, nebo si poskládej vlastní z ${EX.length} cviků na konkrétních strojích.</p>
      <div class="row"><button class="btn pri" data-act="gen">Vygenerovat plán</button><button class="btn" data-act="newplan">Prázdný plán</button></div></div>`;
  } else {
    body = S.plans.map(p => {
      const ni = nextDayFor(p);
      const days = p.days.map((d, i) => `<button class="btn${i === ni ? ' pri' : ''}" data-act="start" data-p="${p.id}" data-d="${i}">${esc(d.t)}${d.ex.some(i => i.chg) ? ' <span class="tag chg">změna</span>' : ''}<br><small class="num" style="opacity:.8">${d.ex.length} cviků · ${d.ex.reduce((a, b) => a + b.s, 0)} sérií</small></button>`).join('');
      return `<div class="card stack"><div class="row" style="justify-content:space-between"><h2>${esc(p.name)}</h2>${p.days.length > 1 ? '<span class="tag">Na řadě: ' + esc(p.days[ni].t) + '</span>' : ''}</div><div class="grid2">${days}</div></div>`;
    }).join('');
  }
  return `<div class="top"><div><small>${new Date().toLocaleDateString('cs-CZ', { weekday: 'long', day: 'numeric', month: 'long' })}</small><h1>Železná kniha</h1></div><button class="btn sm ghost" data-act="settings">Připojení</button></div>${profChip() ? `<div class="row">${profChip()}</div>` : ''}${connHint()}${backupHint()}${coachSlot()}${stats}${body}`;
}

function viewSession() {
  const s = S.sess;
  const total = s.items.reduce((a, it) => a + it.sets.length, 0);
  const done = s.items.reduce((a, it) => a + it.sets.filter(z => z.ok).length, 0);
  const hold = s.hold, hit = hold && s.items[hold.i];
  const timer = hold && hit
    ? `<div class="timer hold" id="holdBox"><div><span class="lbl" style="color:inherit;opacity:.7">${esc(exOf(hit.x).n)} · série ${hold.j + 1} · ${hold.dur} s</span><div id="holdL" style="font-weight:700">Připrav se</div><div class="t" id="holdT">${hold.prep}</div></div><div class="row"><button class="btn sm" data-act="holdstop">Hotovo</button><button class="btn sm" data-act="holdcancel">Zrušit</button></div></div>`
    : s.rest
    ? `<div class="timer" id="restBox"><div><span class="lbl" style="color:inherit;opacity:.7">Pauza</span><div class="t" id="restT">${mmss((s.rest.end - Date.now()) / 1000)}</div></div><div class="row"><button class="btn sm" data-act="rest+">+30 s</button><button class="btn sm" data-act="rest0">Přeskočit</button></div></div>`
    : `<div class="timer"><div><span class="lbl" style="color:inherit;opacity:.7">Čas tréninku</span><div class="t" id="sessClock">${mmss((Date.now() - s.start) / 1000)}</div></div><span class="num">${done}/${total} sérií</span></div>`;
  const place = s.place || 'gym';
  const items = s.items.map((it, i) => {
    const e = exOf(it.x), best = bestVal(it.x), t = xtype(it.x), X = XT[t], ln = lastNote(it.x);
    const cw = (it.sets.find(z => !z.ok) || it.sets[it.sets.length - 1] || {}).w || 0;
    const nxt = it.ss && s.items[i + 1], prv = i > 0 && s.items[i - 1].ss;
    const sst = nxt ? `<span class="tag">Supersérie s: ${esc(exOf(nxt.x).n)}</span>` : (prv ? '<span class="tag">Supersérie</span>' : '');
    const plates = t === 'wr' && loadKind(it.x) === 'bb' && cw > 0 ? platesText(cw, place) : '';
    const firstOfCat = s.items.findIndex(o => exOf(o.x).c === e.c) === i && !it.sets.some(z => z.ok);
    const warm = firstOfCat && t === 'wr' ? warmupText(it.x, cw, place) : '';
    const extra = (plates ? `<div class="num muted" style="font-size:13px">Na činku: ${esc(plates)}</div>` : '') + (warm ? `<div class="num muted" style="font-size:13px">Rozcvičení: ${esc(warm)}</div>` : '');
    const inp = (f, z, j, lbl, mode) => `<input inputmode="${mode}" aria-label="${lbl}, série ${j + 1}" data-f="${f}" data-i="${i}" data-j="${j}" value="${z[f] ? String(z[f]).replace('.', ',') : ''}" placeholder="${lbl}">`;
    const sets = it.sets.map((z, j) => {
      const a = t === 'cd' ? inp('r', z, j, 'min', 'numeric')
        : t === 'bd' ? `<select aria-label="Guma, série ${j + 1}" data-f="b" data-i="${i}" data-j="${j}"><option value="">guma</option>${BANDS.map(b => `<option${z.b === b ? ' selected' : ''}>${b}</option>`).join('')}</select>`
        : inp('w', z, j, X.a, 'decimal');
      const b = t === 'cd' ? inp('d', z, j, 'km', 'decimal') : inp('r', z, j, X.b === 'opakování' ? 'opak.' : X.b, 'numeric');
      return `<div class="set${z.ok ? ' ok' : ''}"><span class="n">${j + 1}</span>${a}${b}
      <button class="nb${z.n ? ' on' : ''}" aria-label="Poznámka k sérii ${j + 1}" data-act="setnote" data-i="${i}" data-j="${j}">✎</button>
      <button class="done" aria-label="Série ${j + 1} hotová" data-act="done" data-i="${i}" data-j="${j}">${z.ok ? '✓' : ''}</button></div>${z.n ? `<div class="setnote">Série ${j + 1}: ${esc(z.n)}</div>` : ''}`;
    }).join('');
    return `<div class="card stack"><div class="ex"><div class="grow"><h3><button class="xname" data-act="howto" data-x="${it.x}">${esc(e.n)}</button></h3><div class="mach">Stroj: <b>${esc(e.m)}</b></div></div><span class="tag num">${it.sets.length} × ${esc(it.plan)}</span></div>
      ${sst || it.sets.some(z => z.pr) ? `<div class="row">${sst}${it.sets.some(z => z.pr) ? '<span class="tag" style="background:var(--ok);color:#fff">Nový rekord</span>' : ''}</div>` : ''}
      ${it.chg ? '<div><span class="tag chg">Změna od trenéra</span> <span style="font-size:14px">' + esc(it.chg) + '</span></div>' : ''}${it.note ? '<div class="card" style="padding:10px;font-size:14px"><b>Trenér:</b> ' + esc(it.note) + '</div>' : ''}
      <div class="muted" style="font-size:14px">${esc(e.tip)}${best ? ` <span class="num">· rekord ${fmtKg(best)} ${prUnit(it.x)}</span>` : ''}</div>
      ${benchHtml(it.x)}
      ${it.mn ? `<div class="card" style="padding:10px;font-size:14px"><b>Moje poznámka:</b> ${esc(it.mn)}</div>` : ln ? `<div class="muted" style="font-size:13px">Tvoje poznámka z ${fmtShort(ln.t)}: ${esc(ln.text)}</div>` : ''}
      ${it.sug ? `<div class="card" style="padding:10px;font-size:14px"><span class="tag">Doporučení</span> ${esc(it.sug)}${it.last ? `<div class="num muted" style="font-size:13px;margin-top:4px">${esc(it.last)}</div>` : ''}</div>` : ''}${extra}
      <div class="sets"><div class="set" style="font-size:11px"><span></span><span class="lbl" style="text-align:center">${X.a}</span><span class="lbl" style="text-align:center">${X.b}</span><span></span><span></span></div>${sets}</div>
      ${t === 'tm' ? (() => { const j = it.sets.findIndex(z => !z.ok); return j < 0 ? '' : `<button class="btn pri" data-act="holdgo" data-i="${i}" data-j="${j}">▶ Časovač: série ${j + 1} · ${it.sets[j].r || parseReps(it.plan).lo} s</button>`; })() : ''}
      <div class="row"><button class="btn sm ghost" data-act="addset" data-i="${i}">+ Série</button><button class="btn sm ghost" data-act="delset" data-i="${i}">− Série</button><button class="btn sm ghost" data-act="exnote" data-i="${i}">${it.mn ? 'Upravit poznámku' : 'Poznámka ke cviku'}</button><button class="btn sm ghost" data-act="howto" data-x="${it.x}">Jak na to</button></div></div>`;
  }).join('');
  const awake = `<div class="chips">${'wakeLock' in navigator ? `<button class="chip" aria-pressed="${S.settings.keepAwake !== false}" data-act="awake">Displej zůstane zapnutý</button>` : ''}<button class="chip" aria-pressed="${S.settings.sound !== false}" data-act="sound">Zvuky (pauza a časovač)</button>${S.settings.sound !== false ? `<button class="chip" aria-pressed="${S.settings.sndLoud === true}" data-act="sndloud">Pípat i v tichém režimu (zastaví hudbu)</button>` : ''}</div>`;
  return `<div class="top"><div><small>${esc(s.planName)}</small><h1>${esc(s.dayT)}</h1></div></div>${timer}${awake}
    <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><i style="width:${total ? done / total * 100 : 0}%"></i></div>${items}
    <div class="row"><button class="btn grow" data-act="sessadd">+ Přidat cvik</button></div>
    <div class="row"><button class="btn pri grow" data-act="finish">Dokončit trénink</button><button class="btn bad" data-act="discard">Zahodit</button></div>`;
}
