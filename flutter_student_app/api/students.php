<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$host = "localhost";
$db_name = "university_db";
$username = "root";
$password = "";

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$db_name;charset=utf8mb4",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database connection failed"]);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? intval($_GET['id']) : null;

switch ($method) {
    case 'GET':
        if ($id) {
            $stmt = $pdo->prepare("SELECT * FROM students WHERE id = ?");
            $stmt->execute([$id]);
            $student = $stmt->fetch();
            if (!$student) {
                http_response_code(404);
                echo json_encode(["error" => "Student not found"]);
                exit;
            }
            $student['id'] = (int)$student['id'];
            echo json_encode($student);
        } else {
            $stmt = $pdo->query("SELECT * FROM students ORDER BY id ASC");
            $rows = $stmt->fetchAll();
            foreach ($rows as &$row) {
                $row['id'] = (int)$row['id'];
            }
            echo json_encode($rows);
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        if (empty($data['student_id']) || empty($data['full_name']) || empty($data['gender']) || empty($data['grade'])) {
            http_response_code(400);
            echo json_encode(["error" => "All fields are required"]);
            exit;
        }
        $stmt = $pdo->prepare(
            "INSERT INTO students (student_id, full_name, gender, grade) VALUES (?, ?, ?, ?)"
        );
        $stmt->execute([
            trim($data['student_id']),
            trim($data['full_name']),
            trim($data['gender']),
            trim($data['grade']),
        ]);
        http_response_code(201);
        echo json_encode(["message" => "Student created", "id" => (int)$pdo->lastInsertId()]);
        break;

    case 'PUT':
        if (!$id) {
            http_response_code(400);
            echo json_encode(["error" => "Missing ?id parameter"]);
            exit;
        }
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare(
            "UPDATE students SET student_id = ?, full_name = ?, gender = ?, grade = ? WHERE id = ?"
        );
        $stmt->execute([
            trim($data['student_id']),
            trim($data['full_name']),
            trim($data['gender']),
            trim($data['grade']),
            $id,
        ]);
        echo json_encode(["message" => "Student updated"]);
        break;

    case 'DELETE':
        if (!$id) {
            http_response_code(400);
            echo json_encode(["error" => "Missing ?id parameter"]);
            exit;
        }
        $stmt = $pdo->prepare("DELETE FROM students WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(["message" => "Student deleted"]);
        break;

    default:
        http_response_code(405);
        echo json_encode(["error" => "Method not allowed"]);
        break;
}
