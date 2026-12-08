// NGQA site interactions: mobile menu, filters, testimonials "read more", share menu, forms.
(() => {
  const LANG = document.documentElement.lang || "he";
  const I = {
    he: { more: "להמשך קריאה", less: "הצג פחות", wa: "וואטסאפ", fb: "פייסבוק", li: "לינקדאין", tg: "טלגרם", copy: "העתקת קישור", copied: "הקישור הועתק ✓",
      reg: "בקשת ההרשמה התקבלה. נחזור אליכם בהקדם לאישור ולפרטי התשלום.", nl: "נרשמתם. מאמרים חדשים יגיעו אליכם למייל.", ok: "הפנייה התקבלה. נחזור אליכם תוך יום עסקים.", tm: "תודה רבה! ההמלצה התקבלה ותופיע באתר אחרי אישור.", photo: "אפשר לצרף רק תמונה מסוג JPG, PNG או WebP עד 4MB.",
      consent: "יש לאשר את מדיניות הפרטיות.", email: "כתובת הדוא״ל לא תקינה.", required: "נא למלא את שדות החובה.", sending: "שולח...", many: "נשלחו יותר מדי פניות. נסו שוב בעוד דקה.", fail: "השליחה נכשלה.", alt: " אפשר גם לכתוב לנו בוואטסאפ." },
    en: { more: "Read more", less: "Show less", wa: "WhatsApp", fb: "Facebook", li: "LinkedIn", tg: "Telegram", copy: "Copy link", copied: "Link copied ✓",
      reg: "Your registration request was received. We'll get back to you soon to confirm and arrange payment.", nl: "You're subscribed. New articles will arrive by email.", ok: "Your message was received. We'll get back to you within one business day.", tm: "Thank you! Your testimonial was received and will appear on the site once approved.", photo: "The photo must be a JPG, PNG or WebP file up to 4MB.",
      consent: "Please agree to the privacy policy.", email: "The email address isn't valid.", required: "Please fill in the required fields.", sending: "Sending...", many: "Too many messages were sent. Please try again in a minute.", fail: "Sending failed.", alt: " You can also message us on WhatsApp." },
    ru: { more: "Читать дальше", less: "Свернуть", wa: "WhatsApp", fb: "Facebook", li: "LinkedIn", tg: "Telegram", copy: "Скопировать ссылку", copied: "Ссылка скопирована ✓",
      reg: "Заявка на запись получена. Мы скоро свяжемся с вами для подтверждения и оплаты.", nl: "Вы подписались. Новые статьи будут приходить на почту.", ok: "Сообщение получено. Мы ответим в течение рабочего дня.", tm: "Спасибо! Отзыв получен и появится на сайте после проверки.", photo: "Фото должно быть в формате JPG, PNG или WebP и не больше 4 МБ.",
      consent: "Необходимо принять политику конфиденциальности.", email: "Неверный адрес эл. почты.", required: "Заполните обязательные поля.", sending: "Отправка...", many: "Слишком много запросов. Попробуйте через минуту.", fail: "Не удалось отправить.", alt: " Можно также написать нам в WhatsApp." },
  }[LANG] || {};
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
    more.textContent = I.more;
    more.setAttribute("aria-expanded", "false");
    more.addEventListener("click", () => {
      const open = q.classList.toggle("open");
      more.textContent = open ? I.less : I.more;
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
      [I.wa, `https://wa.me/?text=${t}%20${u}`],
      [I.fb, `https://www.facebook.com/sharer/sharer.php?u=${u}`],
      [I.li, `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
      ["X", `https://x.com/intent/post?text=${t}&url=${u}`],
      [I.tg, `https://t.me/share/url?url=${u}&text=${t}`],
    ].map(([l, h]) => `<a role="menuitem" href="${h}" target="_blank" rel="noopener">${l}</a>`).join("") + `<button type="button" role="menuitem" data-copy>${I.copy}</button>`;
    btn.after(menu);
    menu.querySelector("[data-copy]").addEventListener("click", async (ev) => {
      try { await navigator.clipboard.writeText(url); ev.target.textContent = I.copied; } catch { ev.target.textContent = url; }
    });
    menu.querySelector("a").focus();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  const MESSAGES = { registration: I.reg, newsletter: I.nl, testimonial: I.tm, default: I.ok };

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
        msg.textContent = firstBad.type === "checkbox" ? I.consent : firstBad.type === "email" ? I.email : I.required;
        firstBad.focus();
        return;
      }
      const fd = new FormData(form);
      const file = form.querySelector("input[type=file]")?.files?.[0];
      if (file && (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 4 * 1024 * 1024)) {
        msg.classList.add("err");
        msg.textContent = I.photo;
        return;
      }
      const fields = {};
      for (const [k, v] of fd.entries()) if (typeof v === "string") fields[k] = v;
      const sel = form.querySelector("select[name=batch_id]");
      if (sel && sel.value) fields.batch = sel.options[sel.selectedIndex].text;
      submit.disabled = true;
      const orig = submit.textContent;
      submit.textContent = I.sending;
      try {
        // Forms with their own endpoint (testimonial with a photo) are sent as-is; the rest go to the leads API as JSON.
        const res = form.dataset.endpoint
          ? await fetch(form.dataset.endpoint, { method: "POST", body: fd })
          : await fetch("/api/lead", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ type: form.dataset.form, website: fields.website || "", page: location.pathname, lang: LANG, fields }),
            });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || (res.status === 429 ? I.many : I.fail));
        msg.classList.add("ok");
        msg.textContent = MESSAGES[form.dataset.form] || MESSAGES.default;
        form.classList.add("sent");
        form.reset();
      } catch (err) {
        msg.classList.add("err");
        msg.textContent = err.message + I.alt;
      } finally {
        submit.disabled = false;
        submit.textContent = orig;
      }
    });
  });
})();
