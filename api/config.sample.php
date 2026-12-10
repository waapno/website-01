<?php
/* ============================================================
   Copy this file to config.php and fill in your database login.
   config.php is blocked from the web by .htaccess — never commit it.
   Full guide: /docs/setup.html
============================================================ */
return [
  // ajLeaderboards database (storage: mysql in plugins/ajLeaderboards/config.yml)
  'db' => [
    'dsn'  => 'mysql:host=127.0.0.1;port=3306;dbname=ajleaderboards;charset=utf8mb4',
    'user' => 'web_readonly',          // give this user SELECT only
    'pass' => 'change-me',
  ],
  'table_prefix' => 'ajlb_',           // "table-prefix" in ajLeaderboards config.yml

  // Board name => ajLeaderboards board (the placeholder you added with /ajlb add, without %)
  'boards' => [
    'balance'  => 'vault_eco_balance',
    'kills'    => 'statistic_player_kills',
    'skills'   => 'skills_level',               // SkillsPro
    'playtime' => 'statistic_time_played',      // ticks — see playtime_divisor
    'deaths'   => 'statistic_deaths',           // used on profiles only
  ],
  'playtime_divisor' => 20,                     // ticks -> seconds. Use 1 if your placeholder is already seconds.

  // ajLeaderboards "extras" (config.yml -> extras:) — stored per player, used for profiles & kingdoms
  'extras' => [
    'rank'          => 'luckperms_primary_group_name',
    'prefix'        => 'luckperms_prefix',
    'kingdom'       => 'kingdoms_kingdom_name',
    'kingdom_role'  => 'kingdoms_rank',
    'kingdom_color' => 'kingdoms_kingdom_color',
    'kingdom_king'  => 'kingdoms_kingdom_king',
    'kingdom_might' => 'kingdoms_kingdom_might',
    'kingdom_lands' => 'kingdoms_kingdom_lands',
    'kingdom_lore'  => 'kingdoms_kingdom_lore',
    'skill_class'   => 'skills_skill',
    'first_join'    => 'player_first_join',       // epoch ms (PlaceholderAPI Player expansion)
    'last_seen'     => 'player_last_join',
  ],

  'cache_seconds' => 60,                        // file cache in /api/cache (must be writable)
  'cors_origin'   => '*',                       // or 'https://siphcf.eu'
  'site_url'      => 'https://siphcf.eu/',
];
