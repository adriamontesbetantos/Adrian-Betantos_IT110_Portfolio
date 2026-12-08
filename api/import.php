<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('CLI only.');
}

require_once __DIR__ . '/config/database.php';

$file = __DIR__ . '/students_25.json';
if (!is_file($file)) {
    exit("students_25.json not found next to this script.\n");
}

$rows = json_decode((string)file_get_contents($file), true);
if (!is_array($rows)) {
    exit("The JSON file is invalid.\n");
}

$existing = (int)$pdo->query('SELECT COUNT(*) FROM students')->fetchColumn();
if ($existing > 0) {
    exit("Table already has {$existing} rows. Empty it first to avoid duplicates.\n");
}

$clean = [];
foreach ($rows as $i => $row) {
    $first   = trim((string)($row['first_name'] ?? ''));
    $middle  = trim((string)($row['middle_initial'] ?? ''));
    $last    = trim((string)($row['last_name'] ?? ''));
    $program = $row['program'] ?? '';
    $year    = filter_var($row['year_level'] ?? null, FILTER_VALIDATE_INT);

    if ($first === '' || $last === ''
        || mb_strlen($first) > 80 || mb_strlen($last) > 80
        || mb_strlen($middle) > 1
        || !in_array($program, ['BSIT', 'BSIS', 'BSCS'], true)
        || $year === false || $year < 1 || $year > 4) {
        exit('Invalid record at index ' . $i . ". Nothing was imported.\n");
    }

    $clean[] = [
        'first_name'     => $first,
        'middle_initial' => $middle === '' ? null : $middle,
        'last_name'      => $last,
        'program'        => $program,
        'year_level'     => $year,
    ];
}

$stmt = $pdo->prepare(
    'INSERT INTO students (first_name, middle_initial, last_name, program, year_level)
     VALUES (:first_name, :middle_initial, :last_name, :program, :year_level)'
);

$pdo->beginTransaction();
try {
    foreach ($clean as $row) {
        $stmt->execute($row);
    }
    $pdo->commit();
    echo 'Imported ' . count($clean) . " student records.\n";
} catch (Throwable $e) {
    $pdo->rollBack();
    error_log($e->getMessage());
    exit("Import failed and was rolled back. See the PHP error log.\n");
}
