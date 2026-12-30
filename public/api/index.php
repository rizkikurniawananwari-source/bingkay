<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PATCH, PUT, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$dataDir = __DIR__ . '/data';
if (!is_dir($dataDir)) {
    mkdir($dataDir, 0755, true);
}

$dbPath = $dataDir . '/bingkay.sqlite';
$pdo = null;

try {
    $mysqlDsn = getenv('BINGKAY_MYSQL_DSN');
    if ($mysqlDsn) {
        $pdo = new PDO(
            $mysqlDsn,
            getenv('BINGKAY_MYSQL_USER') ?: '',
            getenv('BINGKAY_MYSQL_PASS') ?: '',
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
        );
    } else {
        $pdo = new PDO(
            'sqlite:' . $dbPath,
            null,
            null,
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
        );
        $pdo->exec('PRAGMA journal_mode = WAL;');
    }
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}

initSchemaAndSeed($pdo);

$method = $_SERVER['REQUEST_METHOD'];
$uriPath = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';
$basePath = preg_replace('#/index\.php$#', '', $_SERVER['SCRIPT_NAME'] ?? '');
$route = preg_replace('#^' . preg_quote($basePath, '#') . '#', '', $uriPath);
$route = '/' . trim($route, '/');
if ($route === '/') {
    $route = '/' . trim($_GET['route'] ?? '', '/');
}

$rawBody = file_get_contents('php://input');
$body = $rawBody ? (json_decode($rawBody, true) ?: []) : [];

try {
    if ($route === '/health' && $method === 'GET') {
        respond(['ok' => true, 'driver' => $pdo->getAttribute(PDO::ATTR_DRIVER_NAME)]);
    }

    if ($route === '/catalog' && $method === 'GET') {
        $rows = $pdo->query('SELECT * FROM catalog_items WHERE is_active = 1 ORDER BY id ASC')->fetchAll();
        respond(['items' => $rows]);
    }

    if ($route === '/catalog' && $method === 'POST') {
        $title = trim((string)($body['title'] ?? ''));
        $category = trim((string)($body['category'] ?? 'Ulang Tahun'));
        $price = max(1000, (int)($body['price'] ?? 35000));
        $mayarLink = trim((string)($body['mayar_link'] ?? ''));
        $demoKey = trim((string)($body['demo_key'] ?? 'interactive'));
        if ($title === '') {
            respond(['error' => 'Nama desain wajib diisi'], 400);
        }
        $slug = slugify($title) . '-' . substr(bin2hex(random_bytes(3)), 0, 4);
        if ($mayarLink === '') {
            $mayarLink = 'mayar.id/bingkay/' . $slug;
        }
        $stmt = $pdo->prepare('INSERT INTO catalog_items (slug, title, category, kicker, description, features, price, mayar_link, demo_key, image_url, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)');
        $stmt->execute([
            $slug,
            $title,
            $category,
            'Katalog · ' . $category,
            trim((string)($body['description'] ?? 'Kartu ucapan AR interaktif siap pakai.')),
            trim((string)($body['features'] ?? 'QR + Link · Efek 3D AR')),
            $price,
            $mayarLink,
            $demoKey,
            trim((string)($body['image_url'] ?? '')),
            gmdate('c'),
        ]);
        $id = (int)$pdo->lastInsertId();
        $created = $pdo->query('SELECT * FROM catalog_items WHERE id = ' . $id)->fetch();
        respond(['item' => $created], 201);
    }

    if ($route === '/orders' && $method === 'GET') {
        $status = $_GET['status'] ?? 'all';
        if ($status === 'active' || $status === 'pending') {
            $stmt = $pdo->prepare('SELECT * FROM orders WHERE status = ? ORDER BY id DESC');
            $stmt->execute([$status]);
            $rows = $stmt->fetchAll();
        } else {
            $rows = $pdo->query('SELECT * FROM orders ORDER BY id DESC')->fetchAll();
        }
        respond(['orders' => $rows]);
    }

    if ($route === '/orders' && $method === 'POST') {
        $title = trim((string)($body['title'] ?? 'Interactive Gift AR'));
        $buyer = trim((string)($body['buyer_name'] ?? ''));
        $whatsapp = trim((string)($body['buyer_whatsapp'] ?? ''));
        $email = trim((string)($body['buyer_email'] ?? ''));
        $recipient = trim((string)($body['recipient'] ?? 'Sahabat Spesial'));
        $message = trim((string)($body['message'] ?? ''));
        $music = trim((string)($body['music'] ?? 'Akustik Hangat (Default)'));
        $methodPay = trim((string)($body['method'] ?? 'QRIS Mayar'));
        $price = max(1000, (int)($body['price'] ?? 38000));
        $demoKey = trim((string)($body['demo_key'] ?? 'interactive'));

        if ($buyer === '' || $recipient === '') {
            respond(['error' => 'Nama pembeli dan penerima wajib diisi'], 400);
        }

        $invoice = 'MYR-KRT-' . random_int(100000, 999999);
        $slug = slugify($recipient . '-' . substr($invoice, -4));
        $now = gmdate('c');

        $stmt = $pdo->prepare('INSERT INTO orders (invoice, slug, title, demo_key, price, buyer_name, buyer_whatsapp, buyer_email, recipient, message, music, method, status, views_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)');
        $stmt->execute([
            $invoice,
            $slug,
            $title,
            $demoKey,
            $price,
            $buyer,
            $whatsapp,
            $email,
            $recipient,
            $message,
            $music,
            $methodPay,
            'pending',
            $now,
            $now,
        ]);
        $id = (int)$pdo->lastInsertId();
        $created = $pdo->query('SELECT * FROM orders WHERE id = ' . $id)->fetch();
        respond(['order' => $created], 201);
    }

    if (preg_match('#^/orders/(\d+)$#', $route, $m) && $method === 'PATCH') {
        $id = (int)$m[1];
        $existing = $pdo->query('SELECT * FROM orders WHERE id = ' . $id)->fetch();
        if (!$existing) {
            respond(['error' => 'Pesanan tidak ditemukan'], 404);
        }
        $fields = [];
        $params = [];
        foreach (['status', 'recipient', 'message', 'music', 'title'] as $col) {
            if (array_key_exists($col, $body)) {
                $fields[] = "$col = ?";
                $params[] = trim((string)$body[$col]);
            }
        }
        if ($fields) {
            $fields[] = 'updated_at = ?';
            $params[] = gmdate('c');
            $params[] = $id;
            $stmt = $pdo->prepare('UPDATE orders SET ' . implode(', ', $fields) . ' WHERE id = ?');
            $stmt->execute($params);
        }
        $updated = $pdo->query('SELECT * FROM orders WHERE id = ' . $id)->fetch();
        respond(['order' => $updated]);
    }

    if (preg_match('#^/cards/([a-zA-Z0-9_-]+)$#', $route, $m) && $method === 'GET') {
        $slug = $m[1];
        $stmt = $pdo->prepare('SELECT * FROM orders WHERE slug = ? LIMIT 1');
        $stmt->execute([$slug]);
        $card = $stmt->fetch();
        if (!$card) {
            respond(['error' => 'Kartu AR tidak ditemukan'], 404);
        }
        $pdo->prepare('UPDATE orders SET views_count = views_count + 1 WHERE id = ?')->execute([(int)$card['id']]);
        $card['views_count'] = (int)$card['views_count'] + 1;
        respond(['card' => $card]);
    }

    if ($route === '/settings' && $method === 'GET') {
        $rows = $pdo->query('SELECT key_name, value_text FROM settings')->fetchAll();
        $settings = [];
        foreach ($rows as $row) {
            $settings[$row['key_name']] = $row['value_text'];
        }
        respond(['settings' => $settings]);
    }

    if ($route === '/settings' && $method === 'PUT') {
        $stmt = $pdo->prepare('REPLACE INTO settings (key_name, value_text) VALUES (?, ?)');
        foreach (['merchant_name', 'mayar_base_link', 'webhook_url', 'admin_whatsapp'] as $k) {
            if (array_key_exists($k, $body)) {
                $stmt->execute([$k, trim((string)$body[$k])]);
            }
        }
        $rows = $pdo->query('SELECT key_name, value_text FROM settings')->fetchAll();
        $settings = [];
        foreach ($rows as $row) {
            $settings[$row['key_name']] = $row['value_text'];
        }
        respond(['settings' => $settings]);
    }

    if ($route === '/stats' && $method === 'GET') {
        $orders = $pdo->query('SELECT status, price, views_count, title FROM orders')->fetchAll();
        $catalogCount = (int)$pdo->query('SELECT COUNT(*) FROM catalog_items WHERE is_active = 1')->fetchColumn();
        $totalOrders = count($orders);
        $activeOrders = 0;
        $pendingOrders = 0;
        $revenue = 0;
        $totalViews = 0;
        $titleCounts = [];
        foreach ($orders as $o) {
            $totalViews += (int)$o['views_count'];
            if ($o['status'] === 'active') {
                $activeOrders++;
                $revenue += (int)$o['price'];
            } else {
                $pendingOrders++;
            }
            $t = $o['title'] ?: 'Interactive Gift AR';
            $titleCounts[$t] = ($titleCounts[$t] ?? 0) + 1;
        }
        arsort($titleCounts);
        $topDesign = array_key_first($titleCounts) ?: 'Interactive Gift AR';
        respond([
            'stats' => [
                'total_orders' => $totalOrders,
                'active_orders' => $activeOrders,
                'pending_orders' => $pendingOrders,
                'revenue' => $revenue,
                'total_views' => $totalViews,
                'catalog_count' => $catalogCount,
                'top_design' => $topDesign,
            ],
        ]);
    }

    respond(['error' => 'Endpoint tidak ditemukan: ' . $route], 404);
} catch (Throwable $e) {
    respond(['error' => $e->getMessage()], 500);
}

function respond(array $data, int $code = 200): void
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function slugify(string $text): string
{
    $text = strtolower(trim($text));
    $text = preg_replace('/[^a-z0-9]+/', '-', $text) ?: 'kartu';
    return trim($text, '-') ?: 'kartu';
}

function initSchemaAndSeed(PDO $pdo): void
{
    $isSqlite = $pdo->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite';
    $autoInc = $isSqlite ? 'INTEGER PRIMARY KEY AUTOINCREMENT' : 'INT AUTO_INCREMENT PRIMARY KEY';

    $pdo->exec("CREATE TABLE IF NOT EXISTS catalog_items (
        id $autoInc,
        slug VARCHAR(120) UNIQUE NOT NULL,
        title VARCHAR(160) NOT NULL,
        category VARCHAR(80) NOT NULL,
        kicker VARCHAR(120) NOT NULL,
        description TEXT NOT NULL,
        features VARCHAR(200) NOT NULL,
        price INT NOT NULL,
        mayar_link VARCHAR(255) NOT NULL,
        demo_key VARCHAR(40) NOT NULL,
        image_url VARCHAR(255) DEFAULT '',
        is_active TINYINT DEFAULT 1,
        created_at VARCHAR(40) NOT NULL
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS orders (
        id $autoInc,
        invoice VARCHAR(40) UNIQUE NOT NULL,
        slug VARCHAR(120) UNIQUE NOT NULL,
        title VARCHAR(160) NOT NULL,
        demo_key VARCHAR(40) NOT NULL,
        price INT NOT NULL,
        buyer_name VARCHAR(120) NOT NULL,
        buyer_whatsapp VARCHAR(40) DEFAULT '',
        buyer_email VARCHAR(120) DEFAULT '',
        recipient VARCHAR(120) NOT NULL,
        message TEXT NOT NULL,
        music VARCHAR(120) NOT NULL,
        method VARCHAR(80) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        views_count INT NOT NULL DEFAULT 0,
        created_at VARCHAR(40) NOT NULL,
        updated_at VARCHAR(40) NOT NULL
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS settings (
        key_name VARCHAR(80) PRIMARY KEY,
        value_text TEXT NOT NULL
    )");

    $catalogCount = (int)$pdo->query('SELECT COUNT(*) FROM catalog_items')->fetchColumn();
    if ($catalogCount === 0) {
        $now = gmdate('c');
        $items = [
            ['interactive-gift', 'Interactive Gift AR', 'interactive', 'Interactive Gift · PIN & Kejutan Berlapis', 'Buka kartu dengan PIN rahasia, lalu munculkan konfeti 3D, galeri foto, dan pesan spesial.', 'PIN Rahasia · Konfeti 3D · Musik', 38000, 'mayar.id/bingkay/interactive-gift', 'interactive', ''],
            ['songs-for-you', 'Songs For You AR', 'music', 'Musik & Cerita · Vinyl & Polaroid', 'Piringan hitam 3D berputar dengan lagu kenangan dan deretan polaroid cerita berdua.', 'Vinyl 3D · Polaroid · Audio', 38000, 'mayar.id/bingkay/songs-for-you', 'songs', ''],
            ['couple-receipt', 'Couple Receipt AR', 'music', 'Musik & Cerita · Struk Cinta Unik', 'Struk momen berharga dalam tampilan 3D melayang untuk kado santai dan berkesan.', 'Struk 3D · Custom Item · QR', 29000, 'mayar.id/bingkay/couple-receipt', 'receipt', ''],
            ['memory-map', 'Memory Map AR', 'music', 'Musik & Cerita · Timeline Perjalanan', 'Jejak kenangan dari pertemuan pertama hingga hari ini dengan catatan suara.', 'Timeline 3D · Catatan Suara', 45000, 'mayar.id/bingkay/memory-map', 'memory', ''],
            ['sorry-note', 'Sorry Note AR', 'interactive', 'Interactive Gift · Surat Permintaan Maaf', 'Sampaikan maaf yang tulus dengan animasi kelopak bunga 3D dan musik tenang.', 'Kelopak Bunga 3D · Musik Tenang', 29000, 'mayar.id/bingkay/sorry-note', 'sorry', ''],
            ['narra-birthday', 'Narra — Birthday Gift AR', 'narra', 'Narra Series · Ulang Tahun', 'Kue ulang tahun 3D dengan lilin menyala dan lagu ceria di ruang nyata.', 'Kue 3D · Lilin · Konfeti', 35000, 'mayar.id/bingkay/narra-birthday', 'birthday', './assets/images/catalog_birthday_ar_1796746422779.jpg'],
            ['narra-graduation', 'Narra — Graduation AR', 'narra', 'Narra Series · Wisuda & Pencapaian', 'Topi toga 3D dan bingkai ucapan kelulusan yang pas ditempel di buket bunga.', 'Toga 3D · Buket Ready · QR', 35000, 'mayar.id/bingkay/narra-graduation', 'graduation', './assets/images/catalog_graduation_ar_1796746421208.jpg'],
            ['narra-festive', 'Narra — Klasik & Festive AR', 'hampers', 'Narra Series · Hampers & Hari Raya', 'Lentera dan bunga 3D hangat untuk pelengkap hampers, Lebaran, Natal, atau terima kasih.', 'Lentera 3D · Siap Cetak QR', 38000, 'mayar.id/bingkay/narra-festive', 'festive', './assets/images/catalog_thankyou_ar_1796746778149.jpg'],
        ];
        $stmt = $pdo->prepare('INSERT INTO catalog_items (slug, title, category, kicker, description, features, price, mayar_link, demo_key, image_url, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)');
        foreach ($items as $it) {
            $stmt->execute([...$it, $now]);
        }
    }

    $orderCount = (int)$pdo->query('SELECT COUNT(*) FROM orders')->fetchColumn();
    if ($orderCount === 0) {
        $now = gmdate('c');
        $orders = [
            ['MYR-KRT-840192', 'lagu-kita-yuliana', 'Songs For You AR', 'songs', 38000, 'Rania Putri', '0812-3456-7890', 'rania@example.com', 'Yuliana', 'Setiap lagu di album ini selalu mengingatkan aku sama cerita kita berdua.', 'Akustik Hangat (Default)', 'QRIS Mayar', 'active', 16],
            ['MYR-KRT-840215', 'ultah-ibu', 'Interactive Gift AR', 'interactive', 38000, 'Nadia Kusuma', '0813-9988-1122', 'nadia@example.com', 'Ibu Tersayang', 'Selamat ulang tahun Ibu! Masukkan PIN tanggal lahir Ibu untuk membuka kejutan 3D ini.', 'Piano Lembut Keluarga', 'E-Wallet OVO', 'active', 42],
            ['MYR-KRT-840288', 'dapur-kue-hampers', 'Narra — Klasik & Festive AR', 'festive', 199000, 'Hendra Wijaya', '0856-7711-2233', 'hendra@example.com', 'Pelanggan Dapur Kue', 'Terima kasih telah mempercayakan momen spesial Anda bersama hampers kami.', 'Akustik Hangat (Default)', 'Virtual Account BCA', 'active', 11],
            ['MYR-KRT-840310', 'wisuda-pratama', 'Narra — Graduation AR', 'graduation', 35000, 'Budi Santoso', '0819-3344-5566', 'budi@example.com', 'Adik Pratama', 'Selamat atas kelulusannya! Semoga ilmunya membawa manfaat dan sukses selalu.', 'Instrumen Ceria Ulang Tahun', 'QRIS Mayar', 'pending', 0],
        ];
        $stmt = $pdo->prepare('INSERT INTO orders (invoice, slug, title, demo_key, price, buyer_name, buyer_whatsapp, buyer_email, recipient, message, music, method, status, views_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        foreach ($orders as $o) {
            $stmt->execute([...$o, $now, $now]);
        }
    }

    $settingsCount = (int)$pdo->query('SELECT COUNT(*) FROM settings')->fetchColumn();
    if ($settingsCount === 0) {
        $stmt = $pdo->prepare('INSERT INTO settings (key_name, value_text) VALUES (?, ?)');
        $stmt->execute(['merchant_name', 'Bingkay AR Studio']);
        $stmt->execute(['mayar_base_link', 'https://mayar.id/bingkay']);
        $stmt->execute(['webhook_url', 'https://bingkay.id/api/webhooks/mayar']);
        $stmt->execute(['admin_whatsapp', '6281234567890']);
    }
}
