package com.cronos.mapper;

import com.cronos.dto.request.EmployeeRequest;
import com.cronos.dto.response.EmployeeResponse;
import com.cronos.model.Employee;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface EmployeeMapper {

    EmployeeResponse toResponse(Employee employee);

    List<EmployeeResponse> toResponseList(List<Employee> employees);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "isActive", constant = "true")
    @Mapping(target = "salaryHistory", ignore = true)
    @Mapping(target = "employeeProjects", ignore = true)
    @Mapping(target = "timeEntries", ignore = true)
    @Mapping(target = "vacations", ignore = true)
    @Mapping(target = "sickLeaves", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    Employee toEntity(EmployeeRequest request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "salaryHistory", ignore = true)
    @Mapping(target = "employeeProjects", ignore = true)
    @Mapping(target = "timeEntries", ignore = true)
    @Mapping(target = "vacations", ignore = true)
    @Mapping(target = "sickLeaves", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updateEntityFromRequest(EmployeeRequest request, @MappingTarget Employee employee);
}
