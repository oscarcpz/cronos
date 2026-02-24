package com.cronos.service;

import com.cronos.dto.request.VacationRequest;
import com.cronos.dto.response.VacationResponse;
import com.cronos.exception.BusinessException;
import com.cronos.exception.ResourceNotFoundException;
import com.cronos.mapper.VacationMapper;
import com.cronos.model.Employee;
import com.cronos.model.Vacation;
import com.cronos.model.VacationType;
import com.cronos.repository.EmployeeRepository;
import com.cronos.repository.VacationRepository;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class VacationService {

    private static final Logger log = LogManager.getLogger(VacationService.class);

    private final VacationRepository vacationRepository;
    private final EmployeeRepository employeeRepository;
    private final VacationMapper vacationMapper;

    @Transactional(readOnly = true)
    public List<VacationResponse> findByEmployee(Long employeeId) {
        return vacationMapper.toResponseList(vacationRepository.findByEmployeeId(employeeId));
    }

    @Transactional(readOnly = true)
    public List<VacationResponse> findByEmployeeAndDateRange(Long employeeId, LocalDate from, LocalDate to) {
        return vacationMapper.toResponseList(
                vacationRepository.findByEmployeeIdAndDateRange(employeeId, from, to));
    }

    @Transactional(readOnly = true)
    public List<VacationResponse> findByDateRange(LocalDate from, LocalDate to) {
        return vacationMapper.toResponseList(vacationRepository.findByDateRange(from, to));
    }

    @Transactional(readOnly = true)
    public List<VacationResponse> findByEmployeeAndType(Long employeeId, VacationType type) {
        return vacationMapper.toResponseList(
                vacationRepository.findByEmployeeIdAndType(employeeId, type));
    }

    public VacationResponse create(VacationRequest request) {
        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new BusinessException("La fecha de fin no puede ser anterior a la fecha de inicio");
        }

        Employee employee = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Empleado", request.getEmployeeId()));

        Vacation vacation = Vacation.builder()
                .employee(employee)
                .type(request.getType() != null ? request.getType() : VacationType.VACACIONES)
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .notes(request.getNotes())
                .build();

        vacation = vacationRepository.save(vacation);
        log.info("Vacación registrada: empleado={}, tipo={}, desde={}, hasta={}",
                request.getEmployeeId(), vacation.getType(),
                request.getStartDate(), request.getEndDate());

        return vacationMapper.toResponse(vacation);
    }

    public VacationResponse update(Long id, VacationRequest request) {
        Vacation vacation = vacationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vacación", id));

        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new BusinessException("La fecha de fin no puede ser anterior a la fecha de inicio");
        }

        vacation.setType(request.getType() != null ? request.getType() : VacationType.VACACIONES);
        vacation.setStartDate(request.getStartDate());
        vacation.setEndDate(request.getEndDate());
        vacation.setNotes(request.getNotes());

        vacation = vacationRepository.save(vacation);
        log.info("Vacación actualizada con id: {}", id);

        return vacationMapper.toResponse(vacation);
    }

    public void delete(Long id) {
        Vacation vacation = vacationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vacación", id));
        vacationRepository.delete(vacation);
        log.info("Vacación eliminada con id: {}", id);
    }
}
