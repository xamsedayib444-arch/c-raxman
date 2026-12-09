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
        id: json["id"] is int ? json["id"] : int.parse(json["id"].toString()),
        studentId: json["student_id"].toString(),
        fullName: json["full_name"].toString(),
        gender: json["gender"].toString(),
        grade: json["grade"].toString(),
        createdAt: DateTime.tryParse(json["created_at"].toString()) ?? DateTime.now(),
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
