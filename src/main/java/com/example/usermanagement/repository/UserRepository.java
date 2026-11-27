package com.example.usermanagement.repository;

import com.example.usermanagement.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

/**
 * Spring Data JPA Repository for User entity operations against MySQL.
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    /**
     * Find user by unique email address.
     */
    Optional<User> findByEmail(String email);

    /**
     * Check if a user with the given email already exists.
     */
    boolean existsByEmail(String email);

    /**
     * Check if another user with the given email exists (excluding the given user ID for updates).
     */
    boolean existsByEmailAndIdNot(String email, Long id);
}
