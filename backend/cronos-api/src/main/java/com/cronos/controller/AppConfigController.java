package com.cronos.controller;

import com.cronos.dto.request.AppConfigRequest;
import com.cronos.dto.response.AppConfigResponse;
import com.cronos.service.AppConfigService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/config")
@RequiredArgsConstructor
public class AppConfigController {

    private static final Logger log = LogManager.getLogger(AppConfigController.class);

    private final AppConfigService appConfigService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AppConfigResponse>> findAll() {
        log.debug("GET /api/config");
        return ResponseEntity.ok(appConfigService.findAll());
    }

    @PutMapping("/{key}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AppConfigResponse> update(
            @PathVariable String key,
            @Valid @RequestBody AppConfigRequest request) {
        log.debug("PUT /api/config/{} = {}", key, request.getValue());
        return ResponseEntity.ok(appConfigService.update(key, request));
    }
}
