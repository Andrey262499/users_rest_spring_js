package ru.kata.spring.boot_security.demo.model;

import java.util.List;

public record UserRequest(String name, String email, String password, List<Long> roleIds) { }