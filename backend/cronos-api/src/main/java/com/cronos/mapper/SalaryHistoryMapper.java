package com.cronos.mapper;

import com.cronos.dto.response.SalaryHistoryResponse;
import com.cronos.model.SalaryHistory;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface SalaryHistoryMapper {

    SalaryHistoryResponse toResponse(SalaryHistory salaryHistory);

    List<SalaryHistoryResponse> toResponseList(List<SalaryHistory> salaryHistories);
}
