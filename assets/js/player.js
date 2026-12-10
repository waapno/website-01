(function(){
  const D = window.SIP_DATA, F = window.SIP_FMT, t = (k,v) => SIP_I18N.t(k,v);
  const $ = s => document.querySelector(s);
  const name = (new URLSearchParams(location.search).get("name") || "").trim();
  let p = null;

  const stat = (k, v, s) => `<div class="stat"><div class="k">${t(k)}</div><div class="v">${v}</div>${s ? `<div class="s">${s}</div>` : ""}</div>`;
  const pos = n => n ? t("pl.pos", { n: F.num(n) }) : "";

  function render(){
    const root = $("#profile");
    if(!p){
      document.title = `${t("pl.notfound")} | SIPHCF.EU`;
      root.innerHTML = `<div class="panel panel-pad"><h1 style="font-size:40px">${t("pl.notfound")}</h1><p class="muted" style="margin-top:10px">${t("pl.notfound.lede")}</p><a class="btn btn-ghost" style="margin-top:22px" href="${F.langLink("leaderboard.html")}">${t("pl.back")}</a></div>`;
      return;
    }
    document.title = `${p.name} — ${t("pl.eyebrow")} | SIPHCF.EU`;
    const kd = p.deaths ? (p.kills / p.deaths).toFixed(2) : F.num(p.kills);
    const k = p.kingdom;
    root.innerHTML = `
      <div class="profile-head">
        <img class="avatar lg" src="${F.avatar(p.name, p.uuid, 128)}" alt="${F.esc(p.name)}" width="96" height="96">
        <div>
          <p class="eyebrow">${t("pl.eyebrow")}</p>
          <h1>${F.esc(p.name)}</h1>
          <div class="profile-meta">
            ${p.rank ? `<span class="rank-tag">${F.esc(F.stripColors(p.rank))}</span>` : ""}
            ${k ? `<a class="badge" href="${F.langLink("kingdom.html?name="+encodeURIComponent(k.name))}"><span class="swatch" style="background:${F.safeColor(k.color)}"></span>${F.esc(k.name)}</a>` : `<span class="badge">${t("pl.nokingdom")}</span>`}
            <button class="badge" type="button" id="copyLink">${t("pl.copy")}</button>
          </div>
        </div>
      </div>

      <h2 class="block-title">${t("pl.general")}</h2>
      <div class="stat-grid">
        ${stat("pl.overall", p.overall_pos ? "#" + F.num(p.overall_pos) : "—", p.total_players ? `/ ${F.num(p.total_players)}` : "")}
        ${stat("pl.rank", F.esc(F.stripColors(p.rank) || "—"))}
        ${stat("pl.playtime", F.duration(p.playtime), pos(p.positions && p.positions.playtime))}
        ${stat("pl.balance", F.money(p.balance), pos(p.positions && p.positions.balance))}
        ${stat("pl.firstjoin", F.date(p.first_join))}
        ${stat("pl.lastseen", F.date(p.last_seen))}
      </div>

      <h2 class="block-title">${t("pl.factions")}</h2>
      <div class="stat-grid">
        ${stat("pl.kills", F.num(p.kills), pos(p.positions && p.positions.kills))}
        ${stat("pl.deaths", F.num(p.deaths))}
        ${stat("pl.kdr", kd)}
        ${stat("pl.skills", F.num(p.skills && p.skills.level), pos(p.positions && p.positions.skills))}
        ${stat("pl.class", F.esc((p.skills && p.skills["class"]) || "—"))}
        ${stat("pl.kingdom", k ? `<a href="${F.langLink("kingdom.html?name="+encodeURIComponent(k.name))}">${F.esc(k.name)}</a>` : "—", k && k.role ? F.esc(k.role) : "")}
      </div>
      <div id="mates"></div>
      <a class="btn btn-ghost" style="margin-top:40px" href="${F.langLink("leaderboard.html")}">${t("pl.back")}</a>`;
    $("#copyLink").addEventListener("click", async () => {
      const share = D.mode === "live" ? new URL("api/share.php?player=" + encodeURIComponent(p.name), location.href).toString() : location.href;
      try{ await navigator.clipboard.writeText(share); SIP.toast(t("pl.copied")); }catch(e){ SIP.toast(share); }
    });
    if(k) loadMates(k.name);
  }
  async function loadMates(kn){
    try{
      const kd = await D.kingdom(kn); if(!kd || !kd.members) return;
      const others = kd.members.filter(m => m.name !== p.name);
      if(!others.length) return;
      $("#mates").innerHTML = `<h2 class="block-title">${t("pl.members")}</h2><div class="table-wrap"><table class="lb"><thead><tr><th>${t("lb.col.player")}</th><th>${t("lb.col.role")}</th><th class="num">${t("lb.col.kills")}</th><th class="num">${t("lb.col.skills")}</th></tr></thead><tbody>${
        others.map(m => `<tr><td><div class="player-cell"><img class="avatar" src="${F.avatar(m.name,m.uuid,32)}" alt="" width="32" height="32" loading="lazy"><a href="${F.langLink("player.html?name="+encodeURIComponent(m.name))}">${F.esc(m.name)}</a></div></td><td class="muted">${F.esc(m.role||"—")}</td><td class="num">${F.num(m.kills)}</td><td class="num">${F.num(m.skills)}</td></tr>`).join("")
      }</tbody></table></div>`;
    }catch(e){}
  }
  async function load(){
    if(!/^[A-Za-z0-9_]{2,16}$/.test(name)){ p = null; return render(); }
    $("#profile").innerHTML = `<div class="loading">${t("lb.loading")}</div>`;
    try{ p = await D.player(name); }catch(e){ console.error(e); $("#profile").innerHTML = `<div class="error-box">${t("lb.error")}</div>`; return; }
    $("#demoNotice").hidden = D.mode !== "demo";
    render();
  }
  document.addEventListener("DOMContentLoaded", () => { load(); document.addEventListener("sip:lang", render); });
})();
