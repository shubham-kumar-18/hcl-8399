package com.hcl.basicmockito;

import com.hcl.basicmockito.Entity.Student;
import com.hcl.basicmockito.Repository.StudentRepository;
import com.hcl.basicmockito.Services.StudentService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.test.context.SpringBootTest;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

@SpringBootTest
@ExtendWith(MockitoExtension.class)
class BasicMockitoApplicationTests {
    @Mock
    StudentRepository repo;

    @InjectMocks
    StudentService service;


    @Test
    void contextLoads() {
    }
    @Test
    public void testAddEmp(){
        Student student = new Student("Shubham",20,"shubham@gmail.com");
        when(repo.existsByEmail("shubham@gmail.com"))
                .thenReturn(Optional.empty());

        when(repo.save(student)).thenReturn(student);

        Student result = service.save(student);

         
        assertEquals(20, result.getAge());
        assertEquals("Shubham", result.getName());
        assertEquals("shubham@gmail.com", result.getEmail());


    }

}
