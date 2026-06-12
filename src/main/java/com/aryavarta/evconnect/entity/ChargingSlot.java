package com.aryavarta.evconnect.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(name = "charging_slots")
public class ChargingSlot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "station_name", nullable = false)
    private String stationName;

    @Column(name = "station_location", nullable = false)
    private String stationLocation;

    @Column(name = "station_city")
    private String stationCity;

    @Column(name = "slot_code", nullable = false, unique = true)
    private String slotCode;

    @Column(name = "charger_type", nullable = false)
    private String chargerType;

    @Column(name = "charger_power")
    private String chargerPower;

    @Column(name = "slot_date", nullable = false)
    private LocalDate slotDate;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @Column(name = "total_capacity", nullable = false)
    private Integer totalCapacity;

    @Column(name = "booked_count", nullable = false)
    private Integer bookedCount;

    @Column(nullable = false)
    private Boolean available;

    @Column(nullable = false)
    private String status; // AVAILABLE, LIMITED, FULLY_BOOKED, DISABLED

    @Column(name = "is_rush_hour")
    private Boolean isRushHour;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public ChargingSlot() {}

    @PrePersist
    public void prePersist() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (updatedAt == null) {
            updatedAt = LocalDateTime.now();
        }
        if (bookedCount == null) {
            bookedCount = 0;
        }
        if (totalCapacity == null) {
            totalCapacity = 1;
        }
        if (isRushHour == null) {
            isRushHour = false;
        }
        refreshAvailabilityStatus();
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = LocalDateTime.now();
        refreshAvailabilityStatus();
    }

    public void refreshAvailabilityStatus() {
        if (bookedCount == null) bookedCount = 0;
        if (totalCapacity == null || totalCapacity <= 0) totalCapacity = 1;

        available = bookedCount < totalCapacity;

        if (bookedCount >= totalCapacity) {
            status = "FULLY_BOOKED";
        } else if (bookedCount > 0 && bookedCount < totalCapacity) {
            status = "LIMITED";
        } else {
            status = "AVAILABLE";
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getStationName() { return stationName; }
    public void setStationName(String stationName) { this.stationName = stationName; }

    public String getStationLocation() { return stationLocation; }
    public void setStationLocation(String stationLocation) { this.stationLocation = stationLocation; }

    public String getStationCity() { return stationCity; }
    public void setStationCity(String stationCity) { this.stationCity = stationCity; }

    public String getSlotCode() { return slotCode; }
    public void setSlotCode(String slotCode) { this.slotCode = slotCode; }

    public String getChargerType() { return chargerType; }
    public void setChargerType(String chargerType) { this.chargerType = chargerType; }

    public String getChargerPower() { return chargerPower; }
    public void setChargerPower(String chargerPower) { this.chargerPower = chargerPower; }

    public LocalDate getSlotDate() { return slotDate; }
    public void setSlotDate(LocalDate slotDate) { this.slotDate = slotDate; }

    public LocalTime getStartTime() { return startTime; }
    public void setStartTime(LocalTime startTime) { this.startTime = startTime; }

    public LocalTime getEndTime() { return endTime; }
    public void setEndTime(LocalTime endTime) { this.endTime = endTime; }

    public Integer getTotalCapacity() { return totalCapacity; }
    public void setTotalCapacity(Integer totalCapacity) { this.totalCapacity = totalCapacity; }

    public Integer getBookedCount() { return bookedCount; }
    public void setBookedCount(Integer bookedCount) { this.bookedCount = bookedCount; }

    public Boolean getAvailable() { return available; }
    public void setAvailable(Boolean available) { this.available = available; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Boolean getIsRushHour() { return isRushHour; }
    public void setIsRushHour(Boolean isRushHour) { this.isRushHour = isRushHour; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}