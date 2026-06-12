package com.aryavarta.evconnect.controller;

import com.aryavarta.evconnect.entity.Booking;
import com.aryavarta.evconnect.entity.ChargingSlot;
import com.aryavarta.evconnect.entity.User;
import com.aryavarta.evconnect.repository.BookingRepository;
import com.aryavarta.evconnect.repository.ChargingSlotRepository;
import com.aryavarta.evconnect.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class BookingController {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private ChargingSlotRepository chargingSlotRepository;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/create")
    public ResponseEntity<?> createBooking(
            @RequestParam Long userId,
            @RequestParam Long chargingSlotId,
            @RequestParam Integer durationMinutes
    ) {
        try {
            Optional<User> userOptional = userRepository.findById(userId);
            if (userOptional.isEmpty()) return ResponseEntity.badRequest().body("User not found");

            User user = userOptional.get();
            if (user.isBlocked()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Account suspended due to excessive cancellations. Please contact support.");
            }

            Optional<ChargingSlot> slotOptional = chargingSlotRepository.findById(chargingSlotId);
            if (slotOptional.isEmpty()) return ResponseEntity.badRequest().body("Charging slot not found");

            ChargingSlot slot = slotOptional.get();
            if (!Boolean.TRUE.equals(slot.getAvailable())) {
                return ResponseEntity.badRequest().body("Selected slot is fully booked");
            }

            long activeBookingCount = bookingRepository.countByChargingSlotIdAndStatusIn(
                    chargingSlotId,
                    List.of("Upcoming", "Confirmed", "In Progress")
            );

            Integer totalCapacity = slot.getTotalCapacity() == null ? 1 : slot.getTotalCapacity();
            if (activeBookingCount >= totalCapacity) {
                slot.setBookedCount((int) activeBookingCount);
                slot.refreshAvailabilityStatus();
                chargingSlotRepository.save(slot);
                return ResponseEntity.badRequest().body("Selected slot is fully booked");
            }

            Booking booking = new Booking();
            booking.setUser(user);
            booking.setChargingSlot(slot);
            booking.setBookingTime(LocalDateTime.now());
            booking.setDurationMinutes(durationMinutes);
            booking.setStatus("Upcoming");
            booking.setPaymentStatus("Pending");
            booking.setPaymentMethod("Not Selected");
            booking.setStationName(slot.getStationName());
            booking.setStationCity(slot.getStationCity());
            booking.setStationAddress(slot.getStationLocation());
            booking.setChargerType(slot.getChargerType());
            booking.setChargerPower(slot.getChargerPower());
            booking.setBookingDate(slot.getSlotDate());
            booking.setSlotStartTime(slot.getStartTime());
            booking.setSlotEndTime(slot.getEndTime());
            booking.setVehicleModel(user.getCarModel());
            booking.setVehicleRegistrationNumber(user.getVehicleRegistrationNumber());
            booking.setEstimatedEnergyKwh(BigDecimal.ZERO);
            booking.setActualEnergyKwh(BigDecimal.ZERO);
            booking.setBaseConnectionFee(BigDecimal.ZERO);
            booking.setPricePerKwh(BigDecimal.ZERO);
            booking.setTouMultiplier(BigDecimal.ONE);
            booking.setParkingIdleFee(BigDecimal.ZERO);
            booking.setTaxAmount(BigDecimal.ZERO);
            booking.setEstimatedCost(BigDecimal.ZERO);
            booking.setFinalCost(BigDecimal.ZERO);

            Booking savedBooking = bookingRepository.save(booking);

            Integer bookedCount = slot.getBookedCount() == null ? 0 : slot.getBookedCount();
            slot.setBookedCount(bookedCount + 1);
            slot.refreshAvailabilityStatus();
            chargingSlotRepository.save(slot);

            return ResponseEntity.ok(savedBooking);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Booking creation failed: " + e.getMessage());
        }
    }

    @PatchMapping("/{bookingId}/pay")
    public ResponseEntity<?> processPayment(@PathVariable Long bookingId, @RequestParam String method) {
        try {
            Optional<Booking> bookingOptional = bookingRepository.findById(bookingId);
            if (bookingOptional.isEmpty()) return ResponseEntity.badRequest().body("Booking not found");

            Booking booking = bookingOptional.get();
            booking.setPaymentStatus("Paid");
            booking.setPaymentMethod(method);

            bookingRepository.save(booking);
            return ResponseEntity.ok(booking);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Payment update failed: " + e.getMessage());
        }
    }

    @PatchMapping("/{bookingId}/cancel")
    public ResponseEntity<?> cancelBooking(@PathVariable Long bookingId) {
        try {
            Optional<Booking> bookingOptional = bookingRepository.findById(bookingId);
            if (bookingOptional.isEmpty()) return ResponseEntity.badRequest().body("Booking not found");

            Booking booking = bookingOptional.get();
            if ("Cancelled".equalsIgnoreCase(booking.getStatus())) {
                return ResponseEntity.badRequest().body("Booking is already cancelled");
            }

            User user = booking.getUser();
            LocalDateTime now = LocalDateTime.now();
            LocalDateTime slotStart = LocalDateTime.of(booking.getBookingDate(), booking.getSlotStartTime());

            long minutesUntilStart = ChronoUnit.MINUTES.between(now, slotStart);
            long minutesSinceBooking = ChronoUnit.MINUTES.between(booking.getBookingTime(), now);

            BigDecimal fee = BigDecimal.ZERO;
            if (minutesSinceBooking > 5) {
                user.setCancellationCount(user.getCancellationCount() + 1);
                user.setLastCancellationDate(now);

                if (user.getCancellationCount() > 5) {
                    user.setBlocked(true);
                }

                if (user.getCancellationCount() > 3 || minutesUntilStart < 30) {
                    fee = new BigDecimal("50.00");
                } else {
                    fee = new BigDecimal("20.00");
                }
            }

            booking.setStatus("Cancelled");
            booking.setCancellationFee(fee);
            booking.setCancelledAt(now);

            if (fee.compareTo(BigDecimal.ZERO) > 0) {
                user.setPendingPenaltyFees(user.getPendingPenaltyFees() + fee.doubleValue());
            }
            if ("Paid".equalsIgnoreCase(booking.getPaymentStatus()) || "Payment Done".equalsIgnoreCase(booking.getPaymentStatus())) {
                booking.setPaymentStatus("Refund Pending");
            } else {
                booking.setPaymentStatus("Cancelled");
            }

            bookingRepository.save(booking);
            userRepository.save(user);
            ChargingSlot slot = booking.getChargingSlot();
            Integer bookedCount = slot.getBookedCount() == null ? 0 : slot.getBookedCount();
            if (bookedCount > 0) {
                slot.setBookedCount(bookedCount - 1);
            }
            slot.refreshAvailabilityStatus();
            chargingSlotRepository.save(slot);

            return ResponseEntity.ok("Booking cancelled. Applied Fee: ₹" + fee);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Cancellation failed: " + e.getMessage());
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserBookings(@PathVariable Long userId) {
        try {
            List<Booking> bookings = bookingRepository.findByUserIdOrderByBookingTimeDesc(userId);
            return ResponseEntity.ok(bookings);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to fetch user bookings: " + e.getMessage());
        }
    }

    @GetMapping("/latest/{userId}")
    public ResponseEntity<?> getLatestBooking(@PathVariable Long userId) {
        try {
            return bookingRepository.findTopByUserIdOrderByBookingTimeDesc(userId)
                    .<ResponseEntity<?>>map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.badRequest().body("No booking found"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to fetch latest booking: " + e.getMessage());
        }
    }
}