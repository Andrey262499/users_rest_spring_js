package ru.kata.spring.boot_security.demo.model;

import java.util.List;

public record UserDto(Integer id, String name, String email, List<RoleDto> roles) {

    public static UserDto toDto(User u) {
        var roles = u.getRoles() == null ? List.<RoleDto>of() :
                u.getRoles().stream().map(r -> new RoleDto(r.getId(), r.getName())).toList();
        return new UserDto(u.getId(), u.getName(), u.getEmail(), roles);
    }
}