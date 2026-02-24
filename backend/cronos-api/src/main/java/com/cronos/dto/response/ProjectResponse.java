package com.cronos.dto.response;

import com.cronos.model.ProjectStatus;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class ProjectResponse {

    private Long id;
    private String name;
    private String description;
    private String workOrder;
    private LocalDate startDate;
    private LocalDate endDate;
    private ProjectStatus status;
    private BigDecimal billingAmount;
    private List<EmployeeProjectResponse> assignedEmployees;
}
