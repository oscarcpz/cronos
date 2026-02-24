package com.cronos.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class TimeEntryRequest {

    @NotNull(message = "El empleado es obligatorio")
    private Long employeeId;

    @NotNull(message = "El proyecto es obligatorio")
    private Long projectId;

    @NotNull(message = "La fecha es obligatoria")
    private LocalDate entryDate;

    @NotNull(message = "Las horas son obligatorias")
    @DecimalMin(value = "0.1", message = "Las horas deben ser al menos 0.1")
    @DecimalMax(value = "24.0", message = "Las horas no pueden superar 24")
    private BigDecimal hours;

    private String notes;
}
