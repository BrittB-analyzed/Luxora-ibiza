<?php
// Verstuurt formulieren van luxora-ibiza.com naar Wouter, met foto's/plattegrond als bijlage.
header('Content-Type: application/json; charset=utf-8');
$AAN = 'wouter@luxora-ibiza.com';
$VAN = 'website@luxora-ibiza.com';   // maak dit adres aan in Hostinger (of gebruik een bestaand adres)
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { echo json_encode(['ok' => false]); exit; }
if (!empty($_POST['website'])) { echo json_encode(['ok' => true]); exit; } // spam-val
$v = function ($k) { return trim(strip_tags($_POST[$k] ?? '')); };
$naam = $v('naam'); $mail = filter_var($v('mail'), FILTER_VALIDATE_EMAIL); $tel = $v('tel');
if (!$naam || !$mail || !$tel) { echo json_encode(['ok' => false, 'error' => 'Vul je naam, e-mailadres en telefoonnummer in.']); exit; }
$regels = [
  'Naam' => $naam, 'E-mail' => $mail, 'Telefoon' => $tel, 'Particulier/bedrijf' => $v('type'),
  'Oppervlakte (m²)' => $v('m2'), 'Berekening' => $v('berekening'), 'Vraag of opmerking' => $v('vraag'),
  'Pagina' => $v('pagina') ?: ($_SERVER['HTTP_REFERER'] ?? ''),
];
$tekst = "Nieuwe aanvraag via luxora-ibiza.com\n\n";
foreach ($regels as $k => $w) if ($w !== '') $tekst .= "$k: $w\n";
$grens = md5(uniqid('', true));
$kop = "From: Luxora Ibiza website <$VAN>\r\nReply-To: $naam <$mail>\r\nMIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary=\"$grens\"\r\n";
$bericht = "--$grens\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n\r\n$tekst\r\n";
$toegestaan = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf']; $totaal = 0;
foreach (['foto', 'plat'] as $veld) {
  if (empty($_FILES[$veld])) continue;
  $f = $_FILES[$veld]; $n = is_array($f['name']) ? count($f['name']) : 1;
  for ($i = 0; $i < $n && $i < 10; $i++) {
    $tmp = is_array($f['tmp_name']) ? $f['tmp_name'][$i] : $f['tmp_name'];
    $nm = is_array($f['name']) ? $f['name'][$i] : $f['name'];
    $err = is_array($f['error']) ? $f['error'][$i] : $f['error'];
    if ($err !== UPLOAD_ERR_OK || !is_uploaded_file($tmp)) continue;
    $type = mime_content_type($tmp); $grootte = filesize($tmp); $totaal += $grootte;
    if (!in_array($type, $toegestaan) || $totaal > 20 * 1024 * 1024) continue;
    $bericht .= "--$grens\r\nContent-Type: $type; name=\"" . basename($nm) . "\"\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"" . basename($nm) . "\"\r\n\r\n" . chunk_split(base64_encode(file_get_contents($tmp))) . "\r\n";
  }
}
$bericht .= "--$grens--";
$ok = mail($AAN, '=?UTF-8?B?' . base64_encode('Nieuwe aanvraag van ' . $naam) . '?=', $bericht, $kop, "-f$VAN");
echo json_encode(['ok' => $ok, 'error' => $ok ? null : 'Versturen lukte niet. Bel of app ons: +34 638 01 61 04']);
