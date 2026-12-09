export interface DeliverableFile {
  id: string;
  filename: string;
  language: string;
  description: string;
  content: string;
}

export const SQL_SCHEMA_CODE = `-- Create database and students table for university_db
CREATE DATABASE IF NOT EXISTS university_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE university_db;

CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(20) NOT NULL UNIQUE,
  full_name VARCHAR(100) NOT NULL,
  gender ENUM('Male', 'Female') NOT NULL,
  grade VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed initial records
INSERT INTO students (student_id, full_name, gender, grade) VALUES
  ('S001', 'Ahmed Ali', 'Male', '4th Year'),
  ('S002', 'Amina Mohamed', 'Female', '3rd Year'),
  ('S003', 'Hassan Ismail', 'Male', '2nd Year'),
  ('S004', 'Maryam Yusuf', 'Female', '1st Year');
`;

export const PHP_API_CODE = `<?php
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
            echo json_encode(["error" => "All fields (student_id, full_name, gender, grade) are required"]);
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
        $newId = (int)$pdo->lastInsertId();
        http_response_code(201);
        echo json_encode(["message" => "Student created", "id" => $newId]);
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
`;

export const DART_MODEL_CODE = `// Generated with Quicktype from GET api/students.php JSON response
import 'dart:convert';

List<Student> studentFromJson(String str) =>
    List<Student>.from(json.decode(str).map((x) => Student.fromJson(x)));

String studentToJson(List<Student> data) =>
    json.encode(List<dynamic>.from(data.map((x) => x.toJson())));

class Student {
  final int id;
  final String studentId;
  final String fullName;
  final String gender;
  final String grade;
  final DateTime createdAt;

  Student({
    required this.id,
    required this.studentId,
    required this.fullName,
    required this.gender,
    required this.grade,
    required this.createdAt,
  });

  factory Student.fromJson(Map<String, dynamic> json) => Student(
        id: json["id"],
        studentId: json["student_id"],
        fullName: json["full_name"],
        gender: json["gender"],
        grade: json["grade"],
        createdAt: DateTime.parse(json["created_at"]),
      );

  Map<String, dynamic> toJson() => {
        "id": id,
        "student_id": studentId,
        "full_name": fullName,
        "gender": gender,
        "grade": grade,
        "created_at": createdAt.toIso8601String(),
      };
}
`;

export const FLUTTER_APP_CODE = `import 'dart:async';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'models/student.dart';

void main() => runApp(const StudentCrudApp());

class StudentApiService {
  // Replace with your machine IP or hosted API URL
  static const String baseUrl = 'http://10.0.2.2/api/students.php';

  static Stream<List<Student>> getStudentsStream() async* {
    while (true) {
      yield await fetchStudents();
      await Future.delayed(const Duration(seconds: 3));
    }
  }

  static Future<List<Student>> fetchStudents() async {
    final res = await http.get(Uri.parse(baseUrl));
    if (res.statusCode == 200) {
      return studentFromJson(res.body);
    }
    throw Exception('Failed to load students');
  }

  static Future<void> addStudent({
    required String studentId,
    required String fullName,
    required String gender,
    required String grade,
  }) async {
    final res = await http.post(
      Uri.parse(baseUrl),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'student_id': studentId,
        'full_name': fullName,
        'gender': gender,
        'grade': grade,
      }),
    );
    if (res.statusCode != 201 && res.statusCode != 200) {
      throw Exception('Failed to add student');
    }
  }

  static Future<void> updateStudent({
    required int id,
    required String studentId,
    required String fullName,
    required String gender,
    required String grade,
  }) async {
    final res = await http.put(
      Uri.parse('$baseUrl?id=$id'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'student_id': studentId,
        'full_name': fullName,
        'gender': gender,
        'grade': grade,
      }),
    );
    if (res.statusCode != 200) {
      throw Exception('Failed to update student');
    }
  }

  static Future<void> deleteStudent(int id) async {
    final res = await http.delete(Uri.parse('$baseUrl?id=$id'));
    if (res.statusCode != 200) {
      throw Exception('Failed to delete student');
    }
  }
}

class StudentCrudApp extends StatelessWidget {
  const StudentCrudApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Students',
      theme: ThemeData(
        colorSchemeSeed: const Color(0xFF0D63D6),
        useMaterial3: true,
      ),
      home: const StudentsScreen(),
    );
  }
}

class StudentsScreen extends StatefulWidget {
  const StudentsScreen({super.key});

  @override
  State<StudentsScreen> createState() => _StudentsScreenState();
}

class _StudentsScreenState extends State<StudentsScreen> {
  String _query = '';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF0D63D6),
        foregroundColor: Colors.white,
        title: const Text('Students'),
        actions: [
          IconButton(
            icon: const Icon(Icons.add_circle_outline),
            onPressed: () async {
              await Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => const StudentFormScreen()),
              );
              setState(() {});
            },
          ),
        ],
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(12),
            child: TextField(
              decoration: const InputDecoration(
                hintText: 'Search students...',
                prefixIcon: Icon(Icons.search),
                border: OutlineInputBorder(),
              ),
              onChanged: (v) => setState(() => _query = v.toLowerCase()),
            ),
          ),
          Expanded(
            child: StreamBuilder<List<Student>>(
              stream: StudentApiService.getStudentsStream(),
              builder: (context, snapshot) {
                if (!snapshot.hasData) {
                  return const Center(child: CircularProgressIndicator());
                }
                final items = snapshot.data!.where((s) {
                  return s.fullName.toLowerCase().contains(_query) ||
                      s.studentId.toLowerCase().contains(_query);
                }).toList();

                return ListView.builder(
                  itemCount: items.length,
                  itemBuilder: (context, index) {
                    final s = items[index];
                    return Card(
                      margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      child: ListTile(
                        leading: CircleAvatar(
                          child: Text(s.fullName[0]),
                        ),
                        title: Text('\${s.studentId} - \${s.fullName}'),
                        subtitle: Text('Grade: \${s.grade}'),
                        trailing: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            IconButton(
                              icon: const Icon(Icons.edit),
                              onPressed: () async {
                                await Navigator.push(
                                  context,
                                  MaterialPageRoute(
                                    builder: (_) => StudentFormScreen(student: s),
                                  ),
                                );
                                setState(() {});
                              },
                            ),
                            IconButton(
                              icon: const Icon(Icons.delete, color: Colors.red),
                              onPressed: () async {
                                await StudentApiService.deleteStudent(s.id);
                                setState(() {});
                              },
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

class StudentFormScreen extends StatefulWidget {
  final Student? student;
  const StudentFormScreen({super.key, this.student});

  @override
  State<StudentFormScreen> createState() => _StudentFormScreenState();
}

class _StudentFormScreenState extends State<StudentFormScreen> {
  final _idCtrl = TextEditingController();
  final _nameCtrl = TextEditingController();
  String _gender = 'Male';
  String _grade = '1st Year';

  @override
  void initState() {
    super.initState();
    if (widget.student != null) {
      _idCtrl.text = widget.student!.studentId;
      _nameCtrl.text = widget.student!.fullName;
      _gender = widget.student!.gender;
      _grade = widget.student!.grade;
    }
  }

  Future<void> _submit() async {
    if (widget.student == null) {
      await StudentApiService.addStudent(
        studentId: _idCtrl.text.trim(),
        fullName: _nameCtrl.text.trim(),
        gender: _gender,
        grade: _grade,
      );
    } else {
      await StudentApiService.updateStudent(
        id: widget.student!.id,
        studentId: _idCtrl.text.trim(),
        fullName: _nameCtrl.text.trim(),
        gender: _gender,
        grade: _grade,
      );
    }
    if (mounted) Navigator.pop(context);
  }

  @override
  Widget build(BuildContext context) {
    final isEdit = widget.student != null;
    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF0D63D6),
        foregroundColor: Colors.white,
        title: Text(isEdit ? 'Edit Student' : 'Add Student'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            TextField(
              controller: _idCtrl,
              decoration: const InputDecoration(
                labelText: 'Student ID',
                prefixIcon: Icon(Icons.badge_outlined),
              ),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _nameCtrl,
              decoration: const InputDecoration(
                labelText: 'Full Name',
                prefixIcon: Icon(Icons.person_outline),
              ),
            ),
            const SizedBox(height: 12),
            DropdownButtonFormField<String>(
              value: _gender,
              decoration: const InputDecoration(labelText: 'Gender'),
              items: ['Male', 'Female']
                  .map((g) => DropdownMenuItem(value: g, child: Text(g)))
                  .toList(),
              onChanged: (v) => setState(() => _gender = v ?? 'Male'),
            ),
            const SizedBox(height: 12),
            DropdownButtonFormField<String>(
              value: _grade,
              decoration: const InputDecoration(labelText: 'Grade / Year'),
              items: ['1st Year', '2nd Year', '3rd Year', '4th Year']
                  .map((y) => DropdownMenuItem(value: y, child: Text(y)))
                  .toList(),
              onChanged: (v) => setState(() => _grade = v ?? '1st Year'),
            ),
            const Spacer(),
            SizedBox(
              width: double.infinity,
              height: 48,
              child: FilledButton.icon(
                style: FilledButton.styleFrom(backgroundColor: const Color(0xFF0D63D6)),
                onPressed: _submit,
                icon: Icon(isEdit ? Icons.edit : Icons.save),
                label: Text(isEdit ? 'Update' : 'Save'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
`;

export const PUBSPEC_YAML = `name: student_crud_app
description: Student Management CRUD Flutter application connecting to PHP & MySQL REST API.
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.3.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  http: ^1.2.2
  cupertino_icons: ^1.0.8

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^4.0.0

flutter:
  uses-material-design: true
`;

export const ANDROID_MANIFEST_XML = `<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:label="Students"
        android:name="\${applicationName}"
        android:icon="@mipmap/ic_launcher"
        android:usesCleartextTraffic="true">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:taskAffinity=""
            android:theme="@style/LaunchTheme"
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|smallestScreenSize|locale|layoutDirection|fontScale|screenLayout|density|uiMode"
            android:hardwareAccelerated="true"
            android:windowSoftInputMode="adjustResize">
            <meta-data
                android:name="io.flutter.embedding.android.NormalTheme"
                android:resource="@style/NormalTheme" />
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
        <meta-data
            android:name="flutterEmbedding"
            android:value="2" />
    </application>
</manifest>
`;

const MAIN_ACTIVITY_KT = `package com.example.student_crud_app

import io.flutter.embedding.android.FlutterActivity

class MainActivity : FlutterActivity()
`;

const APP_BUILD_GRADLE = `plugins {
    id "com.android.application"
    id "kotlin-android"
    id "dev.flutter.flutter-gradle-plugin"
}

android {
    namespace = "com.example.student_crud_app"
    compileSdk = flutter.compileSdkVersion
    ndkVersion = flutter.ndkVersion

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_1_8
        targetCompatibility = JavaVersion.VERSION_1_8
    }

    kotlinOptions {
        jvmTarget = "1.8"
    }

    defaultConfig {
        applicationId = "com.example.student_crud_app"
        minSdk = flutter.minSdkVersion
        targetSdk = flutter.targetSdkVersion
        versionCode = flutter.versionCode
        versionName = flutter.versionName
    }

    buildTypes {
        release {
            signingConfig = signingConfigs.debug
        }
    }
}

flutter {
    source = "../.."
}
`;

const ROOT_BUILD_GRADLE = `allprojects {
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.buildDir = "../build"
subprojects {
    project.buildDir = "\${rootProject.buildDir}/\${project.name}"
}
subprojects {
    project.evaluationDependsOn(":app")
}

tasks.register("clean", Delete) {
    delete rootProject.buildDir
}
`;

const SETTINGS_GRADLE = `pluginManagement {
    def flutterSdkPath = {
        def properties = new Properties()
        file("local.properties").withInputStream { properties.load(it) }
        def flutterSdkPath = properties.getProperty("flutter.sdk")
        assert flutterSdkPath != null, "flutter.sdk not set in local.properties"
        return flutterSdkPath
    }()

    includeBuild("\$flutterSdkPath/packages/flutter_tools/gradle")

    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

plugins {
    id "dev.flutter.flutter-plugin-loader" version "1.0.0"
    id "com.android.application" version "8.1.0" apply false
    id "org.jetbrains.kotlin.android" version "1.8.22" apply false
}

include ":app"
`;

const GRADLE_PROPERTIES = `org.gradle.jvmargs=-Xmx4G -XX:MaxMetaspaceSize=2G -XX:+HeapDumpOnOutOfMemoryError
android.useAndroidX=true
android.enableJetifier=true
`;

export const ANDROID_PROJECT_ENTRIES = [
  { path: 'flutter_student_app/pubspec.yaml', content: PUBSPEC_YAML },
  { path: 'flutter_student_app/lib/models/student.dart', content: DART_MODEL_CODE },
  { path: 'flutter_student_app/lib/main.dart', content: FLUTTER_APP_CODE },
  { path: 'flutter_student_app/android/app/src/main/AndroidManifest.xml', content: ANDROID_MANIFEST_XML },
  { path: 'flutter_student_app/android/app/src/main/kotlin/com/example/student_crud_app/MainActivity.kt', content: MAIN_ACTIVITY_KT },
  { path: 'flutter_student_app/android/app/build.gradle', content: APP_BUILD_GRADLE },
  { path: 'flutter_student_app/android/build.gradle', content: ROOT_BUILD_GRADLE },
  { path: 'flutter_student_app/android/settings.gradle', content: SETTINGS_GRADLE },
  { path: 'flutter_student_app/android/gradle.properties', content: GRADLE_PROPERTIES },
  { path: 'flutter_student_app/api/students.php', content: PHP_API_CODE },
  { path: 'flutter_student_app/database.sql', content: SQL_SCHEMA_CODE },
];

export const DELIVERABLE_FILES: DeliverableFile[] = [
  {
    id: 'sql',
    filename: 'database.sql',
    language: 'sql',
    description: 'MySQL database script creating university_db and the students table with seed records.',
    content: SQL_SCHEMA_CODE,
  },
  {
    id: 'php',
    filename: 'api/students.php',
    language: 'php',
    description: 'PHP PDO REST API supporting GET, GET ?id=1, POST, PUT ?id=1, and DELETE ?id=1.',
    content: PHP_API_CODE,
  },
  {
    id: 'dart_model',
    filename: 'lib/models/student.dart',
    language: 'dart',
    description: 'Quicktype-generated Dart model class mapping JSON keys to typed fields.',
    content: DART_MODEL_CODE,
  },
  {
    id: 'flutter_main',
    filename: 'lib/main.dart',
    language: 'dart',
    description: 'Complete Flutter application using StreamBuilder and full CRUD screens.',
    content: FLUTTER_APP_CODE,
  },
];

function toCamelCase(key: string): string {
  return key.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());
}

function inferDartType(key: string, value: unknown): string {
  if (typeof value === 'number') {
    return Number.isInteger(value) ? 'int' : 'double';
  }
  if (typeof value === 'boolean') return 'bool';
  if (typeof value === 'string') {
    if (key.includes('at') && /^\d{4}-\d{2}-\d{2}/.test(value)) {
      return 'DateTime';
    }
    return 'String';
  }
  return 'dynamic';
}

export function generateQuicktypeDartFromJson(rawJson: string): string {
  try {
    const parsed = JSON.parse(rawJson);
    const sample = Array.isArray(parsed) ? parsed[0] : parsed;
    if (!sample || typeof sample !== 'object') {
      return '// Provide a JSON object or non-empty array of student objects to generate Dart code.';
    }
    const entries = Object.entries(sample as Record<string, unknown>);
    if (entries.length === 0) {
      return '// Empty JSON object cannot generate fields.';
    }

    const fields = entries.map(([key, val]) => {
      const dartType = inferDartType(key, val);
      const propName = toCamelCase(key);
      return { key, propName, dartType };
    });

    const isArray = Array.isArray(parsed);

    const header = isArray
      ? `import 'dart:convert';\n\nList<Student> studentFromJson(String str) =>\n    List<Student>.from(json.decode(str).map((x) => Student.fromJson(x)));\n\nString studentToJson(List<Student> data) =>\n    json.encode(List<dynamic>.from(data.map((x) => x.toJson())));\n\n`
      : `import 'dart:convert';\n\nStudent studentFromJson(String str) => Student.fromJson(json.decode(str));\n\nString studentToJson(Student data) => json.encode(data.toJson());\n\n`;

    const fieldDecls = fields
      .map((f) => `  final ${f.dartType} ${f.propName};`)
      .join('\n');

    const ctorParams = fields
      .map((f) => `    required this.${f.propName},`)
      .join('\n');

    const fromJsonLines = fields
      .map((f) =>
        f.dartType === 'DateTime'
          ? `        ${f.propName}: DateTime.parse(json["${f.key}"]),`
          : `        ${f.propName}: json["${f.key}"],`
      )
      .join('\n');

    const toJsonLines = fields
      .map((f) =>
        f.dartType === 'DateTime'
          ? `        "${f.key}": ${f.propName}.toIso8601String(),`
          : `        "${f.key}": ${f.propName},`
      )
      .join('\n');

    return `${header}class Student {\n${fieldDecls}\n\n  Student({\n${ctorParams}\n  });\n\n  factory Student.fromJson(Map<String, dynamic> json) => Student(\n${fromJsonLines}\n  );\n\n  Map<String, dynamic> toJson() => {\n${toJsonLines}\n  };\n}`;
  } catch {
    return '// Invalid JSON payload — run a valid GET request first.';
  }
}
