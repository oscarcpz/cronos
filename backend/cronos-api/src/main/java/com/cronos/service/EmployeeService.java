package com.cronos.service;

import com.cronos.dto.request.EmployeeRequest;
import com.cronos.dto.response.EmployeeProjectResponse;
import com.cronos.dto.response.EmployeeResponse;
import com.cronos.dto.response.SalaryHistoryResponse;
import com.cronos.exception.BusinessException;
import com.cronos.exception.ResourceNotFoundException;
import com.cronos.mapper.EmployeeMapper;
import com.cronos.mapper.ProjectMapper;
import com.cronos.mapper.SalaryHistoryMapper;
import com.cronos.model.Employee;
import com.cronos.model.SalaryHistory;
import com.cronos.repository.EmployeeRepository;
import com.cronos.repository.SalaryHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;

@Service
@Transactional
@RequiredArgsConstructor
public class EmployeeService {

    private static final Logger log = LogManager.getLogger(EmployeeService.class);

    private static final BigDecimal DEFAULT_WORKING_DAYS = new BigDecimal("221");

    private final EmployeeRepository employeeRepository;
    private final SalaryHistoryRepository salaryHistoryRepository;
    private final EmployeeMapper employeeMapper;
    private final SalaryHistoryMapper salaryHistoryMapper;
    private final ProjectMapper projectMapper;
    private final AppConfigService appConfigService;

    @Transactional(readOnly = true)
    public Page<EmployeeResponse> findAll(Pageable pageable) {
        return employeeRepository.findAll(pageable).map(this::toEnrichedResponse);
    }

    @Transactional(readOnly = true)
    public Page<EmployeeResponse> search(String searchTerm, Pageable pageable) {
        return employeeRepository.findBySearchTerm(searchTerm, pageable).map(this::toEnrichedResponse);
    }

    @Transactional(readOnly = true)
    public EmployeeResponse findById(Long id) {
        return toEnrichedResponse(getEmployeeOrThrow(id));
    }

    public EmployeeResponse create(EmployeeRequest request) {
        if (employeeRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new BusinessException("Ya existe un empleado con el email: " + request.getEmail());
        }

        Employee employee = employeeMapper.toEntity(request);
        employee = employeeRepository.save(employee);
        log.info("Empleado creado con id: {}", employee.getId());

        if (hasFinancialData(request)) {
            createSalaryHistoryEntry(employee, null);
        }

        return toEnrichedResponse(employee);
    }

    public EmployeeResponse update(Long id, EmployeeRequest request) {
        Employee employee = getEmployeeOrThrow(id);

        if (!employee.getEmail().equals(request.getEmail())) {
            employeeRepository.findByEmail(request.getEmail()).ifPresent(e -> {
                throw new BusinessException("Ya existe un empleado con el email: " + request.getEmail());
            });
        }

        boolean financialChanged = hasFinancialChanges(employee, request);

        employeeMapper.updateEntityFromRequest(request, employee);
        employee = employeeRepository.save(employee);
        log.info("Empleado actualizado con id: {}", employee.getId());

        if (financialChanged) {
            createSalaryHistoryEntry(employee, null);
        }

        return toEnrichedResponse(employee);
    }

    private EmployeeResponse toEnrichedResponse(Employee employee) {
        EmployeeResponse response = employeeMapper.toResponse(employee);
        if (employee.getDailyRate() != null && employee.getCompanyCost() != null) {
            BigDecimal workingDays = appConfigService.getDecimalValue(
                    "empresa.dias_laborales", DEFAULT_WORKING_DAYS);
            BigDecimal annualRevenue = employee.getDailyRate().multiply(workingDays);
            BigDecimal margin = annualRevenue.subtract(employee.getCompanyCost());
            response.setProfitMarginAmount(margin.setScale(2, RoundingMode.HALF_UP));
            if (annualRevenue.compareTo(BigDecimal.ZERO) != 0) {
                BigDecimal pct = margin.divide(annualRevenue, 4, RoundingMode.HALF_UP)
                        .multiply(new BigDecimal("100"))
                        .setScale(2, RoundingMode.HALF_UP);
                response.setProfitMarginPct(pct);
            }
        }
        return response;
    }

    public void deactivate(Long id) {
        Employee employee = getEmployeeOrThrow(id);
        employee.setIsActive(false);
        employee.setLeaveDate(LocalDate.now());
        employeeRepository.save(employee);
        log.info("Empleado desactivado con id: {}", id);
    }

    @Transactional(readOnly = true)
    public List<SalaryHistoryResponse> getSalaryHistory(Long id) {
        getEmployeeOrThrow(id);
        return salaryHistoryMapper.toResponseList(
                salaryHistoryRepository.findByEmployeeIdOrderByEffectiveDateDesc(id));
    }

    @Transactional(readOnly = true)
    public List<EmployeeProjectResponse> getProjects(Long id) {
        Employee employee = getEmployeeOrThrow(id);
        return employee.getEmployeeProjects().stream()
                .map(projectMapper::toEmployeeProjectResponse)
                .toList();
    }

    private Employee getEmployeeOrThrow(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Empleado", id));
    }

    private void createSalaryHistoryEntry(Employee employee, String notes) {
        SalaryHistory history = SalaryHistory.builder()
                .employee(employee)
                .effectiveDate(LocalDate.now())
                .dailyRate(employee.getDailyRate())
                .annualSalary(employee.getAnnualSalary())
                .companyCost(employee.getCompanyCost())
                .bonus(employee.getBonus())
                .notes(notes)
                .build();
        salaryHistoryRepository.save(history);
    }

    private boolean hasFinancialData(EmployeeRequest request) {
        return request.getDailyRate() != null
                || request.getAnnualSalary() != null
                || request.getCompanyCost() != null
                || request.getBonus() != null;
    }

    private boolean hasFinancialChanges(Employee employee, EmployeeRequest request) {
        return !Objects.equals(employee.getDailyRate(), request.getDailyRate())
                || !Objects.equals(employee.getAnnualSalary(), request.getAnnualSalary())
                || !Objects.equals(employee.getCompanyCost(), request.getCompanyCost())
                || !Objects.equals(employee.getBonus(), request.getBonus());
    }
}
