package com.cronos.service;

import com.cronos.dto.request.TimeEntryRequest;
import com.cronos.dto.response.TimeEntryResponse;
import com.cronos.exception.BusinessException;
import com.cronos.exception.ResourceNotFoundException;
import com.cronos.mapper.TimeEntryMapper;
import com.cronos.model.Employee;
import com.cronos.model.Project;
import com.cronos.model.TimeEntry;
import com.cronos.repository.EmployeeRepository;
import com.cronos.repository.ProjectRepository;
import com.cronos.repository.TimeEntryRepository;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class TimeEntryService {

    private static final Logger log = LogManager.getLogger(TimeEntryService.class);

    private static final BigDecimal MAX_DAILY_HOURS = new BigDecimal("24");

    private final TimeEntryRepository timeEntryRepository;
    private final EmployeeRepository employeeRepository;
    private final ProjectRepository projectRepository;
    private final TimeEntryMapper timeEntryMapper;

    @Transactional(readOnly = true)
    public List<TimeEntryResponse> findByEmployee(Long employeeId) {
        return timeEntryMapper.toResponseList(timeEntryRepository.findByEmployeeId(employeeId));
    }

    @Transactional(readOnly = true)
    public List<TimeEntryResponse> findByEmployeeAndDateRange(Long employeeId, LocalDate from, LocalDate to) {
        return timeEntryMapper.toResponseList(
                timeEntryRepository.findByEmployeeIdAndEntryDateBetween(employeeId, from, to));
    }

    @Transactional(readOnly = true)
    public List<TimeEntryResponse> findByProjectAndDateRange(Long projectId, LocalDate from, LocalDate to) {
        return timeEntryMapper.toResponseList(
                timeEntryRepository.findByProjectIdAndEntryDateBetween(projectId, from, to));
    }

    @Transactional(readOnly = true)
    public List<TimeEntryResponse> findByDateRange(LocalDate from, LocalDate to) {
        return timeEntryMapper.toResponseList(
                timeEntryRepository.findByEmployeeIdAndEntryDateBetween(null, from, to));
    }

    public TimeEntryResponse create(TimeEntryRequest request) {
        Employee employee = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Empleado", request.getEmployeeId()));

        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Proyecto", request.getProjectId()));

        // Validar que no exista ya una entrada para ese día/proyecto/empleado
        timeEntryRepository.findByEmployeeIdAndProjectIdAndEntryDate(
                request.getEmployeeId(), request.getProjectId(), request.getEntryDate())
                .ifPresent(te -> {
                    throw new BusinessException("Ya existe una imputación para este empleado, proyecto y fecha");
                });

        // Validar que el total de horas del día no supere 24
        BigDecimal currentDayHours = timeEntryRepository
                .sumHoursByEmployeeAndDate(request.getEmployeeId(), request.getEntryDate());
        if (currentDayHours.add(request.getHours()).compareTo(MAX_DAILY_HOURS) > 0) {
            throw new BusinessException(
                    String.format("El total de horas para el día %s superaría 24h. Horas actuales: %s",
                            request.getEntryDate(), currentDayHours));
        }

        TimeEntry timeEntry = TimeEntry.builder()
                .employee(employee)
                .project(project)
                .entryDate(request.getEntryDate())
                .hours(request.getHours())
                .notes(request.getNotes())
                .build();

        timeEntry = timeEntryRepository.save(timeEntry);
        log.info("Imputación creada: empleado={}, proyecto={}, fecha={}, horas={}",
                request.getEmployeeId(), request.getProjectId(),
                request.getEntryDate(), request.getHours());

        return timeEntryMapper.toResponse(timeEntry);
    }

    public TimeEntryResponse update(Long id, TimeEntryRequest request) {
        TimeEntry timeEntry = timeEntryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Imputación", id));

        // Validar horas del día (excluyendo la entrada actual)
        BigDecimal currentDayHours = timeEntryRepository
                .sumHoursByEmployeeAndDate(timeEntry.getEmployee().getId(), request.getEntryDate());
        BigDecimal hoursWithoutCurrent = currentDayHours.subtract(timeEntry.getHours());
        if (hoursWithoutCurrent.add(request.getHours()).compareTo(MAX_DAILY_HOURS) > 0) {
            throw new BusinessException(
                    String.format("El total de horas para el día %s superaría 24h", request.getEntryDate()));
        }

        timeEntry.setEntryDate(request.getEntryDate());
        timeEntry.setHours(request.getHours());
        timeEntry.setNotes(request.getNotes());

        timeEntry = timeEntryRepository.save(timeEntry);
        log.info("Imputación actualizada con id: {}", id);

        return timeEntryMapper.toResponse(timeEntry);
    }

    public void delete(Long id) {
        TimeEntry timeEntry = timeEntryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Imputación", id));
        timeEntryRepository.delete(timeEntry);
        log.info("Imputación eliminada con id: {}", id);
    }
}
