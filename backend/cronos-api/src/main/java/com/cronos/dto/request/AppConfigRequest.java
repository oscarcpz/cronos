package com.cronos.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AppConfigRequest {

    @NotBlank(message = "El valor no puede estar vacío")
    private String value;
}
