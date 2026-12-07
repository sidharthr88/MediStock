
package com.medistock.backend.config;

import com.medistock.backend.entity.User;
import com.medistock.backend.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.security.crypto.password.PasswordEncoder;

@Component
public class DemoAccountInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${demo.account.password:}")
    private String demoPassword;

    public DemoAccountInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        if (demoPassword == null || demoPassword.isBlank()) {
            System.out.println(
                "Demo account skipped: DEMO_ACCOUNT_PASSWORD is not configured."
            );
            return;
        }

        if (userRepository.existsByUsername("demo_pharmacist")) {
            System.out.println("Demo pharmacist account already exists.");
            return;
        }

        if (userRepository.existsByEmail("demo@medistock.com")) {
            System.out.println(
                "Demo account skipped: email is already registered."
            );
            return;
        }

        User user = new User();
        user.setUsername("demo_pharmacist");
        user.setEmail("demo@medistock.com");
        user.setPassword(passwordEncoder.encode(demoPassword));

        userRepository.save(user);

        System.out.println("Demo pharmacist account created successfully.");
    }
}
