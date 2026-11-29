
package com.campus.lostfound.maintenance;

import java.io.Console;
import java.util.Arrays;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.campus.lostfound.model.User;
import com.campus.lostfound.repository.UserRepository;

@Configuration
public class AdminPasswordReset {

    @Bean
    @ConditionalOnProperty(
        name = "app.admin-password-reset.enabled",
        havingValue = "true"
    )
    CommandLineRunner resetAdminPassword(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {
            Console console = System.console();

            if (console == null) {
                throw new IllegalStateException(
                    "Terminal password prompt unavailable."
                );
            }

            User admin = userRepository.findByEmail("admin@campus.com")
                    .orElseThrow(() -> new IllegalStateException(
                        "Admin account not found."
                    ));

            if (!"ADMIN".equals(admin.getRole().toString())) {
                throw new IllegalStateException(
                    "Account is not an ADMIN."
                );
            }

            char[] first = console.readPassword(
                "Enter your new admin password (minimum 12 characters): "
            );

            char[] second = console.readPassword(
                "Enter the same password again: "
            );

            try {
                if (first == null || second == null || first.length < 12) {
                    throw new IllegalArgumentException(
                        "Password must contain at least 12 characters."
                    );
                }

                if (!Arrays.equals(first, second)) {
                    throw new IllegalArgumentException(
                        "Passwords do not match."
                    );
                }

                admin.setPassword(
                    passwordEncoder.encode(new String(first))
                );

                userRepository.save(admin);

                console.printf(
                    "%nAdmin password reset successfully.%n"
                );

            } finally {
                if (first != null) Arrays.fill(first, '\0');
                if (second != null) Arrays.fill(second, '\0');
            }
        };
    }
}
