<?php
/* ============================================================
   SIP'S NETWORK public stats API (read-only).
   Reads ajLeaderboards tables — the same data your in-game
   ajLeaderboards holograms / signs / NPCs show.
   GET ?action=board&board=balance|kills|skills|playtime&period=alltime|daily|weekly|monthly&limit=50
   GET ?action=kingdoms&limit=50
   GET ?action=player&name=Steve
   GET ?action=kingdom&name=Ashborne
============================================================ */
declare(strict_types=1);
require __DIR__ . '/lib.php';

$cfg = sip_config();
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: ' . ($cfg['cors_origin'] ?? '*'));
header('Cache-Control: public, max-age=30');
header('X-Content-Type-Options: nosniff');
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') sip_fail('Method not allowed', 405);

$action = $_GET['action'] ?? '';
$limit = max(1, min(200, (int)($_GET['limit'] ?? 50)));
$PERIODS = ['alltime', 'hourly', 'daily', 'weekly', 'monthly', 'yearly'];

function board_rows(string $key, string $period, int $limit): array {
  $cfg = sip_config();
  if (!isset($cfg['boards'][$key])) sip_fail('Unknown board', 404);
  $col = $period === 'alltime' ? 'value' : "{$period}_delta";
  $sql = "SELECT id, namecache, prefixcache, `$col` AS v FROM " . sip_table($cfg['boards'][$key]) . " WHERE `$col` > 0 ORDER BY `$col` DESC LIMIT " . (int)$limit;
  try { return sip_db()->query($sql)->fetchAll(); }
  catch (Throwable $e) { error_log('[sip-api] board: ' . $e->getMessage()); sip_fail('Board not found in database', 500); }
}
function board_pos(string $key, string $uuid): array {
  $cfg = sip_config();
  if (!isset($cfg['boards'][$key])) return [null, null];
  $t = sip_table($cfg['boards'][$key]);
  try {
    $st = sip_db()->prepare("SELECT value FROM $t WHERE id = ?"); $st->execute([$uuid]);
    $v = $st->fetchColumn(); if ($v === false) return [null, null];
    $st = sip_db()->prepare("SELECT COUNT(*) + 1 FROM $t WHERE value > ?"); $st->execute([$v]);
    return [(float)$v, (int)$st->fetchColumn()];
  } catch (Throwable $e) { return [null, null]; }
}
function kingdom_index(): array {
  // Build kingdoms from the extras every player carries (KingdomsX placeholders).
  return sip_cache('kingdoms', function () {
    $cfg = sip_config(); $x = $cfg['extras'];
    $st = sip_db()->prepare("SELECT id, value FROM " . sip_extras_table() . " WHERE placeholder = ?");
    $st->execute([$x['kingdom']]);
    $byPlayer = [];
    foreach ($st as $r) { $k = trim(preg_replace('/(&|§)[0-9a-fk-orx]/i', '', $r['value'])); if ($k !== '' && strtolower($k) !== 'none' && !str_contains($k, '%')) $byPlayer[$r['id']] = $k; }
    $extras = sip_extras(array_keys($byPlayer));
    $kills = [];
    if ($byPlayer) {
      $in = implode(',', array_fill(0, count($byPlayer), '?'));
      $st = sip_db()->prepare("SELECT id, namecache, prefixcache, value FROM " . sip_table($cfg['boards']['kills']) . " WHERE id IN ($in)");
      $st->execute(array_keys($byPlayer));
      foreach ($st as $r) $kills[$r['id']] = $r;
    }
    $sk = [];
    if ($byPlayer && isset($cfg['boards']['skills'])) {
      $in = implode(',', array_fill(0, count($byPlayer), '?'));
      try { $st = sip_db()->prepare("SELECT id, value FROM " . sip_table($cfg['boards']['skills']) . " WHERE id IN ($in)"); $st->execute(array_keys($byPlayer)); foreach ($st as $r) $sk[$r['id']] = (int)$r['value']; } catch (Throwable $e) {}
    }
    $out = [];
    foreach ($byPlayer as $uuid => $k) {
      $e = $extras[$uuid] ?? [];
      $out[$k] ??= ['name' => $k, 'color' => null, 'leader' => null, 'lore' => null, 'might' => 0, 'lands' => 0, 'kills' => 0, 'members' => []];
      $o = &$out[$k];
      $o['color'] ??= sip_color($e['kingdom_color'] ?? null);
      $o['leader'] ??= $e['kingdom_king'] ?? null;
      $o['lore'] ??= $e['kingdom_lore'] ?? null;
      $o['might'] = max($o['might'], (float)($e['kingdom_might'] ?? 0));
      $o['lands'] = max($o['lands'], (int)($e['kingdom_lands'] ?? 0));
      $kv = (int)($kills[$uuid]['value'] ?? 0);
      $o['kills'] += $kv;
      $o['members'][] = ['uuid' => $uuid, 'name' => $kills[$uuid]['namecache'] ?? null, 'rank' => $e['rank'] ?? null, 'role' => $e['kingdom_role'] ?? null, 'kills' => $kv, 'skills' => $sk[$uuid] ?? 0];
      unset($o);
    }
    $list = array_values($out);
    usort($list, fn($a, $b) => [$b['might'], $b['kills']] <=> [$a['might'], $a['kills']]);
    foreach ($list as $i => &$k) { $k['pos'] = $i + 1; } unset($k);
    return $list;
  });
}

switch ($action) {
  case 'board': {
    $key = (string)($_GET['board'] ?? '');
    $period = in_array($_GET['period'] ?? 'alltime', $PERIODS, true) ? $_GET['period'] : 'alltime';
    echo json_encode(sip_cache("board:$key:$period:$limit", function () use ($key, $period, $limit, $cfg) {
      $rows = board_rows($key, $period, $limit);
      $ex = sip_extras(array_column($rows, 'id'));
      $kIdx = array_column(kingdom_index(), 'color', 'name');
      $div = $key === 'playtime' ? max(1, (int)($cfg['playtime_divisor'] ?? 20)) : 1;
      $entries = [];
      foreach ($rows as $i => $r) {
        $e = $ex[$r['id']] ?? [];
        $kn = $e['kingdom'] ?? null;
        $entries[] = [
          'pos' => $i + 1, 'uuid' => $r['id'], 'name' => $r['namecache'],
          'prefix' => $e['rank'] ?? ($r['prefixcache'] ?: null),
          'value' => (float)$r['v'] / $div,
          'kingdom' => $kn, 'kingdom_color' => $kn ? ($kIdx[$kn] ?? null) : null,
          'extra' => $key === 'skills' ? ($e['skill_class'] ?? null) : null,
        ];
      }
      return ['board' => $key, 'period' => $period, 'updated' => gmdate('c'), 'entries' => $entries];
    }));
    break;
  }
  case 'kingdoms': {
    $list = array_slice(kingdom_index(), 0, $limit);
    $entries = array_map(fn($k) => ['pos' => $k['pos'], 'name' => $k['name'], 'color' => $k['color'], 'leader' => $k['leader'], 'members' => count($k['members']), 'kills' => $k['kills'], 'might' => $k['might'], 'lands' => $k['lands']], $list);
    echo json_encode(['board' => 'kingdoms', 'updated' => gmdate('c'), 'entries' => $entries]);
    break;
  }
  case 'kingdom': {
    $name = trim((string)($_GET['name'] ?? ''));
    foreach (kingdom_index() as $k) {
      if (strcasecmp($k['name'], $name) === 0) {
        usort($k['members'], fn($a, $b) => $b['kills'] <=> $a['kills']);
        $k['king'] = $k['leader'];
        echo json_encode($k); exit;
      }
    }
    sip_fail('Kingdom not found', 404);
  }
  case 'player': {
    $name = (string)($_GET['name'] ?? '');
    if (!preg_match('/^[A-Za-z0-9_]{2,16}$/', $name)) sip_fail('Invalid name', 400);
    echo json_encode(sip_cache('player:' . strtolower($name), function () use ($name, $cfg) {
      $uuid = null; $display = $name;
      foreach (['kills', 'balance', 'playtime', 'skills'] as $b) {
        if (!isset($cfg['boards'][$b])) continue;
        try {
          $st = sip_db()->prepare("SELECT id, namecache FROM " . sip_table($cfg['boards'][$b]) . " WHERE namecache = ? LIMIT 1");
          $st->execute([$name]);
          if ($r = $st->fetch()) { $uuid = $r['id']; $display = $r['namecache']; break; }
        } catch (Throwable $e) {}
      }
      if (!$uuid) sip_fail('Player not found', 404);
      $e = sip_extras([$uuid])[$uuid] ?? [];
      $vals = []; $positions = [];
      foreach (['balance', 'kills', 'skills', 'playtime', 'deaths'] as $b) { [$vals[$b], $positions[$b]] = board_pos($b, $uuid); }
      $sum = 0; $n = 0; foreach (['balance', 'kills', 'skills', 'playtime'] as $b) if ($positions[$b]) { $sum += $positions[$b]; $n++; }
      $total = 0; try { $total = (int)sip_db()->query("SELECT COUNT(*) FROM " . sip_table($cfg['boards']['playtime'] ?? $cfg['boards']['kills']))->fetchColumn(); } catch (Throwable $x) {}
      return [
        'uuid' => $uuid, 'name' => $display, 'rank' => $e['rank'] ?? null,
        'first_join' => sip_ms_to_iso($e['first_join'] ?? null), 'last_seen' => sip_ms_to_iso($e['last_seen'] ?? null),
        'playtime' => ($vals['playtime'] ?? 0) / max(1, (int)($cfg['playtime_divisor'] ?? 20)),
        'balance' => $vals['balance'] ?? 0, 'kills' => (int)($vals['kills'] ?? 0), 'deaths' => (int)($vals['deaths'] ?? 0),
        'skills' => ['level' => (int)($vals['skills'] ?? 0), 'class' => $e['skill_class'] ?? null],
        'kingdom' => isset($e['kingdom']) ? ['name' => $e['kingdom'], 'color' => sip_color($e['kingdom_color'] ?? null), 'role' => $e['kingdom_role'] ?? null] : null,
        'positions' => ['balance' => $positions['balance'], 'kills' => $positions['kills'], 'skills' => $positions['skills'], 'playtime' => $positions['playtime']],
        // Overall = average of board positions (lower is better). Replace with your rank core later.
        'overall_pos' => $n ? (int)round($sum / $n) : null,
        'total_players' => $total,
      ];
    }));
    break;
  }
  default: sip_fail('Unknown action', 404);
}
