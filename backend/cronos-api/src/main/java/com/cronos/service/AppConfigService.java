package com.cronos.service;

import com.cronos.dto.request.AppConfigRequest;
import com.cronos.dto.response.AppConfigResponse;
import com.cronos.exception.ResourceNotFoundException;
import com.cronos.model.AppConfig;
import com.cronos.repository.AppConfigRepository;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class AppConfigService {

    private static final Logger log = LogManager.getLogger(AppConfigService.class);

    private final AppConfigRepository appConfigRepository;

    @Transactional(readOnly = true)
    public List<AppConfigResponse> findAll() {
        return appConfigRepository.findAll().stream()
                .map(this::toResponse)
                .sorted((a, b) -> a.getKey().compareTo(b.getKey()))
                .toList();
    }

    public AppConfigResponse update(String key, AppConfigRequest request) {
        AppConfig config = appConfigRepository.findById(key)
                .orElseThrow(() -> new ResourceNotFoundException("Parámetro de configuración '" + key + "' no encontrado"));
        config.setValue(request.getValue());
        config = appConfigRepository.save(config);
        log.info("Parámetro de configuración actualizado: {} = {}", key, request.getValue());
        return toResponse(config);
    }

    @Transactional(readOnly = true)
    public BigDecimal getDecimalValue(String key, BigDecimal defaultValue) {
        return appConfigRepository.findById(key)
                .map(c -> {
                    try {
                        return new BigDecimal(c.getValue());
                    } catch (NumberFormatException e) {
                        log.warn("Valor no numérico para la clave '{}': '{}'. Usando valor por defecto: {}",
                                key, c.getValue(), defaultValue);
                        return defaultValue;
                    }
                })
                .orElse(defaultValue);
    }

    private AppConfigResponse toResponse(AppConfig config) {
        AppConfigResponse response = new AppConfigResponse();
        response.setKey(config.getKey());
        response.setValue(config.getValue());
        response.setDescription(config.getDescription());
        response.setUpdatedAt(config.getUpdatedAt());
        return response;
    }
}
