package com.cronos.controller;

import com.cronos.dto.request.AssignEmployeeRequest;
import com.cronos.dto.request.ProjectRequest;
import com.cronos.dto.response.EmployeeProjectResponse;
import com.cronos.dto.response.ProjectResponse;
import com.cronos.model.ProjectStatus;
import com.cronos.service.ProjectService;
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

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private static final Logger log = LogManager.getLogger(ProjectController.class);

    private final ProjectService projectService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'FINANCIERO', 'EMPLEADO')")
    public ResponseEntity<Page<ProjectResponse>> findAll(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) ProjectStatus status,
            @PageableDefault(size = 20, sort = "name") Pageable pageable) {
        log.debug("GET /api/projects - search: {}, status: {}", search, status);

        Page<ProjectResponse> result;
        if (search != null && !search.isBlank()) {
            result = projectService.search(search, pageable);
        } else if (status != null) {
            result = projectService.findByStatus(status, pageable);
        } else {
            result = projectService.findAll(pageable);
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'FINANCIERO', 'EMPLEADO')")
    public ResponseEntity<ProjectResponse> findById(@PathVariable Long id) {
        log.debug("GET /api/projects/{}", id);
        return ResponseEntity.ok(projectService.findById(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ProjectResponse> create(@Valid @RequestBody ProjectRequest request) {
        log.debug("POST /api/projects - workOrder: {}", request.getWorkOrder());
        return ResponseEntity.status(HttpStatus.CREATED).body(projectService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ProjectResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody ProjectRequest request) {
        log.debug("PUT /api/projects/{}", id);
        return ResponseEntity.ok(projectService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        log.debug("DELETE /api/projects/{}", id);
        projectService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/close")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ProjectResponse> closeProject(
            @PathVariable Long id,
            @RequestBody Map<String, BigDecimal> body) {
        log.debug("POST /api/projects/{}/close", id);
        BigDecimal billingAmount = body.get("billingAmount");
        return ResponseEntity.ok(projectService.closeProject(id, billingAmount));
    }

    @PostMapping("/{id}/employees")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<EmployeeProjectResponse> assignEmployee(
            @PathVariable Long id,
            @Valid @RequestBody AssignEmployeeRequest request) {
        log.debug("POST /api/projects/{}/employees - employeeId: {}", id, request.getEmployeeId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(projectService.assignEmployee(id, request));
    }

    @DeleteMapping("/{id}/employees/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Void> unassignEmployee(
            @PathVariable Long id,
            @PathVariable Long employeeId) {
        log.debug("DELETE /api/projects/{}/employees/{}", id, employeeId);
        projectService.unassignEmployee(id, employeeId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/employees")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'FINANCIERO', 'EMPLEADO')")
    public ResponseEntity<List<EmployeeProjectResponse>> getAssignedEmployees(@PathVariable Long id) {
        log.debug("GET /api/projects/{}/employees", id);
        return ResponseEntity.ok(projectService.getAssignedEmployees(id));
    }
}
