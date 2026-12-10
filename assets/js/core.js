/* ============================================================
   CORE — nav, toast, copy IP, Discord count, year. Safe on every page.
============================================================ */
(function(){
  const C = window.SIP_CONFIG || {};
  const t = (k,v) => window.SIP_I18N ? window.SIP_I18N.t(k,v) : k;
  const $ = (s, r=document) => r.querySelector(s);

  document.addEventListener("DOMContentLoaded", () => {
    const y = $("#year"); if(y) y.textContent = new Date().getFullYear();

    const toggle = $("#navToggle"), menu = $("#mobileMenu");
    if(toggle && menu){
      const setMenu = open => {
        menu.classList.toggle("open", open);
        toggle.setAttribute("aria-expanded", String(open));
        document.body.classList.toggle("menu-open", open);
      };
      toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
      menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));
      document.addEventListener("keydown", e => { if(e.key === "Escape" && menu.classList.contains("open")){ setMenu(false); toggle.focus(); } });
      matchMedia("(min-width: 861px)").addEventListener("change", e => { if(e.matches) setMenu(false); });
    }

    document.querySelectorAll("[data-copy-ip]").forEach(el => el.addEventListener("click", async e => {
      e.preventDefault();
      const ip = C.SERVER_IP || "SIPHCF.EU";
      try{ await navigator.clipboard.writeText(ip); SIP.toast(t("common.copied",{ip})); }
      catch(err){ SIP.toast(t("common.copyfail",{ip})); }
    }));

    loadDiscord();
  });

  let toastTimer;
  function toast(msg){
    let el = $("#toast");
    if(!el){ el = document.createElement("div"); el.id = "toast"; el.className = "toast"; el.setAttribute("role","status"); el.setAttribute("aria-live","polite"); document.body.appendChild(el); }
    el.textContent = msg; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  async function loadDiscord(){
    const out = document.querySelectorAll("[data-discord-count]");
    if(!out.length || !C.DISCORD_INVITE_CODE) return;
    try{
      const ctrl = new AbortController(); setTimeout(() => ctrl.abort(), 6000);
      const r = await fetch(`https://discord.com/api/v9/invites/${C.DISCORD_INVITE_CODE}?with_counts=true`, { signal: ctrl.signal });
      if(!r.ok) throw 0;
      const d = await r.json();
      if(typeof d.approximate_presence_count !== "number") throw 0;
      const n = d.approximate_presence_count.toLocaleString(window.SIP_I18N ? SIP_I18N.locale() : "en-US");
      out.forEach(o => o.textContent = `${n} ${t("common.online")}`);
    }catch(e){ out.forEach(o => o.textContent = t("common.joinus")); }
  }

  window.SIP = Object.assign(window.SIP || {}, { toast, $ });
})();
