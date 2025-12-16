package ru.kata.spring.boot_security.demo.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import ru.kata.spring.boot_security.demo.model.Role;
import ru.kata.spring.boot_security.demo.model.RoleDto;
import ru.kata.spring.boot_security.demo.model.User;
import ru.kata.spring.boot_security.demo.model.UserDto;
import ru.kata.spring.boot_security.demo.model.UserRequest;
import ru.kata.spring.boot_security.demo.service.RoleService;
import ru.kata.spring.boot_security.demo.service.UserService;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/admin")
public class AdminRestController {

    private final UserService userService;
    private final RoleService roleService;

    public AdminRestController(UserService userService, RoleService roleService) {
        this.userService = userService;
        this.roleService = roleService;
    }

    @GetMapping("/roles")
    public List<RoleDto> roles() {
        return roleService.findAll().stream()
                          .map(r -> new RoleDto(r.getId(), r.getName()))
                          .toList();
    }

    @GetMapping("/users")
    public List<UserDto> users() {
        return userService.findAll().stream().map(UserDto::toDto).toList();
    }

    @PostMapping("/users")
    public UserDto create(@RequestBody UserRequest req) {
        User u = new User();
        apply(u, req, true);
        userService.save(u);
        return UserDto.toDto(u);
    }

    @PutMapping("/users/{id}")
    public UserDto update(@PathVariable Integer id, @RequestBody UserRequest req) {
        User existing = userService.findById(id);

        if (existing == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found: " + id);
        }

        apply(existing, req, false);
        userService.update(existing);
        return UserDto.toDto(existing);
    }

    @ResponseStatus(HttpStatus.NO_CONTENT)
    @DeleteMapping("/users/{id}")
    public void delete(@PathVariable Integer id) {
        userService.delete(id);
    }

    private void apply(User u, UserRequest req, boolean isCreate) {
        u.setName(req.name());
        u.setEmail(req.email());

        if (isCreate) {
            u.setPassword(req.password());
        } else if (req.password() != null && !req.password().isBlank()) {
            u.setPassword(req.password());
        }

        Set<Role> roles = new LinkedHashSet<>();

        if (req.roleIds() != null) {
            for (Long rid : req.roleIds()) {
                Role r = roleService.findById(rid);

                if (r == null) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role not found: " + rid);
                }

                roles.add(r);
            }
        }

        u.setRoles(roles);
    }
}
