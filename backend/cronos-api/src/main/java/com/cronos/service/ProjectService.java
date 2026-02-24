package com.cronos.service;

import com.cronos.dto.request.AssignEmployeeRequest;
import com.cronos.dto.request.ProjectRequest;
import com.cronos.dto.response.EmployeeProjectResponse;
import com.cronos.dto.response.ProjectResponse;
import com.cronos.exception.BusinessException;
import com.cronos.exception.ResourceNotFoundException;
import com.cronos.mapper.ProjectMapper;
import com.cronos.model.Employee;
import com.cronos.model.EmployeeProject;
import com.cronos.model.Project;
import com.cronos.model.ProjectStatus;
import com.cronos.repository.EmployeeProjectRepository;
import com.cronos.repository.EmployeeRepository;
import com.cronos.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class ProjectService {

    private static final Logger log = LogManager.getLogger(ProjectService.class);

    private final ProjectRepository projectRepository;
    private final EmployeeRepository employeeRepository;
    private final EmployeeProjectRepository employeeProjectRepository;
    private final ProjectMapper projectMapper;

    @Transactional(readOnly = true)
    public Page<ProjectResponse> findAll(Pageable pageable) {
        return projectRepository.findAll(pageable).map(projectMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<ProjectResponse> search(String searchTerm, Pageable pageable) {
        return projectRepository.findBySearchTerm(searchTerm, pageable).map(projectMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<ProjectResponse> findByStatus(ProjectStatus status, Pageable pageable) {
        return projectRepository.findByStatus(status, pageable).map(projectMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public ProjectResponse findById(Long id) {
        return projectMapper.toResponse(getProjectOrThrow(id));
    }

    public ProjectResponse create(ProjectRequest request) {
        if (projectRepository.findByWorkOrder(request.getWorkOrder()).isPresent()) {
            throw new BusinessException("Ya existe un proyecto con el work order: " + request.getWorkOrder());
        }

        Project project = projectMapper.toEntity(request);
        project = projectRepository.save(project);
        log.info("Proyecto creado con id: {}", project.getId());

        return projectMapper.toResponse(project);
    }

    public ProjectResponse update(Long id, ProjectRequest request) {
        Project project = getProjectOrThrow(id);

        if (project.getStatus() == ProjectStatus.CERRADO) {
            throw new BusinessException("No se puede modificar un proyecto cerrado");
        }

        // Verificar work order único si cambia
        if (!project.getWorkOrder().equals(request.getWorkOrder())) {
            projectRepository.findByWorkOrder(request.getWorkOrder()).ifPresent(p -> {
                throw new BusinessException("Ya existe un proyecto con el work order: " + request.getWorkOrder());
            });
        }

        projectMapper.updateEntityFromRequest(request, project);
        project = projectRepository.save(project);
        log.info("Proyecto actualizado con id: {}", id);

        return projectMapper.toResponse(project);
    }

    public ProjectResponse closeProject(Long id, BigDecimal billingAmount) {
        Project project = getProjectOrThrow(id);

        if (project.getStatus() == ProjectStatus.CERRADO) {
            throw new BusinessException("El proyecto ya está cerrado");
        }

        project.setStatus(ProjectStatus.CERRADO);
        project.setBillingAmount(billingAmount);
        if (project.getEndDate() == null) {
            project.setEndDate(LocalDate.now());
        }

        // Desactivar todas las asignaciones de empleados
        List<EmployeeProject> assignments = employeeProjectRepository.findByProjectIdAndIsActiveTrue(id);
        assignments.forEach(ep -> {
            ep.setIsActive(false);
            ep.setEndDate(LocalDate.now());
        });
        employeeProjectRepository.saveAll(assignments);

        project = projectRepository.save(project);
        log.info("Proyecto cerrado con id: {}. Importe: {}", id, billingAmount);

        return projectMapper.toResponse(project);
    }

    public void delete(Long id) {
        Project project = getProjectOrThrow(id);
        projectRepository.delete(project);
        log.info("Proyecto eliminado con id: {}", id);
    }

    public EmployeeProjectResponse assignEmployee(Long projectId, AssignEmployeeRequest request) {
        Project project = getProjectOrThrow(projectId);
        Employee employee = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Empleado", request.getEmployeeId()));

        if (project.getStatus() == ProjectStatus.CERRADO) {
            throw new BusinessException("No se pueden asignar empleados a un proyecto cerrado");
        }

        // Verificar si ya está asignado activamente
        employeeProjectRepository.findActiveAssignment(request.getEmployeeId(), projectId)
                .ifPresent(ep -> {
                    throw new BusinessException("El empleado ya está asignado activamente a este proyecto");
                });

        EmployeeProject assignment = EmployeeProject.builder()
                .employee(employee)
                .project(project)
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .role(request.getRole())
                .isActive(true)
                .build();

        assignment = employeeProjectRepository.save(assignment);
        log.info("Empleado {} asignado al proyecto {}", request.getEmployeeId(), projectId);

        return projectMapper.toEmployeeProjectResponse(assignment);
    }

    public void unassignEmployee(Long projectId, Long employeeId) {
        EmployeeProject assignment = employeeProjectRepository
                .findActiveAssignment(employeeId, projectId)
                .orElseThrow(() -> new BusinessException(
                        "No se encontró asignación activa del empleado en el proyecto"));

        assignment.setIsActive(false);
        assignment.setEndDate(LocalDate.now());
        employeeProjectRepository.save(assignment);
        log.info("Empleado {} desasignado del proyecto {}", employeeId, projectId);
    }

    @Transactional(readOnly = true)
    public List<EmployeeProjectResponse> getAssignedEmployees(Long projectId) {
        getProjectOrThrow(projectId);
        return employeeProjectRepository.findByProjectId(projectId).stream()
                .map(projectMapper::toEmployeeProjectResponse)
                .toList();
    }

    private Project getProjectOrThrow(Long id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Proyecto", id));
    }
}
