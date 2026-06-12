package com.aryavarta.evconnect.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "bookings")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "booking_reference", unique = true, nullable = false)
    private String bookingReference;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(optional = false)
    @JoinColumn(name = "charging_slot_id")
    private ChargingSlot chargingSlot;

    @Column(name = "station_name", nullable = false)
    private String stationName;

    @Column(name = "station_city")
    private String stationCity;

    @Column(name = "station_address")
    private String stationAddress;

    @Column(name = "charger_type", nullable = false)
    private String chargerType;

    @Column(name = "charger_power")
    private String chargerPower;

    @Column(name = "vehicle_model")
    private String vehicleModel;

    @Column(name = "vehicle_registration_number")
    private String vehicleRegistrationNumber;

    @Column(name = "booking_date", nullable = false)
    private LocalDate bookingDate;

    @Column(name = "slot_start_time", nullable = false)
    private LocalTime slotStartTime;

    @Column(name = "slot_end_time", nullable = false)
    private LocalTime slotEndTime;

    @Column(name = "booking_time", nullable = false)
    private LocalDateTime bookingTime;

    @Column(name = "duration_minutes", nullable = false)
    private Integer durationMinutes;

    @Column(name = "estimated_energy_kwh")
    private BigDecimal estimatedEnergyKwh;

    @Column(name = "actual_energy_kwh")
    private BigDecimal actualEnergyKwh;

    @Column(name = "base_connection_fee")
    private BigDecimal baseConnectionFee;

    @Column(name = "price_per_kwh")
    private BigDecimal pricePerKwh;

    @Column(name = "tou_multiplier")
    private BigDecimal touMultiplier;

    @Column(name = "parking_idle_fee")
    private BigDecimal parkingIdleFee;

    @Column(name = "tax_amount")
    private BigDecimal taxAmount;

    @Column(name = "estimated_cost")
    private BigDecimal estimatedCost;

    @Column(name = "final_cost")
    private BigDecimal finalCost;

    @Column(name = "payment_status", nullable = false)
    private String paymentStatus;

    @Column(name = "payment_method")
    private String paymentMethod;

    @Column(name = "receipt_no")
    private String receiptNo;

    @Column(nullable = false)
    private String status;

    @Column(name = "cancellation_fee")
    private BigDecimal cancellationFee;

    @Column(name = "cancelled_at")
    private LocalDateTime cancelledAt;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public Booking() {}

    @PrePersist
    public void prePersist() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (updatedAt == null) updatedAt = LocalDateTime.now();
        if (bookingTime == null) bookingTime = LocalDateTime.now();
        if (status == null || status.isBlank()) status = "Upcoming";
        if (paymentStatus == null || paymentStatus.isBlank()) paymentStatus = "Pending";
        if (bookingReference == null || bookingReference.isBlank()) {
            this.bookingReference = "AEVC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        }
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
        if ("Paid".equalsIgnoreCase(this.paymentStatus) && (this.receiptNo == null || this.receiptNo.isBlank())) {
            this.receiptNo = "AV-" + System.currentTimeMillis();
        }

        if (this.finalCost != null && this.taxAmount == null) {
            BigDecimal gstRate = new BigDecimal("0.18");
            this.taxAmount = this.finalCost.multiply(gstRate).setScale(2, RoundingMode.HALF_UP);
        }
    }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getBookingReference() { return bookingReference; }
    public void setBookingReference(String bookingReference) { this.bookingReference = bookingReference; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public ChargingSlot getChargingSlot() { return chargingSlot; }
    public void setChargingSlot(ChargingSlot chargingSlot) { this.chargingSlot = chargingSlot; }
    public String getStationName() { return stationName; }
    public void setStationName(String stationName) { this.stationName = stationName; }
    public String getStationCity() { return stationCity; }
    public void setStationCity(String stationCity) { this.stationCity = stationCity; }
    public String getStationAddress() { return stationAddress; }
    public void setStationAddress(String stationAddress) { this.stationAddress = stationAddress; }
    public String getChargerType() { return chargerType; }
    public void setChargerType(String chargerType) { this.chargerType = chargerType; }
    public String getChargerPower() { return chargerPower; }
    public void setChargerPower(String chargerPower) { this.chargerPower = chargerPower; }
    public String getVehicleModel() { return vehicleModel; }
    public void setVehicleModel(String vehicleModel) { this.vehicleModel = vehicleModel; }
    public String getVehicleRegistrationNumber() { return vehicleRegistrationNumber; }
    public void setVehicleRegistrationNumber(String vehicleRegistrationNumber) { this.vehicleRegistrationNumber = vehicleRegistrationNumber; }
    public LocalDate getBookingDate() { return bookingDate; }
    public void setBookingDate(LocalDate bookingDate) { this.bookingDate = bookingDate; }
    public LocalTime getSlotStartTime() { return slotStartTime; }
    public void setSlotStartTime(LocalTime slotStartTime) { this.slotStartTime = slotStartTime; }
    public LocalTime getSlotEndTime() { return slotEndTime; }
    public void setSlotEndTime(LocalTime slotEndTime) { this.slotEndTime = slotEndTime; }
    public LocalDateTime getBookingTime() { return bookingTime; }
    public void setBookingTime(LocalDateTime bookingTime) { this.bookingTime = bookingTime; }
    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
    public BigDecimal getEstimatedEnergyKwh() { return estimatedEnergyKwh; }
    public void setEstimatedEnergyKwh(BigDecimal estimatedEnergyKwh) { this.estimatedEnergyKwh = estimatedEnergyKwh; }
    public BigDecimal getActualEnergyKwh() { return actualEnergyKwh; }
    public void setActualEnergyKwh(BigDecimal actualEnergyKwh) { this.actualEnergyKwh = actualEnergyKwh; }
    public BigDecimal getBaseConnectionFee() { return baseConnectionFee; }
    public void setBaseConnectionFee(BigDecimal baseConnectionFee) { this.baseConnectionFee = baseConnectionFee; }
    public BigDecimal getPricePerKwh() { return pricePerKwh; }
    public void setPricePerKwh(BigDecimal pricePerKwh) { this.pricePerKwh = pricePerKwh; }
    public BigDecimal getTouMultiplier() { return touMultiplier; }
    public void setTouMultiplier(BigDecimal touMultiplier) { this.touMultiplier = touMultiplier; }
    public BigDecimal getParkingIdleFee() { return parkingIdleFee; }
    public void setParkingIdleFee(BigDecimal parkingIdleFee) { this.parkingIdleFee = parkingIdleFee; }
    public BigDecimal getTaxAmount() { return taxAmount; }
    public void setTaxAmount(BigDecimal taxAmount) { this.taxAmount = taxAmount; }
    public BigDecimal getEstimatedCost() { return estimatedCost; }
    public void setEstimatedCost(BigDecimal estimatedCost) { this.estimatedCost = estimatedCost; }
    public BigDecimal getFinalCost() { return finalCost; }
    public void setFinalCost(BigDecimal finalCost) { this.finalCost = finalCost; }
    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }
    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    public String getReceiptNo() { return receiptNo; }
    public void setReceiptNo(String receiptNo) { this.receiptNo = receiptNo; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public BigDecimal getCancellationFee() { return cancellationFee; }
    public void setCancellationFee(BigDecimal cancellationFee) { this.cancellationFee = cancellationFee; }
    public LocalDateTime getCancelledAt() { return cancelledAt; }
    public void setCancelledAt(LocalDateTime cancelledAt) { this.cancelledAt = cancelledAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}