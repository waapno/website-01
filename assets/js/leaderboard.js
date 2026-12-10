(function(){
  const D = window.SIP_DATA, F = window.SIP_FMT, t = (k,v) => SIP_I18N.t(k,v);
  const BOARDS = {
    balance:  { col:"lb.col.balance",  fmt: v => F.money(v) },
    kills:    { col:"lb.col.kills",    fmt: v => F.num(v) },
    kingdoms: { col:"lb.col.might",    fmt: v => F.num(v) },
    skills:   { col:"lb.col.skills",   fmt: v => F.num(v) },
    playtime: { col:"lb.col.playtime", fmt: v => F.duration(v) }
  };
  const state = { board:"balance", period:"alltime", filter:"", data:null };
  const $ = s => document.querySelector(s);

  function readHash(){
    const h = new URLSearchParams(location.hash.slice(1));
    if(BOARDS[h.get("board")]) state.board = h.get("board");
    if(["alltime","monthly","weekly","daily"].includes(h.get("period"))) state.period = h.get("period");
  }
  function writeHash(){
    const h = new URLSearchParams({ board: state.board }); if(state.period !== "alltime" && state.board !== "kingdoms") h.set("period", state.period);
    history.replaceState(null, "", location.pathname + location.search + "#" + h);
  }
  const playerHref = n => F.langLink("player.html?name=" + encodeURIComponent(n));
  const kingdomHref = n => F.langLink("kingdom.html?name=" + encodeURIComponent(n));
  const kLink = (name, color) => name ? `<a class="kingdom-link" href="${kingdomHref(name)}"><span class="swatch" style="background:${F.safeColor(color)}"></span>${F.esc(name)}</a>` : `<span class="muted">—</span>`;
  const pCell = e => `<div class="player-cell"><img class="avatar" src="${F.avatar(e.name, e.uuid, 32)}" alt="" width="32" height="32" loading="lazy"><a href="${playerHref(e.name)}">${F.esc(e.name)}</a>${e.prefix ? `<span class="rank-tag">${F.esc(F.stripColors(e.prefix))}</span>` : ""}</div>`;

  function render(){
    const d = state.data, cfg = BOARDS[state.board];
    document.querySelectorAll(".tab").forEach(b => b.setAttribute("aria-selected", String(b.dataset.board === state.board)));
    $("#period").disabled = state.board === "kingdoms";
    $("#period").value = state.period;
    $("#modeBadge").hidden = !D.mode;
    $("#modeBadge").className = "badge" + (D.mode === "live" ? " live" : "");
    $("#modeBadge").textContent = D.mode === "live" ? t("lb.live") : "Demo";
    $("#demoNotice").hidden = D.mode !== "demo";
    if(!d){ return; }
    $("#updated").textContent = d.updated ? `${t("lb.updated")}: ${F.datetime(d.updated)}` : "";
    let rows = d.entries || [];
    if(state.filter) rows = rows.filter(e => (e.name||"").toLowerCase().includes(state.filter) || (e.kingdom||"").toLowerCase().includes(state.filter));

    // podium
    const top = (d.entries||[]).slice(0,3);
    $("#podium").innerHTML = top.map((e,i) => `
      <div class="panel p${i+1}">
        <span class="place">${i+1}</span>
        ${state.board === "kingdoms"
          ? `<span class="swatch" style="width:40px;height:40px;background:${F.safeColor(e.color)}"></span>`
          : `<img class="avatar" src="${F.avatar(e.name,e.uuid,64)}" alt="" width="48" height="48" style="width:48px;height:48px">`}
        <div class="who">
          <a href="${state.board === "kingdoms" ? kingdomHref(e.name) : playerHref(e.name)}">${F.esc(e.name)}</a>
          <span class="val">${cfg.fmt(state.board === "kingdoms" ? e.might : e.value)}</span>
        </div>
      </div>`).join("");

    const head = state.board === "kingdoms"
      ? `<tr><th class="pos">${t("lb.col.pos")}</th><th>${t("lb.col.kingdom")}</th><th>${t("lb.col.leader")}</th><th class="num">${t("lb.col.members")}</th><th class="num">${t("lb.col.kills")}</th><th class="num">${t("lb.col.lands")}</th><th class="num">${t("lb.col.might")}</th></tr>`
      : `<tr><th class="pos">${t("lb.col.pos")}</th><th>${t("lb.col.player")}</th>${state.board === "skills" ? `<th>${t("lb.col.class")}</th>` : ""}<th>${t("lb.col.kingdom")}</th><th class="num">${t(cfg.col)}</th></tr>`;
    $("#lbHead").innerHTML = head;
    const cols = state.board === "kingdoms" ? 7 : (state.board === "skills" ? 5 : 4);
    if(!rows.length){ $("#lbBody").innerHTML = `<tr><td colspan="${cols}" class="empty">${t("lb.none")}</td></tr>`; return; }
    $("#lbBody").innerHTML = rows.map(e => state.board === "kingdoms"
      ? `<tr><td class="pos${e.pos<=3?" top":""}">${e.pos}</td><td>${kLink(e.name,e.color)}</td><td>${e.leader ? `<a href="${playerHref(e.leader)}">${F.esc(e.leader)}</a>` : "—"}</td><td class="num">${F.num(e.members)}</td><td class="num">${F.num(e.kills)}</td><td class="num">${F.num(e.lands)}</td><td class="num">${F.num(e.might)}</td></tr>`
      : `<tr><td class="pos${e.pos<=3?" top":""}">${e.pos}</td><td>${pCell(e)}</td>${state.board === "skills" ? `<td class="muted">${F.esc(e.extra||"—")}</td>` : ""}<td>${kLink(e.kingdom,e.kingdom_color)}</td><td class="num">${cfg.fmt(e.value)}</td></tr>`
    ).join("");
  }

  async function load(){
    writeHash();
    $("#lbBody").innerHTML = `<tr><td colspan="7" class="loading">${t("lb.loading")}</td></tr>`;
    $("#podium").innerHTML = "";
    try{ state.data = await D.board(state.board, state.period); }
    catch(e){ console.error(e); state.data = null; $("#lbBody").innerHTML = `<tr><td colspan="7" class="error-box">${t("lb.error")}</td></tr>`; return render(); }
    render();
  }

  document.addEventListener("DOMContentLoaded", () => {
    readHash();
    document.querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => { state.board = b.dataset.board; load(); }));
    $("#tabs").addEventListener("keydown", e => {
      if(!["ArrowLeft","ArrowRight"].includes(e.key)) return;
      const tabs = [...document.querySelectorAll(".tab")]; const i = tabs.findIndex(x => x.dataset.board === state.board);
      const n = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); n.click();
    });
    $("#period").addEventListener("change", e => { state.period = e.target.value; load(); });
    $("#filter").addEventListener("input", e => { state.filter = e.target.value.trim().toLowerCase(); render(); });
    $("#searchForm").addEventListener("submit", e => { e.preventDefault(); const n = $("#search").value.trim(); if(/^[A-Za-z0-9_]{2,16}$/.test(n)) location.href = playerHref(n); else $("#search").focus(); });
    window.addEventListener("hashchange", () => { readHash(); load(); });
    document.addEventListener("sip:lang", render);
    load();
  });
})();
