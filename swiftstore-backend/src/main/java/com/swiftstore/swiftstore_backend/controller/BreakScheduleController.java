package com.swiftstore.swiftstore_backend.controller;

import com.swiftstore.swiftstore_backend.entity.BreakSchedule;
import com.swiftstore.swiftstore_backend.service.BreakScheduleService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/breaks")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class BreakScheduleController {

    private final BreakScheduleService breakScheduleService;

    public BreakScheduleController(BreakScheduleService breakScheduleService) {
        this.breakScheduleService = breakScheduleService;
    }

    // Public: get active break schedules
    @GetMapping
    public ResponseEntity<List<BreakSchedule>> getActiveBreaks() {
        return ResponseEntity.ok(breakScheduleService.getAllActiveBreaks());
    }

    // Public: get live slot availability and cutoff status
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getBreakStatus() {
        return ResponseEntity.ok(breakScheduleService.getCurrentAndNextSlot());
    }

    // Shopkeeper: Add or update break schedule
    @PostMapping
    @PreAuthorize("hasAnyAuthority('ADMIN', 'SHOPKEEPER')")
    public ResponseEntity<BreakSchedule> saveBreak(@RequestBody com.swiftstore.swiftstore_backend.dto.BreakScheduleDto dto) {
        return ResponseEntity.ok(breakScheduleService.createOrUpdateBreak(dto));
    }

    // Shopkeeper: Delete break schedule
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'SHOPKEEPER')")
    public ResponseEntity<?> deleteBreak(@PathVariable Long id) {
        breakScheduleService.deleteBreak(id);
        return ResponseEntity.ok(Map.of("message", "Break schedule deleted successfully!"));
    }

    // Shopkeeper: Toggle active status
    @PutMapping("/{id}/toggle")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'SHOPKEEPER')")
    public ResponseEntity<BreakSchedule> toggleBreak(@PathVariable Long id) {
        return ResponseEntity.ok(breakScheduleService.toggleActive(id));
    }
}
