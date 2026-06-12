package com.aryavarta.evconnect.repository;

import com.aryavarta.evconnect.entity.Booking;
import com.aryavarta.evconnect.entity.ChargingSlot;
import com.aryavarta.evconnect.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking> findTopByUserIdOrderByBookingTimeDesc(Long userId);

    List<Booking> findByUserOrderByBookingTimeDesc(User user);

    List<Booking> findByUserIdOrderByBookingTimeDesc(Long userId);

    List<Booking> findByChargingSlotOrderByBookingTimeDesc(ChargingSlot chargingSlot);

    List<Booking> findByChargingSlotIdOrderByBookingTimeDesc(Long chargingSlotId);

    List<Booking> findByStatusIgnoreCaseOrderByBookingTimeDesc(String status);

    List<Booking> findByPaymentStatusIgnoreCaseOrderByBookingTimeDesc(String paymentStatus);

    List<Booking> findByUserIdAndStatusIgnoreCaseOrderByBookingTimeDesc(Long userId, String status);

    List<Booking> findByBookingDateOrderByBookingTimeDesc(LocalDate bookingDate);

    List<Booking> findByStationNameIgnoreCaseOrderByBookingTimeDesc(String stationName);

    List<Booking> findByStationCityIgnoreCaseOrderByBookingTimeDesc(String stationCity);

    long countByChargingSlotIdAndStatusIn(Long chargingSlotId, List<String> statuses);

    long countByStationNameIgnoreCaseAndBookingDate(String stationName, LocalDate bookingDate);

    List<Booking> findByBookingTimeBetween(LocalDateTime start, LocalDateTime end);

    List<Booking> findByStationNameIgnoreCaseAndBookingTimeBetween(
            String stationName,
            LocalDateTime start,
            LocalDateTime end
    );

    boolean existsByChargingSlotIdAndStatusIn(Long chargingSlotId, List<String> statuses);

    boolean existsByUserIdAndChargingSlotIdAndBookingDate(
            Long userId,
            Long chargingSlotId,
            LocalDate bookingDate
    );
}