<?php
/**
 * Приймання заявок із форми сайту та пересилання в Telegram і/або на e-mail.
 *
 * Як підключити:
 * 1. Заповніть налаштування нижче (TG_BOT_TOKEN + TG_CHAT_ID та/або MAIL_TO).
 * 2. У js/config.js вкажіть: LEAD_ENDPOINT: 'send.php'
 * 3. Хостинг має підтримувати PHP 7.4+ (більшість звичайних хостингів підтримують).
 *
 * Токен бота зберігається тут, на сервері, і не потрапляє в браузер відвідувача.
 */

// ===== НАЛАШТУВАННЯ =====
const TG_BOT_TOKEN = '';   // токен від @BotFather, напр. '123456:ABC-DEF...'
const TG_CHAT_ID   = '';   // ID чату/групи, куди надсилати заявки
const MAIL_TO      = '';   // e-mail для заявок (необов'язково)
// ========================

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'method_not_allowed']);
    exit;
}

if (!TG_BOT_TOKEN && !MAIL_TO) {
    http_response_code(503);
    echo json_encode(['ok' => false, 'error' => 'not_configured']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
if (!is_array($data)) { $data = $_POST; }

$clean = function ($v, $len = 200) {
    return mb_substr(trim(strip_tags((string)$v)), 0, $len);
};

$name  = $clean($data['name'] ?? '', 60);
$phone = preg_replace('/[^\d+]/', '', (string)($data['phone'] ?? ''));

if (mb_strlen($name) < 2 || !preg_match('/^\+380[1-9]\d{8}$/', $phone)) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'invalid']);
    exit;
}

$utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'];
$lines = [
    '🏡 Нова заявка на перегляд будинку (Малютянка)',
    'Ім’я: ' . $name,
    'Телефон: ' . $phone,
];
foreach ($utmKeys as $k) {
    if (!empty($data[$k])) { $lines[] = $k . ': ' . $clean($data[$k]); }
}
if (!empty($data['page']))     { $lines[] = 'Сторінка: ' . $clean($data['page'], 500); }
if (!empty($data['referrer'])) { $lines[] = 'Звідки: ' . $clean($data['referrer'], 500); }
$lines[] = 'Час: ' . date('d.m.Y H:i');
$text = implode("\n", $lines);

$sent = false;

if (TG_BOT_TOKEN && TG_CHAT_ID) {
    $ch = curl_init('https://api.telegram.org/bot' . TG_BOT_TOKEN . '/sendMessage');
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => ['chat_id' => TG_CHAT_ID, 'text' => $text],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 10,
    ]);
    $resp = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($code === 200) { $sent = true; }
}

if (MAIL_TO) {
    $headers = "Content-Type: text/plain; charset=utf-8\r\n";
    $subject = '=?UTF-8?B?' . base64_encode('Заявка на перегляд — ' . $name) . '?=';
    if (@mail(MAIL_TO, $subject, $text, $headers)) { $sent = true; }
}

if (!$sent) {
    http_response_code(502);
    echo json_encode(['ok' => false, 'error' => 'delivery_failed']);
    exit;
}

echo json_encode(['ok' => true]);
