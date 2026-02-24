package com.cronos.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class EmployeeRequest {

    @NotBlank(message = "El nombre es obligatorio")
    private String firstName;

    @NotBlank(message = "Los apellidos son obligatorios")
    private String lastName;

    @Email(message = "El email no tiene formato válido")
    @NotBlank(message = "El email es obligatorio")
    private String email;

    private String phone;

    @NotNull(message = "La fecha de incorporación es obligatoria")
    private LocalDate joinDate;

    private LocalDate leaveDate;

    private BigDecimal dailyRate;

    private BigDecimal companyCost;

    private BigDecimal annualSalary;

    private BigDecimal bonus;

    private String keycloakUserId;
}
