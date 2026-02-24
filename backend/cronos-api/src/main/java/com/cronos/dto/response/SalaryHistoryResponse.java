package com.cronos.dto.response;

import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Data
public class SalaryHistoryResponse {

    private Long id;
    private LocalDate effectiveDate;
    private BigDecimal dailyRate;
    private BigDecimal annualSalary;
    private BigDecimal companyCost;
    private BigDecimal bonus;
    private String notes;
    private Instant createdAt;
}
