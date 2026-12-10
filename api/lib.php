<?php
declare(strict_types=1);

function sip_config(): array {
  static $c = null;
  if ($c === null) {
    $f = __DIR__ . '/config.php';
    if (!is_file($f)) sip_fail('API not configured — copy api/config.sample.php to api/config.php', 503);
    $c = require $f;
  }
  return $c;
}
function sip_db(): PDO {
  static $pdo = null;
  if ($pdo) return $pdo;
  $c = sip_config()['db'];
  try {
    $pdo = new PDO($c['dsn'], $c['user'], $c['pass'], [
      PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
      PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
      PDO::ATTR_TIMEOUT => 5,
    ]);
  } catch (Throwable $e) { error_log('[sip-api] db: ' . $e->getMessage()); sip_fail('Database unavailable', 503); }
  return $pdo;
}
function sip_fail(string $msg, int $status = 400): never {
  http_response_code($status);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode(['error' => $msg, 'status' => $status]);
  exit;
}
/** Table names can't be bound as parameters — whitelist them strictly. */
function sip_table(string $board): string {
  $name = sip_config()['table_prefix'] . $board;
  if (!preg_match('/^[A-Za-z0-9_]{1,64}$/', $name)) sip_fail('Bad board name in config', 500);
  return '`' . $name . '`';
}
function sip_extras_table(): string { return sip_table('extras'); }

function sip_cache(string $key, callable $fn) {
  $ttl = (int)(sip_config()['cache_seconds'] ?? 60);
  $dir = __DIR__ . '/cache';
  $file = $dir . '/' . sha1($key) . '.json';
  if ($ttl > 0 && is_file($file) && filemtime($file) > time() - $ttl) {
    return json_decode((string)file_get_contents($file), true);
  }
  $data = $fn();
  if ($ttl > 0) { @mkdir($dir, 0775, true); @file_put_contents($file, json_encode($data), LOCK_EX); }
  return $data;
}

/** All extras for a set of uuids → [uuid => [key => value]] using friendly keys from config. */
function sip_extras(array $uuids): array {
  if (!$uuids) return [];
  $map = sip_config()['extras'];
  $flip = array_flip($map);
  $in = implode(',', array_fill(0, count($uuids), '?'));
  $ph = implode(',', array_fill(0, count($map), '?'));
  try {
    $st = sip_db()->prepare("SELECT id, placeholder, value FROM " . sip_extras_table() . " WHERE id IN ($in) AND placeholder IN ($ph)");
    $st->execute([...array_values($uuids), ...array_values($map)]);
  } catch (Throwable $e) { error_log('[sip-api] extras: ' . $e->getMessage()); return []; }
  $out = [];
  foreach ($st as $r) {
    $v = trim(preg_replace('/(&|§)[0-9a-fk-orx]/i', '', (string)$r['value']));
    if ($v === '' || strtolower($v) === 'none' || str_contains($v, '%')) continue;
    $out[$r['id']][$flip[$r['placeholder']]] = $v;
  }
  return $out;
}
function sip_ms_to_iso($v): ?string {
  if (!is_numeric($v)) return null;
  $s = (float)$v; if ($s > 1e11) $s /= 1000;
  return gmdate('c', (int)$s);
}
function sip_color($v): ?string {
  if (!$v) return null;
  if (preg_match('/#?([0-9a-f]{6})/i', $v, $m)) return '#' . strtolower($m[1]);
  return null;
}
