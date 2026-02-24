package com.cronos.service;

import com.cronos.dto.request.SickLeaveRequest;
import com.cronos.dto.response.SickLeaveResponse;
import com.cronos.exception.BusinessException;
import com.cronos.exception.ResourceNotFoundException;
import com.cronos.mapper.SickLeaveMapper;
import com.cronos.model.Employee;
import com.cronos.model.SickLeave;
import com.cronos.repository.EmployeeRepository;
import com.cronos.repository.SickLeaveRepository;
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
public class SickLeaveService {

    private static final Logger log = LogManager.getLogger(SickLeaveService.class);

    private final SickLeaveRepository sickLeaveRepository;
    private final EmployeeRepository employeeRepository;
    private final SickLeaveMapper sickLeaveMapper;

    @Transactional(readOnly = true)
    public List<SickLeaveResponse> findByEmployee(Long employeeId) {
        return sickLeaveMapper.toResponseList(
                sickLeaveRepository.findByEmployeeIdOrderByStartDateDesc(employeeId));
    }

    @Transactional(readOnly = true)
    public List<SickLeaveResponse> findByEmployeeAndDateRange(Long employeeId, LocalDate from, LocalDate to) {
        return sickLeaveMapper.toResponseList(
                sickLeaveRepository.findByEmployeeIdAndDateRange(employeeId, from, to));
    }

    @Transactional(readOnly = true)
    public List<SickLeaveResponse> findActive() {
        return sickLeaveMapper.toResponseList(sickLeaveRepository.findActiveSickLeaves());
    }

    public SickLeaveResponse create(SickLeaveRequest request) {
        if (request.getEndDate() != null && request.getEndDate().isBefore(request.getStartDate())) {
            throw new BusinessException("La fecha de alta no puede ser anterior a la fecha de baja");
        }

        Employee employee = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Empleado", request.getEmployeeId()));

        SickLeave sickLeave = SickLeave.builder()
                .employee(employee)
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .notes(request.getNotes())
                .build();

        sickLeave = sickLeaveRepository.save(sickLeave);
        log.info("Baja médica registrada: empleado={}, fecha baja={}",
                request.getEmployeeId(), request.getStartDate());

        return sickLeaveMapper.toResponse(sickLeave);
    }

    public SickLeaveResponse update(Long id, SickLeaveRequest request) {
        SickLeave sickLeave = sickLeaveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Baja médica", id));

        if (request.getEndDate() != null && request.getEndDate().isBefore(request.getStartDate())) {
            throw new BusinessException("La fecha de alta no puede ser anterior a la fecha de baja");
        }

        sickLeave.setStartDate(request.getStartDate());
        sickLeave.setEndDate(request.getEndDate());
        sickLeave.setNotes(request.getNotes());

        sickLeave = sickLeaveRepository.save(sickLeave);
        log.info("Baja médica actualizada con id: {}", id);

        return sickLeaveMapper.toResponse(sickLeave);
    }

    public void delete(Long id) {
        SickLeave sickLeave = sickLeaveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Baja médica", id));
        sickLeaveRepository.delete(sickLeave);
        log.info("Baja médica eliminada con id: {}", id);
    }
}
