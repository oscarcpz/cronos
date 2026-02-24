package com.cronos.mapper;

import com.cronos.dto.response.VacationResponse;
import com.cronos.model.Vacation;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface VacationMapper {

    @Mapping(target = "employeeId", source = "employee.id")
    @Mapping(target = "employeeFullName", expression = "java(v.getEmployee().getFirstName() + \" \" + v.getEmployee().getLastName())")
    VacationResponse toResponse(Vacation v);

    List<VacationResponse> toResponseList(List<Vacation> vacations);
}
