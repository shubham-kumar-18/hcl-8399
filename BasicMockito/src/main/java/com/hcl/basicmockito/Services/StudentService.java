package com.hcl.basicmockito.Services;

import com.hcl.basicmockito.Entity.Student;
import com.hcl.basicmockito.Repository.StudentRepository;

public class StudentService {
    public StudentRepository repo;
    public StudentService(StudentRepository repo) {
        this.repo = repo;
    }
    public Student save(Student student)
    {
        if(repo.existsByEmail(student.getEmail()).isPresent())
        {
            throw new RuntimeException("Email already exists");
        }
        return repo.save(student);

    }
}
