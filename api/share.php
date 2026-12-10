<?php
/* Rich link previews for Discord / Messenger / X / Slack:
   share https://siphcf.eu/api/share.php?player=Name or ?kingdom=Name
   Bots read the per-player Open Graph tags, people get redirected to the profile. */
declare(strict_types=1);
require __DIR__ . '/lib.php';
$cfg = sip_config();
$site = rtrim($cfg['site_url'] ?? 'https://siphcf.eu/', '/') . '/';
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
$player = (string)($_GET['player'] ?? ''); $kingdom = (string)($_GET['kingdom'] ?? '');
if ($player !== '' && preg_match('/^[A-Za-z0-9_]{2,16}$/', $player)) {
  $target = $site . 'player.html?name=' . rawurlencode($player);
  $title = "$player — SIP'S NETWORK player profile";
  $desc = "Rank, playtime, kills, kingdom and skills of $player on SIPHCF.EU";
  $img = 'https://mc-heads.net/body/' . rawurlencode($player) . '/300';
  $card = 'summary';
} elseif ($kingdom !== '' && mb_strlen($kingdom) <= 32) {
  $target = $site . 'kingdom.html?name=' . rawurlencode($kingdom);
  $title = "$kingdom — SIP'S NETWORK kingdom";
  $desc = "Members, kills, might and lands of the kingdom $kingdom on SIPHCF.EU";
  $img = $site . 'img/og-banner.jpg'; $card = 'summary_large_image';
} else { header('Location: ' . $site . 'leaderboard.html', true, 302); exit; }
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: public, max-age=300');
?><!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<title><?= $h($title) ?></title>
<meta name="description" content="<?= $h($desc) ?>">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#ff5a1f">
<link rel="canonical" href="<?= $h($target) ?>">
<meta property="og:type" content="profile"><meta property="og:site_name" content="SIP'S NETWORK · SIPHCF.EU">
<meta property="og:title" content="<?= $h($title) ?>"><meta property="og:description" content="<?= $h($desc) ?>">
<meta property="og:url" content="<?= $h($target) ?>"><meta property="og:image" content="<?= $h($img) ?>">
<meta name="twitter:card" content="<?= $card ?>"><meta name="twitter:title" content="<?= $h($title) ?>">
<meta name="twitter:description" content="<?= $h($desc) ?>"><meta name="twitter:image" content="<?= $h($img) ?>">
<meta name="twitter:label1" content="Server IP"><meta name="twitter:data1" content="SIPHCF.EU">
<meta http-equiv="refresh" content="0;url=<?= $h($target) ?>">
</head><body><a href="<?= $h($target) ?>">Open profile</a></body></html>
