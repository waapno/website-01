/* ============================================================
   i18n — English is the default, Czech via the CZ/EN switch.
   Language is kept in ?lang=cs and localStorage.
============================================================ */
(function(){
  const DICT = {
    en: {
      "nav.home":"Home","nav.leaderboard":"Leaderboard","nav.map":"Map","nav.rules":"Rules","nav.guide":"Setup guide","nav.join":"Join Discord","nav.skip":"Skip to content",
      "lb.eyebrow":"Hall of Fame","lb.title":"Leaderboards","lb.lede":"Live rankings straight from the server. Richest players, deadliest fighters, strongest kingdoms and the highest SkillsPro levels.",
      "lb.tab.balance":"Top Balance","lb.tab.kills":"Top Kills","lb.tab.kingdoms":"Kingdoms","lb.tab.skills":"Skills","lb.tab.playtime":"Playtime",
      "lb.period":"Period","lb.alltime":"All time","lb.monthly":"This month","lb.weekly":"This week","lb.daily":"Today",
      "lb.search":"Find a player…","lb.go":"Search","lb.filter":"Filter this list…",
      "lb.col.pos":"#","lb.col.player":"Player","lb.col.kingdom":"Kingdom","lb.col.value":"Value","lb.col.balance":"Balance","lb.col.kills":"Kills","lb.col.skills":"Skill level","lb.col.playtime":"Playtime","lb.col.members":"Members","lb.col.might":"Might","lb.col.leader":"King","lb.col.class":"Class","lb.col.role":"Role","lb.col.lands":"Lands",
      "lb.updated":"Updated","lb.none":"Nobody here yet. Be the first.","lb.loading":"Loading rankings…","lb.error":"Couldn't load rankings. Try again in a minute.",
      "lb.demo":"<strong>Demo data.</strong> The server API isn't connected yet — these numbers are examples. <a href=\"docs/setup.html\">Connect your database →</a>",
      "lb.live":"Live",
      "pl.eyebrow":"Player profile","pl.notfound":"Player not found","pl.notfound.lede":"That name hasn't joined the network yet — check the spelling.",
      "pl.rank":"Server rank","pl.overall":"Overall position","pl.playtime":"Playtime","pl.firstjoin":"First joined","pl.lastseen":"Last seen",
      "pl.balance":"Balance","pl.kills":"Kills","pl.deaths":"Deaths","pl.kdr":"K/D ratio","pl.skills":"Skill level","pl.class":"Skill class",
      "pl.factions":"Factions season","pl.kingdom":"Current kingdom","pl.kingdomrank":"Kingdom role","pl.nokingdom":"No kingdom","pl.pos":"#{n} on the server",
      "pl.general":"Network","pl.back":"← Back to leaderboards","pl.members":"Kingdom members","pl.copy":"Copy profile link","pl.copied":"Profile link copied",
      "kd.eyebrow":"Kingdom","kd.notfound":"Kingdom not found","kd.members":"Members","kd.totalkills":"Total kills","kd.might":"Might","kd.lands":"Claimed lands","kd.king":"King","kd.pos":"F-Top position","kd.onmap":"Show on map",
      "map.eyebrow":"World map","map.title":"Kingdoms map","map.lede":"Every claimed chunk, kingdom flag and WorldGuard region — live from the server.",
      "map.open":"Open full screen","map.offline":"The live map is coming online soon.","map.offline.sub":"Once Dynmap is running it appears right here.",
      "map.l.kingdoms":"Kingdom lands","map.l.kingdoms.p":"Each kingdom picks its own colour and flag in-game. Click a claim to see the kingdom, king and members.",
      "map.l.wg":"WorldGuard regions","map.l.wg.p":"Spawn, warzones, safezones and event arenas. Region flags such as pvp or build are shown in the popup.",
      "map.l.markers":"Kingdom markers","map.l.markers.p":"Nexus, homes and outposts that kingdoms set with /k marker appear as icons.",
      "map.l.players":"Players","map.l.players.p":"Online players are shown unless they're hidden, vanished or invisible.",
      "common.ip":"Server IP","common.copied":"Server IP copied — {ip}","common.copyfail":"IP is {ip}","common.online":"online","common.joinus":"Join us",
      "footer.desc":"A Minecraft network launching with Factions HCF, BoxPvP and Skyblock plus PotSG 1.8.9 events on 1.21+. No pay-to-win, ever.",
      "footer.network":"Network","footer.connect":"Connect","footer.legal":"Not affiliated with Mojang or Microsoft.","footer.os":"Open-source website",
      "unit.h":"h","unit.m":"m","unit.d":"d"
    },
    cs: {
      "nav.home":"Domů","nav.leaderboard":"Žebříček","nav.map":"Mapa","nav.rules":"Pravidla","nav.guide":"Návod k nasazení","nav.join":"Připojit se na Discord","nav.skip":"Přeskočit na obsah",
      "lb.eyebrow":"Síň slávy","lb.title":"Žebříčky","lb.lede":"Živé pořadí přímo ze serveru. Nejbohatší hráči, nejnebezpečnější bojovníci, nejsilnější království a nejvyšší úrovně SkillsPro.",
      "lb.tab.balance":"Nejbohatší","lb.tab.kills":"Nejvíce zabití","lb.tab.kingdoms":"Království","lb.tab.skills":"Dovednosti","lb.tab.playtime":"Odehraný čas",
      "lb.period":"Období","lb.alltime":"Celkově","lb.monthly":"Tento měsíc","lb.weekly":"Tento týden","lb.daily":"Dnes",
      "lb.search":"Najít hráče…","lb.go":"Hledat","lb.filter":"Filtrovat seznam…",
      "lb.col.pos":"#","lb.col.player":"Hráč","lb.col.kingdom":"Království","lb.col.value":"Hodnota","lb.col.balance":"Zůstatek","lb.col.kills":"Zabití","lb.col.skills":"Úroveň","lb.col.playtime":"Odehráno","lb.col.members":"Členové","lb.col.might":"Moc","lb.col.leader":"Král","lb.col.class":"Třída","lb.col.role":"Role","lb.col.lands":"Území",
      "lb.updated":"Aktualizováno","lb.none":"Zatím tu nikdo není. Buď první.","lb.loading":"Načítám žebříček…","lb.error":"Žebříček se nepodařilo načíst. Zkus to za chvíli.",
      "lb.demo":"<strong>Ukázková data.</strong> API serveru zatím není připojené — čísla jsou jen příklad. <a href=\"docs/setup.html\">Propojit databázi →</a>",
      "lb.live":"Živě",
      "pl.eyebrow":"Profil hráče","pl.notfound":"Hráč nenalezen","pl.notfound.lede":"Hráč s tímto jménem se na síť ještě nepřipojil — zkontroluj pravopis.",
      "pl.rank":"Hodnost na serveru","pl.overall":"Celkové pořadí","pl.playtime":"Odehraný čas","pl.firstjoin":"První připojení","pl.lastseen":"Naposledy online",
      "pl.balance":"Zůstatek","pl.kills":"Zabití","pl.deaths":"Úmrtí","pl.kdr":"Poměr K/D","pl.skills":"Úroveň dovedností","pl.class":"Třída dovedností",
      "pl.factions":"Sezóna Factions","pl.kingdom":"Aktuální království","pl.kingdomrank":"Role v království","pl.nokingdom":"Bez království","pl.pos":"{n}. místo na serveru",
      "pl.general":"Síť","pl.back":"← Zpět na žebříčky","pl.members":"Členové království","pl.copy":"Kopírovat odkaz na profil","pl.copied":"Odkaz na profil zkopírován",
      "kd.eyebrow":"Království","kd.notfound":"Království nenalezeno","kd.members":"Členové","kd.totalkills":"Zabití celkem","kd.might":"Moc","kd.lands":"Zabraná území","kd.king":"Král","kd.pos":"Pozice v F-Top","kd.onmap":"Zobrazit na mapě",
      "map.eyebrow":"Mapa světa","map.title":"Mapa království","map.lede":"Každý zabraný chunk, vlajka království i region WorldGuardu — živě ze serveru.",
      "map.open":"Otevřít na celou obrazovku","map.offline":"Živá mapa bude brzy spuštěna.","map.offline.sub":"Jakmile poběží Dynmap, zobrazí se právě tady.",
      "map.l.kingdoms":"Území království","map.l.kingdoms.p":"Každé království si ve hře volí vlastní barvu a vlajku. Kliknutím na území uvidíš království, krále i členy.",
      "map.l.wg":"Regiony WorldGuard","map.l.wg.p":"Spawn, warzóny, safezóny a eventové arény. Vlajky regionu (např. pvp nebo build) se ukážou v okně.",
      "map.l.markers":"Značky království","map.l.markers.p":"Nexus, domovy a základny, které království nastaví příkazem /k marker, se zobrazí jako ikony.",
      "map.l.players":"Hráči","map.l.players.p":"Online hráči jsou vidět, pokud nejsou skrytí, ve vanishi nebo neviditelní.",
      "common.ip":"IP serveru","common.copied":"IP zkopírována — {ip}","common.copyfail":"IP je {ip}","common.online":"online","common.joinus":"Připoj se",
      "footer.desc":"Minecraftová síť, která startuje s Factions HCF, BoxPvP a Skyblockem a s PotSG eventy na 1.8.9 i 1.21+. Žádné pay-to-win, nikdy.",
      "footer.network":"Síť","footer.connect":"Kontakt","footer.legal":"Nejsme spojeni se společnostmi Mojang ani Microsoft.","footer.os":"Open-source web",
      "unit.h":"h","unit.m":"min","unit.d":"d"
    }
  };
  const SUPPORTED = ["en","cs"];
  function detect(){
    const q = new URLSearchParams(location.search).get("lang");
    if(q && SUPPORTED.includes(q)) return q;
    try{ const s = localStorage.getItem("sip_lang"); if(s && SUPPORTED.includes(s)) return s; }catch(e){}
    return "en";
  }
  let lang = detect();
  const t = (key, vars) => {
    let s = (DICT[lang] && DICT[lang][key]) ?? DICT.en[key] ?? key;
    if(vars) for(const k in vars) s = s.replace(new RegExp("\\{"+k+"\\}","g"), vars[k]);
    return s;
  };
  function apply(root){
    root = root || document;
    document.documentElement.lang = lang;
    root.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll("[data-i18n-html]").forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    root.querySelectorAll("[data-i18n-placeholder]").forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    root.querySelectorAll("[data-i18n-aria]").forEach(el => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
    document.querySelectorAll("[data-lang-switch]").forEach(b => {
      const other = lang === "en" ? "cs" : "en";
      b.textContent = other === "cs" ? "CZ" : "EN";
      b.setAttribute("lang", other);
      b.title = other === "cs" ? "Přepnout do češtiny" : "Switch to English";
    });
  }
  function set(next){
    if(!SUPPORTED.includes(next)) return;
    lang = next;
    try{ localStorage.setItem("sip_lang", next); }catch(e){}
    const u = new URL(location.href);
    if(next === "en") u.searchParams.delete("lang"); else u.searchParams.set("lang", next);
    history.replaceState(null, "", u);
    apply();
    document.dispatchEvent(new CustomEvent("sip:lang", { detail: next }));
  }
  window.SIP_I18N = { t, apply, set, get lang(){ return lang; }, locale(){ return lang === "cs" ? "cs-CZ" : "en-US"; } };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-lang-switch]");
    if(b){ e.preventDefault(); set(lang === "en" ? "cs" : "en"); }
  });
  document.addEventListener("DOMContentLoaded", () => apply());
})();
