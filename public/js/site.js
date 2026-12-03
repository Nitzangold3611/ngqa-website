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
