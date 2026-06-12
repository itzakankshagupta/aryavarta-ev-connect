package com.aryavarta.evconnect.service;

import com.aryavarta.evconnect.dto.LoginDto;
import com.aryavarta.evconnect.dto.SignupDto;
import com.aryavarta.evconnect.entity.User;

public interface UserService {

    User registerUser(SignupDto signupDto);

    User loginUser(LoginDto loginDto);

    User updateUserProfile(Long userId, SignupDto signupDto);

    User getUserById(Long userId);

    boolean isProfileComplete(Long userId);

    void checkAndResetCancellationWindow(Long userId);

    boolean verifyUserBookingStatus(Long userId);

    void clearUserPenaltyDebt(Long userId, double paymentAmount);
}