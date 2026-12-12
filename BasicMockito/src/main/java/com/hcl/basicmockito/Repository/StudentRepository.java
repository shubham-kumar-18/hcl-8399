package com.hcl.basicmockito.Repository;

import com.hcl.basicmockito.Entity.Student;

import java.util.Optional;

public interface StudentRepository {
    Student save(Student student);
    Optional <Student> existsByEmail(String email);
    boolean delete(String email);
}
