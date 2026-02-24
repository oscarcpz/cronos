package com.cronos.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsResponse {

    private long activeEmployees;
    private long openProjects;
    private long closedProjects;
    private BigDecimal hoursCurrentMonth;
    private BigDecimal costCurrentMonth;
    private List<ProjectProgressItem> projectProgress;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProjectProgressItem {
        private Long projectId;
        private String projectName;
        private String workOrder;
        private BigDecimal totalHours;
        private BigDecimal totalCost;
        private BigDecimal billingAmount;
    }
}
