package com.cronos.controller;

import com.cronos.dto.request.TimeEntryRequest;
import com.cronos.dto.response.TimeEntryResponse;
import com.cronos.service.TimeEntryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/time-entries")
@RequiredArgsConstructor
public class TimeEntryController {

    private static final Logger log = LogManager.getLogger(TimeEntryController.class);

    private final TimeEntryService timeEntryService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLEADO', 'FINANCIERO')")
    public ResponseEntity<List<TimeEntryResponse>> findAll(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) Long projectId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        log.debug("GET /api/time-entries - employeeId: {}, projectId: {}, from: {}, to: {}",
                employeeId, projectId, from, to);

        if (employeeId != null && from != null && to != null) {
            return ResponseEntity.ok(timeEntryService.findByEmployeeAndDateRange(employeeId, from, to));
        } else if (employeeId != null) {
            return ResponseEntity.ok(timeEntryService.findByEmployee(employeeId));
        } else if (projectId != null && from != null && to != null) {
            return ResponseEntity.ok(timeEntryService.findByProjectAndDateRange(projectId, from, to));
        }
        return ResponseEntity.ok(List.of());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLEADO')")
    public ResponseEntity<TimeEntryResponse> create(@Valid @RequestBody TimeEntryRequest request) {
        log.debug("POST /api/time-entries");
        return ResponseEntity.status(HttpStatus.CREATED).body(timeEntryService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLEADO')")
    public ResponseEntity<TimeEntryResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody TimeEntryRequest request) {
        log.debug("PUT /api/time-entries/{}", id);
        return ResponseEntity.ok(timeEntryService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLEADO')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        log.debug("DELETE /api/time-entries/{}", id);
        timeEntryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
