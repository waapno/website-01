(function(){
  const D = window.SIP_DATA, F = window.SIP_FMT, t = (k,v) => SIP_I18N.t(k,v);
  const $ = s => document.querySelector(s);
  const name = (new URLSearchParams(location.search).get("name") || "").trim();
  let k = null;
  const stat = (key, v) => `<div class="stat"><div class="k">${t(key)}</div><div class="v">${v}</div></div>`;
  function render(){
    const root = $("#kingdom");
    if(!k){ document.title = `${t("kd.notfound")} | SIPHCF.EU`; root.innerHTML = `<div class="panel panel-pad"><h1 style="font-size:40px">${t("kd.notfound")}</h1><a class="btn btn-ghost" style="margin-top:22px" href="${F.langLink("leaderboard.html#board=kingdoms")}">${t("pl.back")}</a></div>`; return; }
    document.title = `${k.name} — ${t("kd.eyebrow")} | SIPHCF.EU`;
    const c = F.safeColor(k.color);
    root.innerHTML = `
      <div class="profile-head">
        <span class="swatch" style="width:96px;height:96px;border-radius:6px;background:linear-gradient(135deg, ${c}, rgba(0,0,0,.5))"></span>
        <div>
          <p class="eyebrow">${t("kd.eyebrow")}</p>
          <h1>${F.esc(k.name)}</h1>
          ${k.lore ? `<p class="muted" style="margin-top:8px">${F.esc(F.stripColors(k.lore))}</p>` : ""}
          <div class="profile-meta">
            ${k.king ? `<a class="badge" href="${F.langLink("player.html?name="+encodeURIComponent(k.king))}">${t("kd.king")}: ${F.esc(k.king)}</a>` : ""}
            <a class="badge" href="${F.langLink("map.html")}">${t("kd.onmap")}</a>
          </div>
        </div>
      </div>
      <div class="stat-grid" style="margin-top:36px">
        ${stat("kd.pos", k.pos ? "#" + F.num(k.pos) : "—")}
        ${stat("kd.might", F.num(k.might))}
        ${stat("kd.totalkills", F.num(k.kills))}
        ${stat("kd.lands", F.num(k.lands))}
        ${stat("kd.members", F.num((k.members||[]).length))}
      </div>
      <h2 class="block-title">${t("kd.members")}</h2>
      <div class="table-wrap"><table class="lb"><thead><tr><th>${t("lb.col.player")}</th><th>${t("lb.col.role")}</th><th class="num">${t("lb.col.kills")}</th><th class="num">${t("lb.col.skills")}</th></tr></thead><tbody>${
        (k.members||[]).map(m => `<tr><td><div class="player-cell"><img class="avatar" src="${F.avatar(m.name,m.uuid,32)}" alt="" width="32" height="32" loading="lazy"><a href="${F.langLink("player.html?name="+encodeURIComponent(m.name))}">${F.esc(m.name)}</a>${m.rank ? `<span class="rank-tag">${F.esc(F.stripColors(m.rank))}</span>` : ""}</div></td><td class="muted">${F.esc(m.role||"—")}</td><td class="num">${F.num(m.kills)}</td><td class="num">${F.num(m.skills)}</td></tr>`).join("") || `<tr><td colspan="4" class="empty">${t("lb.none")}</td></tr>`
      }</tbody></table></div>
      <a class="btn btn-ghost" style="margin-top:40px" href="${F.langLink("leaderboard.html#board=kingdoms")}">${t("pl.back")}</a>`;
  }
  async function load(){
    if(!name || name.length > 32){ k = null; return render(); }
    $("#kingdom").innerHTML = `<div class="loading">${t("lb.loading")}</div>`;
    try{ k = await D.kingdom(name); }catch(e){ console.error(e); $("#kingdom").innerHTML = `<div class="error-box">${t("lb.error")}</div>`; return; }
    $("#demoNotice").hidden = D.mode !== "demo";
    render();
  }
  document.addEventListener("DOMContentLoaded", () => { load(); document.addEventListener("sip:lang", render); });
})();
