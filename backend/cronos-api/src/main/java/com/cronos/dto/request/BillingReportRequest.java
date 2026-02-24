package com.cronos.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class BillingReportRequest {

    @NotNull(message = "La fecha de inicio es obligatoria")
    private LocalDate from;

    @NotNull(message = "La fecha de fin es obligatoria")
    private LocalDate to;

    private List<Long> projectIds;

    private List<Long> employeeIds;
}
