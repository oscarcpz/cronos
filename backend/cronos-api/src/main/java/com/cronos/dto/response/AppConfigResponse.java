package com.cronos.dto.response;

import lombok.Data;

import java.time.Instant;

@Data
public class AppConfigResponse {
    private String key;
    private String value;
    private String description;
    private Instant updatedAt;
}
