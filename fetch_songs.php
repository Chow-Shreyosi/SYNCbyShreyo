<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

require_once "db.php";

try {
    $stmt = $pdo->query("SELECT id, title, artist, duration, src FROM songs ORDER BY id ASC");
    $songs = $stmt->fetchAll();
    
    foreach ($songs as &$song) {
        if (!preg_match('/^https?:\/\//i', $song['src'])) {
            $song['src'] = "http://localhost/music_player_backend/uploads/" . basename($song['src']);
        }
    }
    
    echo json_encode($songs);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => "Query failed: " . $e->getMessage()]);
}
?>
