package com.cronos.dto.response;

import lombok.Data;

import java.time.Instant;
import java.time.LocalDate;

@Data
public class SickLeaveResponse {

    private Long id;
    private Long employeeId;
    private String employeeFullName;
    private LocalDate startDate;
    private LocalDate endDate;
    private String notes;
    private Instant createdAt;
}
