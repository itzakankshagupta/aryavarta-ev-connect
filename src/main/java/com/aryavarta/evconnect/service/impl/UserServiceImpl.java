package com.aryavarta.evconnect.service.impl;

import com.aryavarta.evconnect.dto.LoginDto;
import com.aryavarta.evconnect.dto.SignupDto;
import com.aryavarta.evconnect.entity.History;
import com.aryavarta.evconnect.entity.User;
import com.aryavarta.evconnect.repository.HistoryRepository;
import com.aryavarta.evconnect.repository.UserRepository;
import com.aryavarta.evconnect.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private HistoryRepository historyRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public User registerUser(SignupDto signupDto) {
        if (signupDto.getEmail() == null || signupDto.getEmail().trim().isEmpty()) {
            throw new RuntimeException("Email is required");
        }

        if (signupDto.getUsername() == null || signupDto.getUsername().trim().isEmpty()) {
            throw new RuntimeException("Username is required");
        }

        if (signupDto.getPassword() == null || signupDto.getPassword().trim().isEmpty()) {
            throw new RuntimeException("Password is required");
        }

        if (signupDto.getPhoneNumber() == null || signupDto.getPhoneNumber().trim().isEmpty()) {
            throw new RuntimeException("Phone number is required");
        }

        if (userRepository.existsByEmail(signupDto.getEmail().trim())) {
            throw new RuntimeException("Email already exists");
        }

        if (userRepository.existsByUsername(signupDto.getUsername().trim())) {
            throw new RuntimeException("Username already exists");
        }

        if (userRepository.existsByPhoneNumber(signupDto.getPhoneNumber().trim())) {
            throw new RuntimeException("Phone number already exists");
        }

        User user = new User();
        user.setFullName(signupDto.getFullName() != null ? signupDto.getFullName().trim() : "");
        user.setUsername(signupDto.getUsername().trim());
        user.setEmail(signupDto.getEmail().trim());
        user.setPassword(passwordEncoder.encode(signupDto.getPassword().trim()));
        user.setPhoneNumber(signupDto.getPhoneNumber().trim());
        user.setCarModel(
                signupDto.getCarModel() != null ? signupDto.getCarModel().trim() : null
        );
        user.setVehicleRegistrationNumber(
                signupDto.getVehicleRegistrationNumber() != null
                        ? signupDto.getVehicleRegistrationNumber().trim()
                        : null
        );
        user.setPreferredChargerType(
                signupDto.getPreferredChargerType() != null
                        ? signupDto.getPreferredChargerType().trim()
                        : null
        );
        user.setCancellationCount(0);
        user.setBlocked(false);
        user.setPendingPenaltyFees(0.0);
        user.setCreatedAt(LocalDateTime.now());

        User savedUser = userRepository.save(user);

        saveHistory(savedUser, "User Signed Up: " + savedUser.getUsername());

        return savedUser;
    }

    @Override
    public User loginUser(LoginDto loginDto) {
        if (loginDto.getUsername() == null || loginDto.getUsername().trim().isEmpty()) {
            throw new RuntimeException("Username is required");
        }

        if (loginDto.getPassword() == null || loginDto.getPassword().trim().isEmpty()) {
            throw new RuntimeException("Password is required");
        }

        User user = userRepository.findByUsername(loginDto.getUsername().trim())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(loginDto.getPassword().trim(), user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        checkAndResetCancellationWindow(user.getId());

        saveHistory(user, "User Logged In: " + user.getUsername());

        return user;
    }

    @Override
    public User updateUserProfile(Long userId, SignupDto signupDto) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (signupDto.getUsername() != null && !signupDto.getUsername().trim().isEmpty()) {
            String newUsername = signupDto.getUsername().trim();

            Optional<User> existingUsernameUser = userRepository.findByUsername(newUsername);
            if (existingUsernameUser.isPresent() && !existingUsernameUser.get().getId().equals(userId)) {
                throw new RuntimeException("Username already exists");
            }

            user.setUsername(newUsername);
        }

        if (signupDto.getEmail() != null && !signupDto.getEmail().trim().isEmpty()) {
            String newEmail = signupDto.getEmail().trim();

            Optional<User> existingEmailUser = userRepository.findByEmail(newEmail);
            if (existingEmailUser.isPresent() && !existingEmailUser.get().getId().equals(userId)) {
                throw new RuntimeException("Email already exists");
            }

            user.setEmail(newEmail);
        }

        if (signupDto.getPhoneNumber() != null && !signupDto.getPhoneNumber().trim().isEmpty()) {
            String newPhoneNumber = signupDto.getPhoneNumber().trim();

            Optional<User> existingPhoneUser = userRepository.findByPhoneNumber(newPhoneNumber);
            if (existingPhoneUser.isPresent() && !existingPhoneUser.get().getId().equals(userId)) {
                throw new RuntimeException("Phone number already exists");
            }

            user.setPhoneNumber(newPhoneNumber);
        }

        if (signupDto.getFullName() != null && !signupDto.getFullName().trim().isEmpty()) {
            user.setFullName(signupDto.getFullName().trim());
        }

        if (signupDto.getCarModel() != null && !signupDto.getCarModel().trim().isEmpty()) {
            user.setCarModel(signupDto.getCarModel().trim());
        }

        if (signupDto.getVehicleRegistrationNumber() != null
                && !signupDto.getVehicleRegistrationNumber().trim().isEmpty()) {
            user.setVehicleRegistrationNumber(signupDto.getVehicleRegistrationNumber().trim());
        }

        if (signupDto.getPreferredChargerType() != null
                && !signupDto.getPreferredChargerType().trim().isEmpty()) {
            user.setPreferredChargerType(signupDto.getPreferredChargerType().trim());
        }

        if (signupDto.getPassword() != null && !signupDto.getPassword().trim().isEmpty()) {
            user.setPassword(passwordEncoder.encode(signupDto.getPassword().trim()));
        }

        User updatedUser = userRepository.save(user);

        saveHistory(updatedUser, "User Profile Updated: " + updatedUser.getUsername());

        return updatedUser;
    }

    @Override
    public User getUserById(Long userId) {
        checkAndResetCancellationWindow(userId);
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @Override
    public boolean isProfileComplete(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return user.getFullName() != null && !user.getFullName().trim().isEmpty()
                && user.getUsername() != null && !user.getUsername().trim().isEmpty()
                && user.getEmail() != null && !user.getEmail().trim().isEmpty()
                && user.getPhoneNumber() != null && !user.getPhoneNumber().trim().isEmpty()
                && user.getCarModel() != null && !user.getCarModel().trim().isEmpty()
                && user.getVehicleRegistrationNumber() != null
                && !user.getVehicleRegistrationNumber().trim().isEmpty()
                && user.getPreferredChargerType() != null
                && !user.getPreferredChargerType().trim().isEmpty();
    }

    @Override
    public void checkAndResetCancellationWindow(Long userId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user != null && user.getLastCancellationDate() != null) {
            if (user.getLastCancellationDate().isBefore(LocalDateTime.now().minusDays(1))) {
                user.setCancellationCount(0);
                user.setBlocked(false);
                userRepository.save(user);
                saveHistory(user, "Cancellation restrictions automatically reset after 24 hours of good behavior.");
            }
        }
    }

    @Override
    public boolean verifyUserBookingStatus(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        checkAndResetCancellationWindow(userId);
        return !user.isBlocked();
    }

    @Override
    public void clearUserPenaltyDebt(Long userId, double paymentAmount) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        double balancedFees = Math.max(0.0, user.getPendingPenaltyFees() - paymentAmount);
        user.setPendingPenaltyFees(balancedFees);

        if (balancedFees == 0.0 && user.getCancellationCount() <= 5) {
            user.setBlocked(false);
        }

        userRepository.save(user);
        saveHistory(user, "Paid cancellation penalty amount: ₹" + paymentAmount);
    }

    private void saveHistory(User user, String description) {
        History history = new History();
        history.setDescription(description);
        history.setCreatedAt(LocalDateTime.now());
        history.setUser(user);
        historyRepository.save(history);
    }
}