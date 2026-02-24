package com.cronos.dto.response;

import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Data
public class TimeEntryResponse {

    private Long id;
    private Long employeeId;
    private String employeeFullName;
    private Long projectId;
    private String projectName;
    private String workOrder;
    private LocalDate entryDate;
    private BigDecimal hours;
    private String notes;
    private Instant createdAt;
}
