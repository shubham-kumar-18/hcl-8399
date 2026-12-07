package org.abes.flyway;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class mycontroller {
    @PostMapping("/")
    public String sayHello(){
        return "Hello World";
    }
}
