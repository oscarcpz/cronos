package com.cronos.mapper;

import com.cronos.dto.request.ProjectRequest;
import com.cronos.dto.response.EmployeeProjectResponse;
import com.cronos.dto.response.ProjectResponse;
import com.cronos.model.EmployeeProject;
import com.cronos.model.Project;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface ProjectMapper {

    @Mapping(target = "assignedEmployees", source = "employeeProjects")
    ProjectResponse toResponse(Project project);

    List<ProjectResponse> toResponseList(List<Project> projects);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "status", defaultValue = "ABIERTO")
    @Mapping(target = "employeeProjects", ignore = true)
    @Mapping(target = "timeEntries", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    Project toEntity(ProjectRequest request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "employeeProjects", ignore = true)
    @Mapping(target = "timeEntries", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updateEntityFromRequest(ProjectRequest request, @MappingTarget Project project);

    @Mapping(target = "employeeId", source = "employee.id")
    @Mapping(target = "employeeFullName", expression = "java(ep.getEmployee().getFirstName() + \" \" + ep.getEmployee().getLastName())")
    @Mapping(target = "projectId", source = "project.id")
    @Mapping(target = "projectName", source = "project.name")
    @Mapping(target = "workOrder", source = "project.workOrder")
    EmployeeProjectResponse toEmployeeProjectResponse(EmployeeProject ep);
}
