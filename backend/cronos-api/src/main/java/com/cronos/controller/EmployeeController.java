package com.cronos.controller;

import com.cronos.dto.request.EmployeeRequest;
import com.cronos.dto.response.EmployeeProjectResponse;
import com.cronos.dto.response.EmployeeResponse;
import com.cronos.dto.response.SalaryHistoryResponse;
import com.cronos.service.EmployeeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
@RequiredArgsConstructor
public class EmployeeController {

    private static final Logger log = LogManager.getLogger(EmployeeController.class);

    private final EmployeeService employeeService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'FINANCIERO')")
    public ResponseEntity<Page<EmployeeResponse>> findAll(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 20, sort = "lastName") Pageable pageable) {
        log.debug("GET /api/employees - search: {}", search);
        Page<EmployeeResponse> result = search != null && !search.isBlank()
                ? employeeService.search(search, pageable)
                : employeeService.findAll(pageable);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLEADO', 'FINANCIERO')")
    public ResponseEntity<EmployeeResponse> findById(@PathVariable Long id) {
        log.debug("GET /api/employees/{}", id);
        return ResponseEntity.ok(employeeService.findById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EmployeeResponse> create(@Valid @RequestBody EmployeeRequest request) {
        log.debug("POST /api/employees - email: {}", request.getEmail());
        EmployeeResponse response = employeeService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EmployeeResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody EmployeeRequest request) {
        log.debug("PUT /api/employees/{}", id);
        return ResponseEntity.ok(employeeService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deactivate(@PathVariable Long id) {
        log.debug("DELETE /api/employees/{}", id);
        employeeService.deactivate(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/salary-history")
    @PreAuthorize("hasAnyRole('ADMIN', 'FINANCIERO')")
    public ResponseEntity<List<SalaryHistoryResponse>> getSalaryHistory(@PathVariable Long id) {
        log.debug("GET /api/employees/{}/salary-history", id);
        return ResponseEntity.ok(employeeService.getSalaryHistory(id));
    }

    @GetMapping("/{id}/projects")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLEADO', 'FINANCIERO')")
    public ResponseEntity<List<EmployeeProjectResponse>> getProjects(@PathVariable Long id) {
        log.debug("GET /api/employees/{}/projects", id);
        return ResponseEntity.ok(employeeService.getProjects(id));
    }
}
