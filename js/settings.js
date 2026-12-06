/* ===== Připojení k úložišti, export a import ===== */
const APP_VER = '2026-12-06 časovač výdrže a oprava zvuku';
const normPath = (v, def) => { v = (v || '').trim() || def; return v[0] === '/' ? v : '/' + v; };

function connHint() {
  const c = Store.cfg;
  if (c.provider !== 'manual' && !Store.ready)
    return `<div class="card stack" style="border-color:var(--warn)"><b>Úložiště není připojeno</b><div class="muted" style="font-size:14px">Data zatím zůstávají jen v tomto zařízení. ${esc(Store.err || '')}</div><button class="btn sm" data-act="settings">Připojit</button></div>`;
  if (c.provider === 'manual' && !localStorage.getItem(CFG_KEY))
    return `<div class="card row" style="justify-content:space-between"><span class="muted" style="font-size:14px">Data jsou zatím jen v tomto zařízení. Nastav cloudové úložiště nebo zálohu.</span><button class="btn sm" data-act="settings">Připojení</button></div>`;
  return '';
}

/* ---------- Účty ---------- */
const profChip = () => { const r = PROF.reg(); return r.list.length > 1 ? `<button class="chip" data-act="profiles" aria-label="Přepnout účet">Účet: ${esc(PROF.name())}</button>` : ''; };
function profDialog() {
  const r = PROF.reg();
  const rows = r.list.map(p => `<div class="card row" style="justify-content:space-between;flex-wrap:nowrap"><span class="grow"><b>${esc(p.name)}</b>${p.id === r.active ? ' <span class="tag">aktivní</span>' : ''}</span>${p.id === r.active ? '' : `<button class="btn sm pri" data-act="profswitch" data-id="${p.id}">Přepnout</button>`}</div>`).join('');
  openDlg(`<h2>Účty</h2><p class="muted" style="margin:0;font-size:14px">Každý účet má vlastní připojení (úložiště, Dropbox App key, složka, role) a vlastní data v tomto zařízení. Hodí se pro oddělení více Dropboxů nebo pro trenéra s více klienty.</p>
    <div class="stack">${rows}</div>
    <div class="row"><button class="btn sm" data-act="profnew">+ Nový účet</button><button class="btn sm ghost" data-act="profrename">Přejmenovat aktivní</button>${r.list.length > 1 ? '<button class="btn sm ghost bad" data-act="profdel">Smazat účet</button>' : ''}</div>
    <button class="btn" data-act="close">Zavřít</button>`);
}
function settingsDialog() {
  const c = Store.cfg, key = c.dbxKey || (window.APP_CONFIG && APP_CONFIG.dropboxAppKey) || '';
  const opt = (v, l, cur) => `<option value="${v}"${v === cur ? ' selected' : ''}>${l}</option>`;
  const status = Store.ready
    ? (Store.isManual() ? 'Ruční režim: data jsou v tomto zařízení.' : 'Připojeno k úložišti.')
    : (c.provider === 'manual' ? 'Ruční režim.' : 'Nepřipojeno.' + (Store.err ? ' ' + Store.err : ''));
  openDlg(`<h2>Připojení</h2><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span class="muted" style="font-size:14px">Účet: <b>${esc(PROF.name())}</b></span><button class="btn sm" data-act="profiles">Účty</button></div><div class="muted" style="font-size:14px">${esc(status)}</div>
    <label class="field"><span class="lbl">Kdo jsem</span><select id="s-role">${opt('client', 'Klient (cvičím podle plánu)', c.role)}${opt('trainer', 'Trenér (upravuji plán klienta)', c.role)}</select></label>
    <label class="field"><span class="lbl">Úložiště</span><select id="s-prov">${opt('dropbox', 'Dropbox', c.provider)}${opt('webdav', 'Nextcloud / WebDAV', c.provider)}${opt('manual', 'Ručně (soubory, iCloud Drive přes Soubory)', c.provider)}</select></label>
    <div class="stack" data-prov="dropbox">
      <label class="field"><span class="lbl">Dropbox App key</span><input id="s-key" value="${esc(key)}" autocomplete="off"></label>
      <div class="muted" style="font-size:13px">Redirect URI v nastavení Dropbox aplikace: <b style="overflow-wrap:anywhere">${esc(DbxProv.redirectUri())}</b></div>
    </div>
    <div class="stack" data-prov="webdav">
      <label class="field"><span class="lbl">Adresa WebDAV</span><input id="s-url" value="${esc(c.davUrl)}" placeholder="https://cloud.example.cz/remote.php/dav/files/jmeno" autocomplete="off"></label>
      <label class="field"><span class="lbl">Uživatel</span><input id="s-user" value="${esc(c.davUser)}" autocomplete="off"></label>
      <label class="field"><span class="lbl">Aplikační heslo</span><input id="s-pass" type="password" value="${esc(c.davPass)}" autocomplete="off"></label>
      <div class="muted" style="font-size:13px">Heslo se ukládá jen v tomto prohlížeči. Použij aplikační heslo z Nextcloudu, ne hlavní.</div>
    </div>
    <div class="stack" data-prov="dropbox webdav">
      <label class="field"><span class="lbl">Složka v úložišti</span><input id="s-folder" value="${esc(c.folder)}" autocomplete="off"></label>
      <div class="muted" style="font-size:13px">Klient: sem se uloží app.json a plans.json. Složku nasdílej trenérovi s právem úprav. Trenér: zadej cestu ke sdílené složce od klienta (obvykle se objeví v kořeni úložiště pod stejným názvem).</div>
    </div>
    <div class="stack" data-prov="manual"><div class="muted" style="font-size:14px">Data zůstávají v tomto prohlížeči. Zálohu a přenos mezi klientem a trenérem děláš soubory níže, které můžeš uložit třeba do iCloud Drive nebo poslat zprávou.</div></div>
    <div class="row"><button class="btn pri grow" data-act="setsave">Uložit a připojit</button><button class="btn" data-act="close">Zavřít</button></div>
    <div class="muted" style="font-size:13px">Verze aplikace: ${APP_VER}</div>
    <div class="lbl">Záloha a soubory</div>
    <div class="muted" style="font-size:13px">Záloha obsahuje deník, plány, vlastní cviky i nastavení.${S.settings.backupT ? ' Poslední: ' + new Date(S.settings.backupT).toLocaleDateString('cs-CZ') + '.' : ''}</div>
    <div class="row"><button class="btn sm" data-act="exportf" data-n="app">Zálohovat vše</button><button class="btn sm" data-act="importf" data-n="app">Obnovit ze zálohy</button></div>
    <div class="row"><button class="btn sm" data-act="exportf" data-n="plans">Export plánů</button><button class="btn sm" data-act="importf" data-n="plans">Import plánů</button></div>`);
  applyProvVisibility(c.provider);
}
function applyProvVisibility(v) {
  dlg.querySelectorAll('[data-prov]').forEach(el => { el.hidden = !el.dataset.prov.split(' ').includes(v); });
}

function downloadJson(obj, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
async function exportFile(name) {
  if (name === 'app') {
    if (Store.cfg.role === 'trainer') { const sn = await Store.doc('app').get(); if (!sn.exists) { toast('Deník zatím neexistuje'); return; } downloadJson(sn.data(), 'app.json'); }
    else {
      downloadJson(snapshotLocal(), 'zelezna-kniha-zaloha-' + new Date().toISOString().slice(0, 10) + '.json');
      S.settings.backupN = S.logs.length; S.settings.backupT = Date.now(); persist(); if (!dlg.open) render();
    }
    return;
  }
  const snap = await Store.doc('plans').get();
  if (!snap.exists) { toast('Soubor s plány zatím neexistuje'); return; }
  downloadJson(snap.data(), 'plans.json');
}
async function importFile(input) {
  const name = input.dataset.n, f = input.files && input.files[0]; input.value = '';
  if (!f) return;
  try {
    const obj = JSON.parse(await f.text());
    if (typeof obj !== 'object' || !obj || Array.isArray(obj)) throw new Error('Soubor nemá správný formát');
    if (name === 'app') {
      if (Store.cfg.role === 'trainer') await Store.doc('app').set(obj);
      else { applyData(obj); saveLocal(); if (dbDoc) { dirty = true; await flush(); } }
    }
    else await Store.doc('plans').set(obj);
    toast('Soubor načten'); setTimeout(() => location.reload(), 500);
  } catch (e) { toast('Import se nepovedl: ' + (e.message || 'neplatný soubor')); }
}

const SETTINGS_ACTIONS = {
  profiles: () => profDialog(),
  profswitch: el => { const r = PROF.reg(); if (!r.list.some(p => p.id === el.dataset.id)) return; r.active = el.dataset.id; PROF.save(r); location.reload(); },
  profnew: () => openDlg(`<h2>Nový účet</h2><label class="field"><span class="lbl">Název účtu</span><input id="pn-name" maxlength="40" placeholder="např. Trenér, Dropbox 2" autocomplete="off"></label>
    <p class="muted" style="margin:0;font-size:14px">Po vytvoření se přepneš do nového účtu a otevře se Připojení, kde zadáš úložiště a Dropbox App key.</p>
    <div class="row"><button class="btn pri grow" data-act="profadd">Vytvořit a přepnout</button><button class="btn" data-act="profiles">Zpět</button></div>`),
  profadd: () => {
    const name = (($('#pn-name', dlg) || {}).value || '').trim().slice(0, 40);
    if (!name) { toast('Zadej název účtu'); return; }
    const r = PROF.reg(); let n = 2; while (r.list.some(p => p.id === 'p' + n)) n++;
    r.list.push({ id: 'p' + n, name }); r.active = 'p' + n; PROF.save(r);
    sessionStorage.setItem('zk.open', 'settings'); location.reload();
  },
  profrename: () => openDlg(`<h2>Přejmenovat účet</h2><label class="field"><span class="lbl">Název</span><input id="pn-name" maxlength="40" value="${esc(PROF.name())}" autocomplete="off"></label>
    <div class="row"><button class="btn pri grow" data-act="profren">Uložit</button><button class="btn" data-act="profiles">Zpět</button></div>`),
  profren: () => {
    const name = (($('#pn-name', dlg) || {}).value || '').trim().slice(0, 40); if (!name) return;
    const r = PROF.reg(); r.list.find(p => p.id === r.active).name = name; PROF.save(r); render(); profDialog();
  },
  profdel: () => {
    const r = PROF.reg(), others = r.list.filter(p => p.id !== r.active);
    openDlg(`<h2>Smazat účet</h2><p class="muted" style="margin:0;font-size:14px">Smaže se jen nastavení a data uložená v tomto zařízení. Soubory v Dropboxu nebo Nextcloudu zůstanou. Neexportovaná data ručního režimu se ztratí.</p>
      ${sel('pd-id', { l: 'Který účet', o: others.map(p => [p.id, p.name]), v: others[0].id })}
      <div class="row"><button class="btn bad grow" data-act="dopdel">Smazat</button><button class="btn" data-act="profiles">Zpět</button></div>`);
  },
  dopdel: () => {
    const id = (($('#pd-id', dlg) || {}).value || ''); const r = PROF.reg();
    if (!id || id === r.active) return;
    PROF.wipe(id); r.list = r.list.filter(p => p.id !== id); PROF.save(r); profDialog(); toast('Účet smazán');
  },
  settings: () => settingsDialog(),
  setsave: async () => {
    const g = id => ($('#' + id, dlg) || {}).value || '';
    const c = Store.cfg;
    Object.assign(c, {
      role: g('s-role'), provider: g('s-prov'), dbxKey: g('s-key').trim(), davUrl: g('s-url').trim(), davUser: g('s-user').trim(), davPass: g('s-pass'),
      folder: normPath(g('s-folder'), '/ZeleznaKniha').replace(/\/+$/, '')
    });
    Store.save();
    if (c.provider === 'dropbox' && !DbxProv.ready()) {
      try { await DbxProv.login(); } catch (e) { toast(e.message); }
      return;
    }
    closeDlg(); toast('Nastavení uloženo'); setTimeout(() => location.reload(), 400);
  },
  exportf: el => exportFile(el.dataset.n),
  importf: el => { const i = $('#impfile'); i.dataset.n = el.dataset.n; i.click(); }
};
