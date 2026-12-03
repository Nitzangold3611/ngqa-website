// NGQA site interactions: mobile menu, filters, testimonials "read more", forms.
(() => {
  const btn = document.querySelector(".menu-btn");
  const nav = document.getElementById("nav");
  if (btn && nav) {
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
    });
  }

  document.querySelectorAll(".filters").forEach((bar) => {
    const list = bar.parentElement.querySelector("[data-filter-list]");
    bar.addEventListener("click", (e) => {
      const b = e.target.closest("[data-filter]");
      if (!b) return;
      bar.querySelectorAll("[data-filter]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      const f = b.dataset.filter;
      list.querySelectorAll(":scope > div").forEach((item) => {
        const show = !f || (f === "cert" ? item.dataset.cert === "1" : item.dataset.level === f);
        item.hidden = !show;
      });
    });
  });

  document.querySelectorAll(".quote.long").forEach((q) => {
    const more = document.createElement("button");
    more.type = "button";
    more.className = "more";
    more.textContent = "להמשך קריאה";
    more.setAttribute("aria-expanded", "false");
    more.addEventListener("click", () => {
      const open = q.classList.toggle("open");
      more.textContent = open ? "הצג פחות" : "להמשך קריאה";
      more.setAttribute("aria-expanded", String(open));
    });
    q.querySelector("blockquote").after(more);
  });

  // Share buttons (batch / course): native share sheet on phones, otherwise a small menu.
  let menu = null;
  const closeMenu = () => { if (menu) { menu.remove(); menu = null; } };
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest(".share-btn");
    if (!btn) { if (menu && !e.target.closest(".share-menu")) closeMenu(); return; }
    const url = location.origin + btn.dataset.sharePath;
    const text = btn.dataset.shareText || document.title;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { await navigator.share({ title: text, text, url }); } catch {}
      return;
    }
    if (menu && menu.dataset.for === url) return closeMenu();
    closeMenu();
    const u = encodeURIComponent(url), t = encodeURIComponent(text);
    menu = document.createElement("div");
    menu.className = "share-menu";
    menu.dataset.for = url;
    menu.setAttribute("role", "menu");
    menu.innerHTML = [
      ["וואטסאפ", `https://wa.me/?text=${t}%20${u}`],
      ["פייסבוק", `https://www.facebook.com/sharer/sharer.php?u=${u}`],
      ["לינקדאין", `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
      ["X", `https://x.com/intent/post?text=${t}&url=${u}`],
      ["טלגרם", `https://t.me/share/url?url=${u}&text=${t}`],
    ].map(([l, h]) => `<a role="menuitem" href="${h}" target="_blank" rel="noopener">${l}</a>`).join("") + `<button type="button" role="menuitem" data-copy>העתקת קישור</button>`;
    btn.after(menu);
    menu.querySelector("[data-copy]").addEventListener("click", async (ev) => {
      try { await navigator.clipboard.writeText(url); ev.target.textContent = "הקישור הועתק ✓"; } catch { ev.target.textContent = url; }
    });
    menu.querySelector("a").focus();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  const MESSAGES = {
    registration: "בקשת ההרשמה התקבלה. נחזור אליכם בהקדם לאישור ולפרטי התשלום.",
    newsletter: "נרשמתם. מאמרים חדשים יגיעו אליכם למייל.",
    default: "הפנייה התקבלה. נחזור אליכם תוך יום עסקים.",
  };

  document.querySelectorAll("form[data-form]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = form.querySelector(".form-msg");
      const submit = form.querySelector("[type=submit]");
      msg.className = "form-msg";
      msg.textContent = "";
      let firstBad = null;
      form.querySelectorAll("[required]").forEach((el) => {
        const bad = el.type === "checkbox" ? !el.checked : !el.value.trim() || (el.type === "email" && !/^\S+@\S+\.\S+$/.test(el.value.trim()));
        el.setAttribute("aria-invalid", String(bad));
        if (bad && !firstBad) firstBad = el;
      });
      if (firstBad) {
        msg.classList.add("err");
        msg.textContent = firstBad.type === "checkbox" ? "יש לאשר את מדיניות הפרטיות." : firstBad.type === "email" ? "כתובת הדוא״ל לא תקינה." : "נא למלא את שדות החובה.";
        firstBad.focus();
        return;
      }
      const fd = new FormData(form);
      const fields = {};
      for (const [k, v] of fd.entries()) if (typeof v === "string") fields[k] = v;
      const sel = form.querySelector("select[name=batch_id]");
      if (sel && sel.value) fields.batch = sel.options[sel.selectedIndex].text;
      submit.disabled = true;
      const orig = submit.textContent;
      submit.textContent = "שולח...";
      try {
        const res = await fetch("/api/lead", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ type: form.dataset.form, website: fields.website || "", page: location.pathname, fields }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || (res.status === 429 ? "נשלחו יותר מדי פניות. נסו שוב בעוד דקה." : "השליחה נכשלה."));
        msg.classList.add("ok");
        msg.textContent = MESSAGES[form.dataset.form] || MESSAGES.default;
        form.classList.add("sent");
        form.reset();
      } catch (err) {
        msg.classList.add("err");
        msg.textContent = err.message + " אפשר גם לכתוב לנו בוואטסאפ.";
      } finally {
        submit.disabled = false;
        submit.textContent = orig;
      }
    });
  });
})();
