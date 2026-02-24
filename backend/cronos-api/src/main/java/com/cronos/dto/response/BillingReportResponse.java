package com.cronos.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BillingReportResponse {

    private LocalDate from;
    private LocalDate to;
    private List<ProjectBillingSummary> projects;
    private BigDecimal totalCost;
    private BigDecimal totalBillingAmount;
    private BigDecimal margin;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProjectBillingSummary {
        private Long projectId;
        private String projectName;
        private String workOrder;
        private BigDecimal totalHours;
        private BigDecimal totalCost;
        private BigDecimal billingAmount;
        private List<EmployeeBillingSummary> employees;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EmployeeBillingSummary {
        private Long employeeId;
        private String employeeFullName;
        private BigDecimal dailyRate;
        private BigDecimal totalHours;
        private BigDecimal totalCost;
    }
}
