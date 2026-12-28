
package com.example.student_management.student;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.web.server.ResponseStatusException;
import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentRepository repository;

    public StudentController(StudentRepository repository) {
        this.repository = repository;
    }

    // CREATE student
    @PostMapping
    public ResponseEntity<Student> addStudent(
            @Valid @RequestBody Student student) {

        Student saved = repository.save(student);

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // READ all students
    @GetMapping
    public List<Student> getAllStudents() {
        return repository.findAll();
    }

    // READ student by ID
    @GetMapping("/{id}")
    public Student getStudent(@PathVariable Long id) {

        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Student not found"
            ));
    }

    // UPDATE student
    @PutMapping("/{id}")
    public Student updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody Student updatedStudent) {

        Student student = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Student not found"
            ));

        student.setFullName(updatedStudent.getFullName());
        student.setEmail(updatedStudent.getEmail());
        student.setCourse(updatedStudent.getCourse());
        student.setAge(updatedStudent.getAge());

        return repository.save(student);
    }

    // DELETE student
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {

        if (!repository.existsById(id)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Student not found"
            );
        }

        repository.deleteById(id);

        return ResponseEntity.noContent().build();
    }

    // SEARCH students
    @GetMapping("/search")
    public List<Student> searchStudents(
            @RequestParam String keyword) {

        return repository
            .findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
                keyword, keyword
            );
    }
}