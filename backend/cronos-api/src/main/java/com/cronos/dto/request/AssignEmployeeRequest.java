package com.cronos.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class AssignEmployeeRequest {

    @NotNull(message = "El empleado es obligatorio")
    private Long employeeId;

    @NotNull(message = "La fecha de inicio es obligatoria")
    private LocalDate startDate;

    private LocalDate endDate;

    private String role;
}
