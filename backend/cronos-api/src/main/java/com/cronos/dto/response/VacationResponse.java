package com.cronos.dto.response;

import com.cronos.model.VacationType;
import lombok.Data;

import java.time.Instant;
import java.time.LocalDate;

@Data
public class VacationResponse {

    private Long id;
    private Long employeeId;
    private String employeeFullName;
    private VacationType type;
    private LocalDate startDate;
    private LocalDate endDate;
    private String notes;
    private Instant createdAt;
}
