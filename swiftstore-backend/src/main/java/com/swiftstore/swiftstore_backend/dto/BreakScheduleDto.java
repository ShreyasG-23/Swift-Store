package com.swiftstore.swiftstore_backend.dto;

public class BreakScheduleDto {
    private Long id;
    private String name;
    private String startTime; // "HH:mm" or "HH:mm:ss"
    private String endTime;   // "HH:mm" or "HH:mm:ss"
    private Integer cutoffMinutes = 10;
    private Integer maxOrdersCapacity = 150;
    private Boolean isActive = true;

    public BreakScheduleDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getStartTime() { return startTime; }
    public void setStartTime(String startTime) { this.startTime = startTime; }

    public String getEndTime() { return endTime; }
    public void setEndTime(String endTime) { this.endTime = endTime; }

    public Integer getCutoffMinutes() { return cutoffMinutes; }
    public void setCutoffMinutes(Integer cutoffMinutes) { this.cutoffMinutes = cutoffMinutes; }

    public Integer getMaxOrdersCapacity() { return maxOrdersCapacity; }
    public void setMaxOrdersCapacity(Integer maxOrdersCapacity) { this.maxOrdersCapacity = maxOrdersCapacity; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
