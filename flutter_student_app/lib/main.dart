import 'dart:async';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'models/student.dart';

void main() => runApp(const StudentCrudApp());

class StudentApiService {
  // Android Emulator -> localhost:3000 (Node/Express backend)
  // For XAMPP/Apache on localhost port 80, change to: 'http://10.0.2.2/api/students.php'
  static const String baseUrl = 'http://10.0.2.2:3000/api/students.php';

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
    throw Exception('Failed to load students (${res.statusCode})');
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
      throw Exception('Failed to add student: ${res.body}');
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
      throw Exception('Failed to update student: ${res.body}');
    }
  }

  static Future<void> deleteStudent(int id) async {
    final res = await http.delete(Uri.parse('$baseUrl?id=$id'));
    if (res.statusCode != 200) {
      throw Exception('Failed to delete student: ${res.body}');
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
        scaffoldBackgroundColor: const Color(0xFFF1F5F9),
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
              decoration: InputDecoration(
                hintText: 'Search students...',
                prefixIcon: const Icon(Icons.search),
                filled: true,
                fillColor: Colors.white,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(10),
                ),
              ),
              onChanged: (v) => setState(() => _query = v.toLowerCase()),
            ),
          ),
          Expanded(
            child: StreamBuilder<List<Student>>(
              stream: StudentApiService.getStudentsStream(),
              builder: (context, snapshot) {
                if (snapshot.hasError) {
                  return Center(
                    child: Padding(
                      padding: const EdgeInsets.all(20),
                      child: Text(
                        'API Error: ${snapshot.error}',
                        textAlign: TextAlign.center,
                      ),
                    ),
                  );
                }
                if (!snapshot.hasData) {
                  return const Center(child: CircularProgressIndicator());
                }

                final items = snapshot.data!.where((s) {
                  return s.fullName.toLowerCase().contains(_query) ||
                      s.studentId.toLowerCase().contains(_query) ||
                      s.grade.toLowerCase().contains(_query);
                }).toList();

                if (items.isEmpty) {
                  return const Center(child: Text('No students found.'));
                }

                return ListView.builder(
                  itemCount: items.length,
                  itemBuilder: (context, index) {
                    final s = items[index];
                    return Card(
                      margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      color: Colors.white,
                      child: ListTile(
                        leading: CircleAvatar(
                          backgroundColor: s.gender == 'Female'
                              ? const Color(0xFFFDE68A)
                              : const Color(0xFFCBD5E1),
                          child: Text(
                            s.fullName.isNotEmpty ? s.fullName[0].toUpperCase() : 'S',
                            style: const TextStyle(color: Color(0xFF0F172A)),
                          ),
                        ),
                        title: Text(
                          '${s.studentId} – ${s.fullName}',
                          style: const TextStyle(fontWeight: FontWeight.w600),
                        ),
                        subtitle: Text('Grade: ${s.grade}'),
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
  bool _saving = false;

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
    if (_idCtrl.text.trim().isEmpty || _nameCtrl.text.trim().isEmpty) return;
    setState(() => _saving = true);
    try {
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
    } finally {
      if (mounted) setState(() => _saving = false);
    }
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
                filled: true,
                fillColor: Colors.white,
              ),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _nameCtrl,
              decoration: const InputDecoration(
                labelText: 'Full Name',
                prefixIcon: Icon(Icons.person_outline),
                filled: true,
                fillColor: Colors.white,
              ),
            ),
            const SizedBox(height: 12),
            DropdownButtonFormField<String>(
              value: _gender,
              decoration: const InputDecoration(
                labelText: 'Gender',
                filled: true,
                fillColor: Colors.white,
              ),
              items: ['Male', 'Female']
                  .map((g) => DropdownMenuItem(value: g, child: Text(g)))
                  .toList(),
              onChanged: (v) => setState(() => _gender = v ?? 'Male'),
            ),
            const SizedBox(height: 12),
            DropdownButtonFormField<String>(
              value: _grade,
              decoration: const InputDecoration(
                labelText: 'Grade / Year',
                filled: true,
                fillColor: Colors.white,
              ),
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
                style: FilledButton.styleFrom(
                  backgroundColor: const Color(0xFF0D63D6),
                ),
                onPressed: _saving ? null : _submit,
                icon: Icon(isEdit ? Icons.edit : Icons.save),
                label: Text(_saving ? 'Saving...' : (isEdit ? 'Update' : 'Save')),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
