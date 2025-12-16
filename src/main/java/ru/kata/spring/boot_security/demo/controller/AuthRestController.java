package ru.kata.spring.boot_security.demo.controller;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Set;
import java.util.stream.Collectors;

@RestController
public class AuthRestController {

    public record AuthInfoDto(String username, Set<String> authorities) {}

    @GetMapping("/api/auth/me")
    public AuthInfoDto me(Authentication authentication) {
        var auths = authentication.getAuthorities()
                                  .stream()
                                  .map(GrantedAuthority::getAuthority)
                                  .collect(Collectors.toSet());
        return new AuthInfoDto(authentication.getName(), auths);
    }
}
