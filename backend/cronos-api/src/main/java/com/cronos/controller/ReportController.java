package com.cronos.controller;

import com.cronos.dto.request.BillingReportRequest;
import com.cronos.dto.response.BillingReportResponse;
import com.cronos.dto.response.DashboardStatsResponse;
import com.cronos.service.ReportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private static final Logger log = LogManager.getLogger(ReportController.class);

    private final ReportService reportService;

    @GetMapping("/dashboard")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'FINANCIERO', 'EMPLEADO')")
    public ResponseEntity<DashboardStatsResponse> getDashboard() {
        log.debug("GET /api/reports/dashboard");
        return ResponseEntity.ok(reportService.getDashboardStats());
    }

    @PostMapping("/billing")
    @PreAuthorize("hasAnyRole('ADMIN', 'FINANCIERO', 'MANAGER')")
    public ResponseEntity<BillingReportResponse> generateBillingReport(
            @Valid @RequestBody BillingReportRequest request) {
        log.debug("POST /api/reports/billing - from: {}, to: {}", request.getFrom(), request.getTo());
        return ResponseEntity.ok(reportService.generateBillingReport(request));
    }

    @PostMapping("/billing/export/pdf")
    @PreAuthorize("hasAnyRole('ADMIN', 'FINANCIERO', 'MANAGER')")
    public ResponseEntity<byte[]> exportBillingPdf(
            @Valid @RequestBody BillingReportRequest request) {
        log.debug("POST /api/reports/billing/export/pdf");

        BillingReportResponse report = reportService.generateBillingReport(request);
        byte[] pdf = reportService.exportToPdf(report);

        String filename = String.format("facturacion_%s_%s.pdf", request.getFrom(), request.getTo());

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDisposition(ContentDisposition.attachment().filename(filename).build());
        headers.setContentLength(pdf.length);

        return ResponseEntity.ok().headers(headers).body(pdf);
    }

    @PostMapping("/billing/export/excel")
    @PreAuthorize("hasAnyRole('ADMIN', 'FINANCIERO', 'MANAGER')")
    public ResponseEntity<byte[]> exportBillingExcel(
            @Valid @RequestBody BillingReportRequest request) {
        log.debug("POST /api/reports/billing/export/excel");

        BillingReportResponse report = reportService.generateBillingReport(request);
        byte[] excel = reportService.exportToExcel(report);

        String filename = String.format("facturacion_%s_%s.xlsx", request.getFrom(), request.getTo());

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
        headers.setContentDisposition(ContentDisposition.attachment().filename(filename).build());
        headers.setContentLength(excel.length);

        return ResponseEntity.ok().headers(headers).body(excel);
    }
}
