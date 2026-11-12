package com.campus.lostfound.maintenance;

import com.campus.lostfound.model.User;
import com.campus.lostfound.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.io.Console;
import java.util.Arrays;

@Configuration
public class AdminPasswordReset {

    @Bean
    CommandLineRunner resetAdminPassword(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {
            Console console = System.console();

            if (console == null) {
                throw new IllegalStateException(
                    "Terminal password prompt unavailable. No changes made."
                );
            }

            User admin = userRepository.findByEmail("admin@campus.com")
                    .orElseThrow(() -> new IllegalStateException(
                        "Admin account not found."
                    ));

            if (!"ADMIN".equals(admin.getRole().toString())) {
                throw new IllegalStateException(
                    "Account is not an ADMIN. No changes made."
                );
            }

            char[] first = console.readPassword(
                    "Enter your new admin password (minimum 12 characters): "
            );
            char[] second = console.readPassword(
                    "Enter the same password again: "
            );

            try {
                if (first.length < 12) {
                    throw new IllegalArgumentException(
                        "Password must contain at least 12 characters."
                    );
                }

                if (!Arrays.equals(first, second)) {
                    throw new IllegalArgumentException(
                        "Passwords do not match."
                    );
                }

                String rawPassword = new String(first);
                admin.setPassword(passwordEncoder.encode(rawPassword));
                userRepository.save(admin);

                console.printf(
                    "%nAdmin password reset successfully for admin@campus.com.%n"
                );
            } finally {
                Arrays.fill(first, '\0');
                Arrays.fill(second, '\0');
            }
        };
    }
}
