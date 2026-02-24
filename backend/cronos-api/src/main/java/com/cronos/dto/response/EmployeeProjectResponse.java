package com.cronos.dto.response;

import lombok.Data;

import java.time.LocalDate;

@Data
public class EmployeeProjectResponse {

    private Long id;
    private Long employeeId;
    private String employeeFullName;
    private Long projectId;
    private String projectName;
    private String workOrder;
    private LocalDate startDate;
    private LocalDate endDate;
    private String role;
    private Boolean isActive;
}
