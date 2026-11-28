package com.swiftstore.swiftstore_backend.service;

import com.swiftstore.swiftstore_backend.dto.BreakScheduleDto;
import com.swiftstore.swiftstore_backend.entity.BreakSchedule;
import com.swiftstore.swiftstore_backend.repository.BreakScheduleRepository;
import com.swiftstore.swiftstore_backend.repository.OrderRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class BreakScheduleService {

    private final BreakScheduleRepository repository;
    private final OrderRepository orderRepository;

    public BreakScheduleService(BreakScheduleRepository repository, OrderRepository orderRepository) {
        this.repository = repository;
        this.orderRepository = orderRepository;
    }

    @PostConstruct
    public void initDefaultBreaks() {
        if (repository.count() == 0) {
            // Seed the exact campus breaks requested:
            // 1. Morning Break: 10:50 AM to 11:10 AM
            BreakSchedule morningBreak = new BreakSchedule(
                    "Morning Break",
                    LocalTime.of(10, 50),
                    LocalTime.of(11, 10),
                    10 // cutoff 10 mins before start (10:40)
            );

            // 2. Lunch Break: 1:00 PM to 2:00 PM
            BreakSchedule lunchBreak = new BreakSchedule(
                    "Lunch Break",
                    LocalTime.of(13, 0),
                    LocalTime.of(14, 0),
                    15 // cutoff 15 mins before start (12:45)
            );

            repository.save(morningBreak);
            repository.save(lunchBreak);
            System.out.println("✅ Campus Break Schedules initialized (10:50-11:10 and 1:00-2:00)");
        }
    }

    public List<BreakSchedule> getAllActiveBreaks() {
        return repository.findByIsActiveTrueOrderByStartTimeAsc();
    }

    public List<BreakSchedule> getAllBreaks() {
        return repository.findAll();
    }

    public Optional<BreakSchedule> getById(Long id) {
        return repository.findById(id);
    }

    public BreakSchedule saveBreak(BreakSchedule schedule) {
        return repository.save(schedule);
    }

    @Transactional
    public BreakSchedule createOrUpdateBreak(BreakScheduleDto dto) {
        BreakSchedule schedule;
        if (dto.getId() != null) {
            schedule = repository.findById(dto.getId()).orElse(new BreakSchedule());
        } else {
            schedule = new BreakSchedule();
        }

        schedule.setName(dto.getName());
        schedule.setStartTime(parseTime(dto.getStartTime()));
        schedule.setEndTime(parseTime(dto.getEndTime()));
        schedule.setCutoffMinutes(dto.getCutoffMinutes() != null ? dto.getCutoffMinutes() : 10);
        schedule.setMaxOrdersCapacity(dto.getMaxOrdersCapacity() != null ? dto.getMaxOrdersCapacity() : 150);
        schedule.setIsActive(dto.getIsActive() != null ? dto.getIsActive() : true);

        return repository.save(schedule);
    }

    @Transactional
    public void deleteBreak(Long id) {
        orderRepository.disassociateBreakSchedule(id);
        repository.deleteById(id);
    }

    private LocalTime parseTime(String timeStr) {
        if (timeStr == null || timeStr.isBlank()) {
            return LocalTime.of(12, 0);
        }
        String t = timeStr.trim();
        if (t.length() == 5) {
            t = t + ":00";
        }
        return LocalTime.parse(t);
    }

    public BreakSchedule toggleActive(Long id) {
        BreakSchedule schedule = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Break schedule not found with id: " + id));
        schedule.setIsActive(!Boolean.TRUE.equals(schedule.getIsActive()));
        return repository.save(schedule);
    }

    // Dynamic slot status calculation based on current time
    public Map<String, Object> getCurrentAndNextSlot() {
        LocalTime now = LocalTime.now();
        List<BreakSchedule> breaks = getAllActiveBreaks();

        BreakSchedule nextSlot = null;
        boolean orderingOpen = false;
        long minutesToCutoff = -1;

        for (BreakSchedule b : breaks) {
            LocalTime cutoff = b.getStartTime().minusMinutes(b.getCutoffMinutes());
            if (now.isBefore(cutoff)) {
                nextSlot = b;
                orderingOpen = true;
                minutesToCutoff = java.time.Duration.between(now, cutoff).toMinutes();
                break;
            }
        }

        // If all scheduled breaks for today have passed cutoff, default to next day's first break
        if (nextSlot == null && !breaks.isEmpty()) {
            nextSlot = breaks.get(0);
            orderingOpen = true; // allow pre-ordering for tomorrow morning
        }

        Map<String, Object> response = new HashMap<>();
        response.put("currentTime", now.toString());
        response.put("isOrderingOpen", orderingOpen);
        response.put("nextBreak", nextSlot);
        response.put("minutesToCutoff", minutesToCutoff);
        response.put("allBreaks", breaks);

        return response;
    }
}
