package com.cronos.controller;

import com.cronos.dto.request.VacationRequest;
import com.cronos.dto.response.VacationResponse;
import com.cronos.model.VacationType;
import com.cronos.service.VacationService;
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
@RequestMapping("/api/vacations")
@RequiredArgsConstructor
public class VacationController {

    private static final Logger log = LogManager.getLogger(VacationController.class);

    private final VacationService vacationService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLEADO', 'FINANCIERO')")
    public ResponseEntity<List<VacationResponse>> findAll(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) VacationType type) {
        log.debug("GET /api/vacations - employeeId: {}, from: {}, to: {}, type: {}",
                employeeId, from, to, type);

        if (employeeId != null && type != null) {
            return ResponseEntity.ok(vacationService.findByEmployeeAndType(employeeId, type));
        } else if (employeeId != null && from != null && to != null) {
            return ResponseEntity.ok(vacationService.findByEmployeeAndDateRange(employeeId, from, to));
        } else if (employeeId != null) {
            return ResponseEntity.ok(vacationService.findByEmployee(employeeId));
        } else if (from != null && to != null) {
            return ResponseEntity.ok(vacationService.findByDateRange(from, to));
        }
        return ResponseEntity.ok(List.of());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLEADO')")
    public ResponseEntity<VacationResponse> create(@Valid @RequestBody VacationRequest request) {
        log.debug("POST /api/vacations");
        return ResponseEntity.status(HttpStatus.CREATED).body(vacationService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLEADO')")
    public ResponseEntity<VacationResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody VacationRequest request) {
        log.debug("PUT /api/vacations/{}", id);
        return ResponseEntity.ok(vacationService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLEADO')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        log.debug("DELETE /api/vacations/{}", id);
        vacationService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
