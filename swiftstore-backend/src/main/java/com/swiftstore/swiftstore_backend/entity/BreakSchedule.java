package com.swiftstore.swiftstore_backend.entity;

import jakarta.persistence.*;
import java.time.LocalTime;

@Entity
@Table(name = "break_schedules")
public class BreakSchedule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name; // e.g. "Morning Break", "Lunch Break"

    @Column(nullable = false)
    private LocalTime startTime; // e.g. 10:50:00

    @Column(nullable = false)
    private LocalTime endTime; // e.g. 11:10:00

    private Integer cutoffMinutes = 10; // Cutoff 10 mins before break start

    private Boolean isActive = true;

    private Integer maxOrdersCapacity = 150;

    public BreakSchedule() {}

    public BreakSchedule(String name, LocalTime startTime, LocalTime endTime, Integer cutoffMinutes) {
        this.name = name;
        this.startTime = startTime;
        this.endTime = endTime;
        this.cutoffMinutes = cutoffMinutes != null ? cutoffMinutes : 10;
        this.isActive = true;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public LocalTime getStartTime() { return startTime; }
    public void setStartTime(LocalTime startTime) { this.startTime = startTime; }

    public LocalTime getEndTime() { return endTime; }
    public void setEndTime(LocalTime endTime) { this.endTime = endTime; }

    public Integer getCutoffMinutes() { return cutoffMinutes; }
    public void setCutoffMinutes(Integer cutoffMinutes) { this.cutoffMinutes = cutoffMinutes; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public Integer getMaxOrdersCapacity() { return maxOrdersCapacity; }
    public void setMaxOrdersCapacity(Integer maxOrdersCapacity) { this.maxOrdersCapacity = maxOrdersCapacity; }

    // Determines if pre-ordering for this slot is currently open based on current time
    public boolean isCurrentlyOpen(LocalTime now) {
        if (!Boolean.TRUE.equals(isActive)) return false;
        LocalTime cutoffTime = startTime.minusMinutes(cutoffMinutes != null ? cutoffMinutes : 10);
        // Pre-orders are open before cutoffTime on the same day
        return now.isBefore(cutoffTime);
    }
}
