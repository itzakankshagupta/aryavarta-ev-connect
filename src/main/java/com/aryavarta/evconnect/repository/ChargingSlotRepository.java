package com.aryavarta.evconnect.repository;

import com.aryavarta.evconnect.entity.ChargingSlot;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

public interface ChargingSlotRepository extends JpaRepository<ChargingSlot, Long> {

    List<ChargingSlot> findByStationNameIgnoreCaseOrderBySlotDateAscStartTimeAsc(String stationName);

    List<ChargingSlot> findByStationLocationIgnoreCaseOrderBySlotDateAscStartTimeAsc(String stationLocation);

    List<ChargingSlot> findByStationCityIgnoreCaseOrderBySlotDateAscStartTimeAsc(String stationCity);

    List<ChargingSlot> findBySlotDateOrderByStartTimeAsc(LocalDate slotDate);

    List<ChargingSlot> findByStationNameIgnoreCaseAndSlotDateOrderByStartTimeAsc(
            String stationName,
            LocalDate slotDate
    );

    List<ChargingSlot> findByStationNameIgnoreCaseAndSlotDateAndChargerTypeIgnoreCaseOrderByStartTimeAsc(
            String stationName,
            LocalDate slotDate,
            String chargerType
    );

    List<ChargingSlot> findByStationNameIgnoreCaseAndSlotDateAndAvailableTrueOrderByStartTimeAsc(
            String stationName,
            LocalDate slotDate
    );

    List<ChargingSlot> findByStationNameIgnoreCaseAndSlotDateAndStatusIgnoreCaseOrderByStartTimeAsc(
            String stationName,
            LocalDate slotDate,
            String status
    );

    List<ChargingSlot> findByStationNameIgnoreCaseAndIsRushHourTrueOrderBySlotDateAscStartTimeAsc(
            String stationName
    );

    Optional<ChargingSlot> findBySlotCode(String slotCode);

    Optional<ChargingSlot> findByStationNameIgnoreCaseAndSlotDateAndStartTimeAndEndTimeAndChargerTypeIgnoreCase(
            String stationName,
            LocalDate slotDate,
            LocalTime startTime,
            LocalTime endTime,
            String chargerType
    );

    long countByStationNameIgnoreCaseAndSlotDate(String stationName, LocalDate slotDate);

    long countByStationNameIgnoreCaseAndSlotDateAndAvailableTrue(String stationName, LocalDate slotDate);

    long countByStationNameIgnoreCaseAndSlotDateAndStatusIgnoreCase(
            String stationName,
            LocalDate slotDate,
            String status
    );

    long countByStationNameIgnoreCaseAndIsRushHourTrue(String stationName);
}