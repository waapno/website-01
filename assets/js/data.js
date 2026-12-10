/* ============================================================
   DATA LAYER — talks to /api (ajLeaderboards + KingdomsX + SkillsPro
   + LuckPerms data) and falls back to bundled demo data.
   Response shapes are documented in docs/setup.html#api.
============================================================ */
(function(){
  const C = window.SIP_CONFIG || {};
  const BOARDS = ["balance","kills","skills","playtime"];
  let demoCache = null, mode = null; // "live" | "demo"

  function siteRoot(){
    const s = document.querySelector('script[src$="assets/js/data.js"]');
    return s ? s.src.replace(/assets\/js\/data\.js.*$/, "") : "./";
  }
  async function getJSON(url, ms=8000){
    const ctrl = new AbortController(); const tm = setTimeout(() => ctrl.abort(), ms);
    try{
      const r = await fetch(url, { signal: ctrl.signal, headers: { "Accept":"application/json" } });
      if(!r.ok) throw new Error("HTTP " + r.status);
      const ct = r.headers.get("content-type") || "";
      if(!ct.includes("json")) throw new Error("Not JSON");
      return await r.json();
    } finally { clearTimeout(tm); }
  }
  async function api(params){
    if(!C.API_BASE) throw new Error("API disabled");
    const u = new URL(C.API_BASE, siteRoot());
    Object.entries(params).forEach(([k,v]) => v != null && v !== "" && u.searchParams.set(k, v));
    const d = await getJSON(u.toString());
    if(d && d.error) { const e = new Error(d.error); e.status = d.status || 500; throw e; }
    return d;
  }
  async function demo(){
    if(!demoCache) demoCache = await getJSON(siteRoot() + "data/demo/network.json");
    return demoCache;
  }

  /* ---------- demo computations (mirror the PHP API) ---------- */
  const PERIOD_FACTOR = { alltime:1, monthly:.32, weekly:.11, daily:.02 };
  function demoBoard(d, board, period){
    const f = PERIOD_FACTOR[period] ?? 1;
    const list = d.players.map(p => ({
      uuid:p.uuid, name:p.name, prefix:p.rank, kingdom:p.kingdom, kingdom_color: (d.kingdoms.find(k=>k.name===p.kingdom)||{}).color,
      value: board === "skills" ? p.skills.level : Math.round(p[board] * (board==="balance" ? 1 : f)),
      extra: board === "skills" ? p.skills.class : null
    })).filter(e => e.value > 0).sort((a,b) => b.value - a.value);
    list.forEach((e,i) => e.pos = i+1);
    return { board, period, updated: d.generated, entries: list };
  }
  function demoKingdoms(d){
    const rows = d.kingdoms.map(k => {
      const m = d.players.filter(p => p.kingdom === k.name);
      return { name:k.name, color:k.color, leader:k.king, members:m.length, kills:m.reduce((s,p)=>s+p.kills,0), might:k.might, lands:k.lands };
    }).sort((a,b) => b.might - a.might);
    rows.forEach((r,i) => r.pos = i+1);
    return { board:"kingdoms", updated:d.generated, entries: rows };
  }
  function posIn(d, board, name){ const b = demoBoard(d, board, "alltime"); const e = b.entries.find(x => x.name.toLowerCase() === name.toLowerCase()); return e ? e.pos : null; }
  function demoPlayer(d, name){
    const p = d.players.find(x => x.name.toLowerCase() === String(name).toLowerCase());
    if(!p) return null;
    const k = d.kingdoms.find(x => x.name === p.kingdom);
    const positions = Object.fromEntries(BOARDS.map(b => [b, posIn(d, b, p.name)]));
    const ranks = Object.values(positions).filter(Boolean);
    const overallScores = d.players.map(x => ({ n:x.name, s: BOARDS.reduce((s,b)=> s + (posIn(d,b,x.name)||d.players.length), 0) })).sort((a,b)=>a.s-b.s);
    return {
      uuid:p.uuid, name:p.name, rank:p.rank, first_join:p.first_join, last_seen:p.last_seen,
      playtime:p.playtime, balance:p.balance, kills:p.kills, deaths:p.deaths,
      skills:p.skills, kingdom: k ? { name:k.name, color:k.color, role:p.kingdom_role } : null,
      positions, overall_pos: overallScores.findIndex(x => x.n === p.name) + 1, total_players: d.players.length, _ranks: ranks.length
    };
  }
  function demoKingdom(d, name){
    const k = d.kingdoms.find(x => x.name.toLowerCase() === String(name).toLowerCase());
    if(!k) return null;
    const pos = demoKingdoms(d).entries.find(e => e.name === k.name).pos;
    const members = d.players.filter(p => p.kingdom === k.name).map(p => ({ uuid:p.uuid, name:p.name, role:p.kingdom_role, rank:p.rank, kills:p.kills, skills:p.skills.level })).sort((a,b) => roleWeight(b.role) - roleWeight(a.role) || b.kills - a.kills);
    return { name:k.name, color:k.color, king:k.king, lore:k.lore, might:k.might, lands:k.lands, pos, kills: members.reduce((s,m)=>s+m.kills,0), members };
  }
  function roleWeight(r){ return ({King:4,Admin:3,Mod:2,Member:1})[r] || 0; }

  async function run(liveFn, demoFn){
    if(mode !== "demo"){
      try{ const r = await liveFn(); mode = "live"; return r; }
      catch(e){
        if(e.status === 404) { mode = "live"; return null; }
        if(!C.DEMO_FALLBACK) throw e;
        console.info("[SIP] API unavailable, using demo data:", e.message);
      }
    }
    mode = "demo";
    return demoFn(await demo());
  }

  const Data = {
    get mode(){ return mode; },
    board: (board, period="alltime", limit=C.PAGE_SIZE||50) =>
      board === "kingdoms"
        ? run(() => api({ action:"kingdoms", limit }), d => demoKingdoms(d))
        : run(() => api({ action:"board", board, period, limit }), d => demoBoard(d, board, period)),
    player: name => run(() => api({ action:"player", name }), d => demoPlayer(d, name)),
    kingdom: name => run(() => api({ action:"kingdom", name }), d => demoKingdom(d, name)),
  };

  /* ---------- formatting helpers ---------- */
  const loc = () => window.SIP_I18N ? SIP_I18N.locale() : "en-US";
  const t = (k,v) => window.SIP_I18N ? SIP_I18N.t(k,v) : k;
  const Fmt = {
    num: n => Number(n||0).toLocaleString(loc()),
    money: n => (C.CURRENCY_SYMBOL||"$") + Number(n||0).toLocaleString(loc(), { maximumFractionDigits: 0 }),
    duration: sec => {
      sec = Number(sec||0);
      const d = Math.floor(sec/86400), h = Math.floor(sec%86400/3600), m = Math.floor(sec%3600/60);
      if(d) return `${d}${t("unit.d")} ${h}${t("unit.h")}`;
      if(h) return `${h}${t("unit.h")} ${m}${t("unit.m")}`;
      return `${m}${t("unit.m")}`;
    },
    date: iso => iso ? new Date(iso).toLocaleDateString(loc(), { year:"numeric", month:"short", day:"numeric" }) : "—",
    datetime: iso => iso ? new Date(iso).toLocaleString(loc(), { dateStyle:"medium", timeStyle:"short" }) : "—",
    avatar: (name, uuid, size) => (C.AVATAR_URL || "https://mc-heads.net/avatar/{name}/64").replace("{name}", encodeURIComponent(name||"MHF_Steve")).replace("{uuid}", uuid||"").replace(/\/64$/, size ? "/"+size : "/64"),
    esc: s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])),
    stripColors: s => String(s ?? "").replace(/(&|§)[0-9a-fk-orx]/gi, "").replace(/&#[0-9a-f]{6}/gi, "").replace(/<[^>]+>/g, "").trim(),
    safeColor: c => /^#[0-9a-f]{6}$/i.test(c||"") ? c : "#e8b23d",
    langLink: href => { const l = window.SIP_I18N && SIP_I18N.lang; if(!l || l === "en") return href; return href + (href.includes("?") ? "&" : "?") + "lang=" + l; }
  };

  window.SIP_DATA = Data; window.SIP_FMT = Fmt;
})();
