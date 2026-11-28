package com.swiftstore.swiftstore_backend.repository;

import com.swiftstore.swiftstore_backend.entity.BreakSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BreakScheduleRepository extends JpaRepository<BreakSchedule, Long> {
    List<BreakSchedule> findByIsActiveTrueOrderByStartTimeAsc();
}
