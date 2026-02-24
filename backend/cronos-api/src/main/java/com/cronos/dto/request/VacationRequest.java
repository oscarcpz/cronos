package com.cronos.dto.request;

import com.cronos.model.VacationType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class VacationRequest {

    @NotNull(message = "El empleado es obligatorio")
    private Long employeeId;

    private VacationType type = VacationType.VACACIONES;

    @NotNull(message = "La fecha de inicio es obligatoria")
    private LocalDate startDate;

    @NotNull(message = "La fecha de fin es obligatoria")
    private LocalDate endDate;

    private String notes;
}
