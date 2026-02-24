package com.cronos.mapper;

import com.cronos.dto.response.SickLeaveResponse;
import com.cronos.model.SickLeave;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface SickLeaveMapper {

    @Mapping(target = "employeeId", source = "employee.id")
    @Mapping(target = "employeeFullName", expression = "java(sl.getEmployee().getFirstName() + \" \" + sl.getEmployee().getLastName())")
    SickLeaveResponse toResponse(SickLeave sl);

    List<SickLeaveResponse> toResponseList(List<SickLeave> sickLeaves);
}
