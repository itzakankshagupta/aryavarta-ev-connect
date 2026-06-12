package com.aryavarta.evconnect.dto;

public class SignupDto {

    private String fullName;
    private String username;
    private String email;
    private String password;
    private String phoneNumber;
    private String carModel;
    private String vehicleRegistrationNumber;
    private String preferredChargerType;

    public SignupDto() {
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getCarModel() {
        return carModel;
    }

    public void setCarModel(String carModel) {
        this.carModel = carModel;
    }

    public String getVehicleRegistrationNumber() {
        return vehicleRegistrationNumber;
    }

    public void setVehicleRegistrationNumber(String vehicleRegistrationNumber) {
        this.vehicleRegistrationNumber = vehicleRegistrationNumber;
    }

    public String getPreferredChargerType() {
        return preferredChargerType;
    }

    public void setPreferredChargerType(String preferredChargerType) {
        this.preferredChargerType = preferredChargerType;
    }
}