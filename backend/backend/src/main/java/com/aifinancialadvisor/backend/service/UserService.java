
package com.aifinancialadvisor.backend.service;

import com.aifinancialadvisor.backend.entity.User;
import com.aifinancialadvisor.backend.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder =
            new BCryptPasswordEncoder();

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User registerUser(User user) {

        user.setEmail(user.getEmail().trim());

        user.setPassword(
                passwordEncoder.encode(user.getPassword())
        );

        return userRepository.save(user);
    }

    public Optional<User> loginUser(String email, String password) {

        if (email == null || password == null) {
            return Optional.empty();
        }

        email = email.trim();

        Optional<User> user =
                userRepository.findByEmailIgnoreCase(email);

        if (user.isPresent()
                && passwordEncoder.matches(
                        password,
                        user.get().getPassword()
                )) {
            return user;
        }

        return Optional.empty();
    }
}
