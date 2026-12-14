package com.stocksmart.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.util.matcher.RequestMatcher;

@Configuration
public class SecurityConfig {

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        RequestMatcher apiRequestMatcher =
                request -> request.getServletPath().startsWith("/api/");

        return http.csrf(
                        csrf ->
                                csrf.csrfTokenRepository(
                                        CookieCsrfTokenRepository.withHttpOnlyFalse()))
                .authorizeHttpRequests(
                        auth ->
                                auth.requestMatchers(
                                                "/",
                                                "/login",
                                                "/register",
                                                "/app/**",
                                                "/api/auth/csrf",
                                                "/api/auth/register",
                                                "/favicon.ico")
                                        .permitAll()
                                        .requestMatchers("/api/**")
                                        .authenticated()
                                        .anyRequest()
                                        .authenticated())
                .exceptionHandling(
                        exceptions ->
                                exceptions.defaultAuthenticationEntryPointFor(
                                        new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED),
                                        apiRequestMatcher))
                .formLogin(
                        form ->
                                form.loginPage("/app/login")
                                        .loginProcessingUrl("/login")
                                        .defaultSuccessUrl("/app/dashboard", true)
                                        .failureUrl("/app/login?error")
                                        .permitAll())
                .logout(
                        logout ->
                                logout.logoutSuccessUrl("/app/login?logout").permitAll())
                .build();
    }
}
