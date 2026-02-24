package com.cronos.mapper;

import com.cronos.dto.response.TimeEntryResponse;
import com.cronos.model.TimeEntry;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface TimeEntryMapper {

    @Mapping(target = "employeeId", source = "employee.id")
    @Mapping(target = "employeeFullName", expression = "java(te.getEmployee().getFirstName() + \" \" + te.getEmployee().getLastName())")
    @Mapping(target = "projectId", source = "project.id")
    @Mapping(target = "projectName", source = "project.name")
    @Mapping(target = "workOrder", source = "project.workOrder")
    TimeEntryResponse toResponse(TimeEntry te);

    List<TimeEntryResponse> toResponseList(List<TimeEntry> timeEntries);
}
