package com.cronos.dto.request;

import com.cronos.model.ProjectStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ProjectRequest {

    @NotBlank(message = "El nombre del proyecto es obligatorio")
    private String name;

    private String description;

    @NotBlank(message = "El work order es obligatorio")
    private String workOrder;

    @NotNull(message = "La fecha de inicio es obligatoria")
    private LocalDate startDate;

    private LocalDate endDate;

    private ProjectStatus status;

    private BigDecimal billingAmount;
}
