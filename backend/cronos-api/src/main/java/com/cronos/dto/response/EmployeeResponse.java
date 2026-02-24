package com.cronos.dto.response;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class EmployeeResponse {

    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private LocalDate joinDate;
    private LocalDate leaveDate;
    private Boolean isActive;
    private BigDecimal dailyRate;
    private BigDecimal companyCost;
    private BigDecimal annualSalary;
    private BigDecimal bonus;
    private String keycloakUserId;
    // Margen de beneficio: (tarifa_diaria × dias_laborales) - coste_empresa
    private BigDecimal profitMarginAmount;
    private BigDecimal profitMarginPct;
}
