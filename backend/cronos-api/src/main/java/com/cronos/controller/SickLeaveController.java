package com.cronos.controller;

import com.cronos.dto.request.SickLeaveRequest;
import com.cronos.dto.response.SickLeaveResponse;
import com.cronos.service.SickLeaveService;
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
@RequestMapping("/api/sick-leaves")
@RequiredArgsConstructor
public class SickLeaveController {

    private static final Logger log = LogManager.getLogger(SickLeaveController.class);

    private final SickLeaveService sickLeaveService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLEADO', 'FINANCIERO')")
    public ResponseEntity<List<SickLeaveResponse>> findAll(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false, defaultValue = "false") boolean activeOnly) {
        log.debug("GET /api/sick-leaves - employeeId: {}, activeOnly: {}", employeeId, activeOnly);

        if (activeOnly) {
            return ResponseEntity.ok(sickLeaveService.findActive());
        } else if (employeeId != null && from != null && to != null) {
            return ResponseEntity.ok(sickLeaveService.findByEmployeeAndDateRange(employeeId, from, to));
        } else if (employeeId != null) {
            return ResponseEntity.ok(sickLeaveService.findByEmployee(employeeId));
        }
        return ResponseEntity.ok(List.of());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<SickLeaveResponse> create(@Valid @RequestBody SickLeaveRequest request) {
        log.debug("POST /api/sick-leaves");
        return ResponseEntity.status(HttpStatus.CREATED).body(sickLeaveService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<SickLeaveResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody SickLeaveRequest request) {
        log.debug("PUT /api/sick-leaves/{}", id);
        return ResponseEntity.ok(sickLeaveService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        log.debug("DELETE /api/sick-leaves/{}", id);
        sickLeaveService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
