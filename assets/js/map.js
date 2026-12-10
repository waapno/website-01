(function(){
  const C = window.SIP_CONFIG || {};
  document.addEventListener("DOMContentLoaded", () => {
    const frame = document.getElementById("mapFrame"), fb = document.getElementById("mapFallback"), open = document.getElementById("mapOpen");
    let url = C.DYNMAP_URL;
    if(!url){ fb.hidden = false; open.hidden = true; return; }
    // deep-link support: map.html?world=world&x=100&z=-200&zoom=5 → Dynmap URL params
    const q = new URLSearchParams(location.search), u = new URL(url);
    ["world","mapname","zoom","x","y","z"].forEach(k => { const v = q.get(k); if(v && /^[-\w.]{1,40}$/.test(v)) u.searchParams.set(k, v); });
    if(!u.searchParams.has("worldname") && C.DYNMAP_DEFAULT_WORLD && !q.get("world")) u.searchParams.set("worldname", C.DYNMAP_DEFAULT_WORLD);
    if(q.get("world")) { u.searchParams.set("worldname", q.get("world")); u.searchParams.delete("world"); }
    const iframe = document.createElement("iframe");
    iframe.src = u.toString(); iframe.title = "SIP'S NETWORK — Dynmap"; iframe.loading = "lazy";
    iframe.setAttribute("allow", "fullscreen"); iframe.referrerPolicy = "no-referrer-when-downgrade";
    frame.appendChild(iframe);
    open.href = u.toString(); open.hidden = false; fb.hidden = true;
  });
})();
