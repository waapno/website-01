/* ============================================================
   SITE CONFIG — the only file you need to edit to go live.
   See docs/setup.html for the full guide.
============================================================ */
window.SIP_CONFIG = {
  SERVER_IP: "SIPHCF.EU",
  DISCORD_INVITE_CODE: "AfmBcNGEhW",

  /* Leaderboard / stats API (bundled PHP in /api). Set to "" to force demo data. */
  API_BASE: "api/index.php",

  /* When the API is unreachable, show bundled demo data instead of an error. Set false in production. */
  DEMO_FALLBACK: true,

  /* Public Dynmap URL (KingdomsX + Dynmap-WorldGuard layers). Leave "" until your map is online. */
  DYNMAP_URL: "",
  DYNMAP_DEFAULT_WORLD: "world",

  /* Player head renderer. {name} and {uuid} are replaced. */
  AVATAR_URL: "https://mc-heads.net/avatar/{name}/64",
  BODY_URL: "https://mc-heads.net/body/{name}/180",

  CURRENCY_SYMBOL: "$",
  PAGE_SIZE: 50
};
