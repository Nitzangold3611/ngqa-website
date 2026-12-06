// Central console – NGQA's client sites and their feature flags (routes #clients, #clients/<id>).
// The flags live on each client's site; this screen reads and saves them through /api/admin/console/… (the server
// talks to the client with that client's secret key – the key never reaches the browser).

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const SITE = { live: "האתר האמיתי", test: "אתר הבדיקה" };

/** The client's flags after dependencies (same rules as the client's features.js – the catalog comes from the client). */
function resolve(catalog, chosen, locked) {
  const f = {};
  for (const id of Object.keys(catalog)) f[id] = id in locked ? !!locked[id] : chosen[id] !== false;
  for (let changed = true; changed; ) {
    changed = false;
    for (const [id, d] of Object.entries(catalog)) {
      if (!f[id]) continue;
      if ((d.requires || []).some((r) => !f[r]) || (d.requiresAny && !d.requiresAny.some((r) => f[r]))) { f[id] = false; changed = true; }
    }
  }
  return f;
}

let CLIENTS = [];

export async function renderClients(view, { api, toast }) {
  view.innerHTML = `<div class="bar"><h1>לקוחות ופיצ׳רים</h1><div class="actions"><button class="btn orange" type="button" id="cl-add">+ לקוח חדש</button></div></div><p class="hint">טוען…</p>`;
  try { CLIENTS = (await api("console/clients")).clients; } catch (e) { view.querySelector(".hint").textContent = e.message; return; }
  const draw = (fresh) => {
    view.innerHTML = `<div class="bar"><h1>לקוחות ופיצ׳רים</h1><div class="actions"><button class="btn orange" type="button" id="cl-add">+ לקוח חדש</button></div></div>
    <p class="tr-hint">כל האתרים שנבנו על מערכת המסעדות (תבנית Parco). בחרו לקוח כדי לפתוח ולסגור לו פיצ׳רים – באתר האמיתי או באתר הבדיקה. רק מכאן (או מ-<span dir="ltr">/ngqa</span> באתר של הלקוח) – לבעל העסק אין גישה.</p>
    ${fresh ? keyBox(fresh) : ""}
    <div id="cl-form"></div>
    ${CLIENTS.length ? `<div class="list" style="margin-top:14px">${CLIENTS.map((c) => `<div class="row" style="grid-template-columns:1fr auto">
      <div><div class="t">${esc(c.name)}</div><div class="sub" dir="ltr" style="text-align:right">${[c.liveUrl, c.testUrl].filter(Boolean).map(esc).join(" · ")}</div>${c.note ? `<div class="sub">${esc(c.note)}</div>` : ""}</div>
      <div class="acts"><a class="btn sm" href="#clients/${c.id}">פיצ׳רים</a><button class="btn sm ghost" type="button" data-edit="${c.id}">עריכה</button><button class="btn sm danger" type="button" data-del="${c.id}">הסרה</button></div></div>`).join("")}</div>`
      : `<p class="empty" style="margin-top:14px">עוד אין לקוחות. לחצו "+ לקוח חדש" – למשל Parco, עם הכתובות <span dir="ltr">https://www.parco.co.il</span> ו-<span dir="ltr">https://dev--parcoitaly.netlify.app</span>.</p>`}`;
  };
  const form = (c = {}) => {
    view.querySelector("#cl-form").innerHTML = `<form class="form" id="cl-f" style="margin-top:14px">
      <h2>${c.id ? `עריכת ${esc(c.name)}` : "לקוח חדש"}</h2>
      <label class="f"><span>שם הלקוח</span><input name="name" required maxlength="80" value="${esc(c.name || "")}" placeholder="Parco"></label>
      <label class="f"><span>כתובת האתר האמיתי</span><input name="liveUrl" class="mono" dir="ltr" value="${esc(c.liveUrl || "")}" placeholder="https://www.parco.co.il"></label>
      <label class="f"><span>כתובת אתר הבדיקה</span><input name="testUrl" class="mono" dir="ltr" value="${esc(c.testUrl || "")}" placeholder="https://dev--parcoitaly.netlify.app"></label>
      <label class="f"><span>הערה (רשות)</span><input name="note" maxlength="300" value="${esc(c.note || "")}"></label>
      ${c.id ? `<label class="f bool"><input type="checkbox" name="newKey"> <span>ליצור מפתח חדש (המפתח הישן יפסיק לעבוד – צריך להעתיק את החדש לנטליפיי של הלקוח)</span></label>` : `<p class="hint" style="margin:0">אחרי השמירה יוצג מפתח – מעתיקים אותו פעם אחת לנטליפיי של הלקוח.</p>`}
      <div style="display:flex;gap:8px"><button class="btn" type="submit">שמירה</button><button class="btn ghost" type="button" id="cl-cancel">ביטול</button></div>
      <p class="err" role="alert"></p></form>`;
    const f = view.querySelector("#cl-f");
    f.name.focus();
    view.querySelector("#cl-cancel").onclick = () => (view.querySelector("#cl-form").innerHTML = "");
    f.onsubmit = async (e) => {
      e.preventDefault();
      const body = { name: f.name.value, liveUrl: f.liveUrl.value, testUrl: f.testUrl.value, note: f.note.value, ...(f.newKey?.checked ? { newKey: true } : {}) };
      try {
        const r = c.id ? await api(`console/clients/${c.id}`, { method: "PATCH", body: JSON.stringify(body) }) : await api("console/clients", { method: "POST", body: JSON.stringify(body) });
        CLIENTS = c.id ? CLIENTS.map((x) => (x.id === c.id ? r.client : x)) : [...CLIENTS, r.client];
        draw(r.token ? { name: r.client.name, token: r.token, sites: [r.client.liveUrl, r.client.testUrl].filter(Boolean) } : null);
        toast(c.id ? "נשמר" : "הלקוח נוסף");
      } catch (x) { f.querySelector(".err").textContent = x.message; }
    };
  };
  draw();
  view.onclick = async (e) => {
    if (e.target.closest("#cl-add")) return form();
    const ed = e.target.closest("[data-edit]");
    if (ed) return form(CLIENTS.find((c) => c.id === ed.dataset.edit));
    const del = e.target.closest("[data-del]");
    if (del) {
      const c = CLIENTS.find((x) => x.id === del.dataset.del);
      if (!confirm(`להסיר את ${c.name} מהרשימה? האתר של הלקוח לא משתנה, רק המפתח נמחק מכאן.`)) return;
      await api(`console/clients/${c.id}`, { method: "DELETE" });
      CLIENTS = CLIENTS.filter((x) => x.id !== c.id);
      draw();
      toast("הוסר");
    }
    const cp = e.target.closest("[data-copy]");
    if (cp) {
      await navigator.clipboard.writeText(cp.dataset.copy).catch(() => {});
      toast("המפתח הועתק");
    }
  };
}

function keyBox({ name, token, sites }) {
  return `<div class="share-box" style="margin-top:14px;border-color:var(--orange);background:#fff4e5" role="alert">
    <strong>המפתח של ${esc(name)} – מוצג עכשיו בלבד</strong>
    <div class="share-row"><input readonly value="${esc(token)}" aria-label="המפתח" onfocus="this.select()"><button class="btn sm" type="button" data-copy="${esc(token)}">העתקה</button></div>
    <small>בנטליפיי של הלקוח: Site configuration → Environment variables → Add variable → שם: <b dir="ltr">CONSOLE_TOKEN</b>, ערך: המפתח (לכל ההקשרים – גם Production וגם Branch deploys). אחרי זה Deploys → Trigger deploy, כדי שהאתר יכיר את המפתח.${sites.length ? ` האתרים: <span dir="ltr">${sites.map(esc).join(" , ")}</span>` : ""}</small>
  </div>`;
}

export async function renderClientFeatures(view, id, { api, toast }, setDirty) {
  const site = sessionStorage.getItem("cl-site") === "test" ? "test" : "live";
  let D, chosen, saved;
  view.innerHTML = `<p class="hint">טוען את הפיצ׳רים מהאתר של הלקוח…</p>`;
  if (!CLIENTS.length) CLIENTS = (await api("console/clients").catch(() => ({ clients: [] }))).clients;
  const c = CLIENTS.find((x) => x.id === id);
  if (!c) { view.innerHTML = `<p class="empty">לקוח לא נמצא. <a href="#clients">לרשימת הלקוחות</a></p>`; return; }
  const head = (extra = "") => `<div class="bar"><h1>${esc(c.name)} – פיצ׳רים</h1><div class="actions">
      <a class="btn ghost sm" href="#clients">← כל הלקוחות</a>
      <div class="lang-tabs" role="tablist" aria-label="איזה אתר" style="position:static;margin:0;border:0">${["live", "test"].map((s) => `<button type="button" role="tab" data-site="${s}" aria-selected="${s === site}" ${!(s === "test" ? c.testUrl : c.liveUrl) ? "disabled" : ""}>${SITE[s]}</button>`).join("")}</div></div></div>${extra}`;
  try {
    D = await api(`console/clients/${id}/features?site=${site}`);
  } catch (e) {
    view.innerHTML = head(`<div class="warn" role="alert"><strong>לא הצלחנו לקרוא את הפיצ׳רים מ${SITE[site]}.</strong><br>${esc(e.message)}</div>`);
    wireSite();
    return;
  }
  const take = (d) => {
    D = d;
    chosen = {};
    for (const fid of Object.keys(D.catalog)) chosen[fid] = fid in D.screen ? D.screen[fid] : D.code[fid] !== false;
    saved = { ...chosen };
  };
  take(D);
  const dirty = () => Object.keys(chosen).some((k) => chosen[k] !== saved[k]);

  function draw(msg = "") {
    setDirty(dirty());
    const res = resolve(D.catalog, chosen, D.env || {});
    const label = (k) => D.catalog[k]?.label || k;
    const groups = {};
    for (const [fid, f] of Object.entries(D.catalog)) (groups[f.group || "אחר"] ||= []).push([fid, f]);
    const on = Object.values(res).filter(Boolean).length;
    view.innerHTML = head(`
      <p class="tr-hint">משנה את <b>${SITE[site]}</b> של ${esc(c.name)} (<span dir="ltr">${esc(D.site)}</span>) · ${on} מתוך ${Object.keys(res).length} פיצ׳רים פתוחים${D.env && Object.keys(D.env).length ? " · 🔒 = נעול במשתנה FEATURES בנטליפיי של הלקוח" : ""}</p>
      <div class="form" style="margin-top:14px">
      ${Object.entries(groups).map(([g, list]) => `<h2>${esc(g)}</h2>${list.map(([fid, f]) => {
        const locked = D.env && fid in D.env;
        const blockers = [...(f.requires || []).filter((r) => !res[r]), ...(f.requiresAny && !f.requiresAny.some((r) => res[r]) ? f.requiresAny : [])];
        const notes = [];
        if (locked) notes.push(`<span class="pill new">🔒 נעול (${D.env[fid] ? "פתוח" : "סגור"})</span>`);
        else if (chosen[fid] && !res[fid]) notes.push(`<span class="pill new">סגור כי ${blockers.map(label).map(esc).join(" / ")} סגור</span>`);
        if (!locked && chosen[fid] !== saved[fid]) notes.push('<span class="pill">שונה – לא נשמר</span>');
        return `<label class="f bool" style="justify-content:space-between;border-top:1px solid var(--line);padding-top:10px">
          <span style="display:flex;gap:10px;align-items:center;flex:1"><input type="checkbox" data-f="${fid}" ${(locked ? D.env[fid] : chosen[fid]) ? "checked" : ""} ${locked ? "disabled" : ""}>
          <span><b>${esc(f.label)}</b> <span class="hint" dir="ltr">${fid}</span>${f.requires?.length ? `<br><span class="hint">דורש: ${f.requires.map(label).map(esc).join(", ")}</span>` : ""} ${notes.join(" ")}</span></span>
          <span class="${res[fid] ? "pill confirmed" : "pill off"}">${res[fid] ? "✓ באתר" : "לא באתר"}</span></label>`;
      }).join("")}`).join("")}
      <div class="sticky-save">
        <button class="btn" type="button" data-act="save" ${dirty() ? "" : "disabled"}>שמירה ב${SITE[site]}</button>
        <button class="btn ghost" type="button" data-act="undo" ${dirty() ? "" : "disabled"}>ביטול השינויים</button>
        <button class="btn ghost" type="button" data-act="reset">ברירת המחדל מהקוד</button>
        <span class="hint" role="status">${esc(msg)}</span>
      </div></div>`);
    wireSite();
  }
  function wireSite() {
    view.querySelectorAll("[data-site]").forEach((b) => (b.onclick = () => {
      if (b.dataset.site === site) return;
      if (D && chosen && dirty() && !confirm("יש שינויים שלא נשמרו. לעבור בלי לשמור?")) return;
      sessionStorage.setItem("cl-site", b.dataset.site);
      setDirty(false);
      renderClientFeatures(view, id, { api, toast }, setDirty);
    }));
  }
  view.onchange = (e) => {
    const fid = e.target.dataset?.f;
    if (!fid) return;
    chosen[fid] = e.target.checked;
    draw();
  };
  view.onclick = async (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (!act) return;
    if (act === "undo") { chosen = { ...saved }; return draw(); }
    if (act === "reset") { for (const k of Object.keys(chosen)) chosen[k] = D.code[k] !== false; return draw('ברירת המחדל מהקוד של הלקוח – לחצו "שמירה" כדי להחיל'); }
    if (act === "save") {
      if (site === "live" && !confirm(`לשנות את הפיצ׳רים באתר האמיתי של ${c.name}? השינוי יופיע ללקוחות שלו תוך כחצי דקה.`)) return;
      e.target.disabled = true;
      try {
        take(await api(`console/clients/${id}/features?site=${site}`, { method: "PUT", body: JSON.stringify({ features: chosen }) }));
        draw("נשמר ✓ – האתר מתעדכן תוך כחצי דקה");
        toast("נשמר");
      } catch (x) { e.target.disabled = false; toast(x.message, true); }
    }
  };
  draw();
}
