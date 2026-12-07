package org.abes.hrmsapigateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.server.EnableEurekaServer;

@SpringBootApplication
@EnableEurekaServer
public class HrmsapigatewayApplication {

    public static void main(String[] args) {

        SpringApplication.run(HrmsapigatewayApplication.class, args);
        System.out.println("HrmsapigatewayApplication started");
    }

}
