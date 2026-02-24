package com.cronos.service;

import com.cronos.dto.request.BillingReportRequest;
import com.cronos.dto.response.BillingReportResponse;
import com.cronos.dto.response.BillingReportResponse.EmployeeBillingSummary;
import com.cronos.dto.response.BillingReportResponse.ProjectBillingSummary;
import com.cronos.dto.response.DashboardStatsResponse;
import com.cronos.repository.EmployeeRepository;
import com.cronos.repository.ProjectRepository;
import com.cronos.repository.TimeEntryRepository;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.UnitValue;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class ReportService {

    private static final Logger log = LogManager.getLogger(ReportService.class);

    private final TimeEntryRepository timeEntryRepository;
    private final EmployeeRepository employeeRepository;
    private final ProjectRepository projectRepository;

    public BillingReportResponse generateBillingReport(BillingReportRequest request) {
        log.info("Generando informe de facturación: {} - {}", request.getFrom(), request.getTo());

        List<Object[]> rawData;
        if (request.getProjectIds() != null && !request.getProjectIds().isEmpty()) {
            rawData = timeEntryRepository.findBillingDataBetweenForProjects(
                    request.getFrom(), request.getTo(), request.getProjectIds());
        } else {
            rawData = timeEntryRepository.findBillingDataBetween(request.getFrom(), request.getTo());
        }

        // Agrupar por proyecto
        Map<Long, ProjectBillingSummary.ProjectBillingSummaryBuilder> projectMap = new LinkedHashMap<>();
        Map<Long, Map<Long, EmployeeBillingSummary.EmployeeBillingSummaryBuilder>> employeeMap = new LinkedHashMap<>();

        for (Object[] row : rawData) {
            Long employeeId = ((Number) row[0]).longValue();
            Long projectId = ((Number) row[1]).longValue();
            String firstName = (String) row[2];
            String lastName = (String) row[3];
            String projectName = (String) row[4];
            String workOrder = (String) row[5];
            BigDecimal totalHours = (BigDecimal) row[6];
            BigDecimal dailyRate = row[7] != null ? (BigDecimal) row[7] : BigDecimal.ZERO;
            BigDecimal billingAmount = row[8] != null ? (BigDecimal) row[8] : BigDecimal.ZERO;

            // Coste = horas × tarifa diaria / 8 (horas laborables por día)
            BigDecimal employeeCost = totalHours.multiply(dailyRate)
                    .divide(new BigDecimal("8"), 2, RoundingMode.HALF_UP);

            // Acumular por proyecto
            projectMap.computeIfAbsent(projectId, pid ->
                    ProjectBillingSummary.builder()
                            .projectId(projectId)
                            .projectName(projectName)
                            .workOrder(workOrder)
                            .totalHours(BigDecimal.ZERO)
                            .totalCost(BigDecimal.ZERO)
                            .billingAmount(billingAmount));

            ProjectBillingSummary.ProjectBillingSummaryBuilder projectBuilder = projectMap.get(projectId);
            // Actualizar horas y coste del proyecto
            projectBuilder.totalHours(projectBuilder.build().getTotalHours().add(totalHours));
            projectBuilder.totalCost(projectBuilder.build().getTotalCost().add(employeeCost));

            // Acumular por empleado dentro del proyecto
            employeeMap.computeIfAbsent(projectId, pid -> new LinkedHashMap<>());
            employeeMap.get(projectId).computeIfAbsent(employeeId, eid ->
                    EmployeeBillingSummary.builder()
                            .employeeId(employeeId)
                            .employeeFullName(firstName + " " + lastName)
                            .dailyRate(dailyRate)
                            .totalHours(BigDecimal.ZERO)
                            .totalCost(BigDecimal.ZERO));

            EmployeeBillingSummary.EmployeeBillingSummaryBuilder empBuilder =
                    employeeMap.get(projectId).get(employeeId);
            empBuilder.totalHours(empBuilder.build().getTotalHours().add(totalHours));
            empBuilder.totalCost(empBuilder.build().getTotalCost().add(employeeCost));
        }

        // Construir lista de proyectos con sus empleados
        List<ProjectBillingSummary> projects = new ArrayList<>();
        BigDecimal totalCost = BigDecimal.ZERO;
        BigDecimal totalBilling = BigDecimal.ZERO;

        for (Map.Entry<Long, ProjectBillingSummary.ProjectBillingSummaryBuilder> entry : projectMap.entrySet()) {
            Long projectId = entry.getKey();
            List<EmployeeBillingSummary> employees = employeeMap.getOrDefault(projectId, Collections.emptyMap())
                    .values().stream()
                    .map(EmployeeBillingSummary.EmployeeBillingSummaryBuilder::build)
                    .toList();

            ProjectBillingSummary summary = entry.getValue()
                    .employees(employees)
                    .build();
            projects.add(summary);

            totalCost = totalCost.add(summary.getTotalCost());
            totalBilling = totalBilling.add(summary.getBillingAmount() != null
                    ? summary.getBillingAmount() : BigDecimal.ZERO);
        }

        BigDecimal margin = totalBilling.subtract(totalCost);

        return BillingReportResponse.builder()
                .from(request.getFrom())
                .to(request.getTo())
                .projects(projects)
                .totalCost(totalCost)
                .totalBillingAmount(totalBilling)
                .margin(margin)
                .build();
    }

    public byte[] exportToPdf(BillingReportResponse report) {
        log.info("Exportando informe a PDF");
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdfDoc = new PdfDocument(writer);
            Document document = new Document(pdfDoc);

            document.add(new Paragraph("INFORME DE FACTURACIÓN - CRONOS")
                    .setBold().setFontSize(18));
            document.add(new Paragraph(String.format("Período: %s - %s",
                    report.getFrom(), report.getTo())).setFontSize(12));
            document.add(new Paragraph(" "));

            for (ProjectBillingSummary project : report.getProjects()) {
                document.add(new Paragraph("Proyecto: " + project.getProjectName()
                        + " (" + project.getWorkOrder() + ")").setBold());

                Table table = new Table(UnitValue.createPercentArray(new float[]{40, 15, 20, 25}))
                        .useAllAvailableWidth();
                table.addHeaderCell(new Cell().add(new Paragraph("Empleado").setBold()));
                table.addHeaderCell(new Cell().add(new Paragraph("Horas").setBold()));
                table.addHeaderCell(new Cell().add(new Paragraph("Tarifa/día (€)").setBold()));
                table.addHeaderCell(new Cell().add(new Paragraph("Coste (€)").setBold()));

                for (EmployeeBillingSummary emp : project.getEmployees()) {
                    table.addCell(emp.getEmployeeFullName());
                    table.addCell(emp.getTotalHours().toString());
                    table.addCell(emp.getDailyRate() != null ? emp.getDailyRate().toString() : "-");
                    table.addCell(emp.getTotalCost().setScale(2, RoundingMode.HALF_UP).toString());
                }

                document.add(table);
                document.add(new Paragraph(String.format("Coste total: %.2f € | Facturación: %.2f €",
                        project.getTotalCost(),
                        project.getBillingAmount() != null ? project.getBillingAmount() : BigDecimal.ZERO)));
                document.add(new Paragraph(" "));
            }

            document.add(new Paragraph(String.format(
                    "RESUMEN: Coste total: %.2f € | Facturación total: %.2f € | Margen: %.2f €",
                    report.getTotalCost(), report.getTotalBillingAmount(), report.getMargin())).setBold());

            document.close();
            return baos.toByteArray();
        } catch (IOException e) {
            log.error("Error generando PDF: {}", e.getMessage(), e);
            throw new RuntimeException("Error generando el informe PDF", e);
        }
    }

    public byte[] exportToExcel(BillingReportResponse report) {
        log.info("Exportando informe a Excel");
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream baos = new ByteArrayOutputStream()) {

            CellStyle headerStyle = workbook.createCellStyle();
            org.apache.poi.ss.usermodel.Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);

            // Hoja resumen
            Sheet summarySheet = workbook.createSheet("Resumen");
            int rowIdx = 0;
            Row titleRow = summarySheet.createRow(rowIdx++);
            titleRow.createCell(0).setCellValue("INFORME DE FACTURACIÓN - CRONOS");
            summarySheet.createRow(rowIdx++).createCell(0)
                    .setCellValue("Período: " + report.getFrom() + " - " + report.getTo());
            rowIdx++;

            Row headerRow = summarySheet.createRow(rowIdx++);
            String[] headers = {"Proyecto", "Work Order", "Total Horas", "Coste Total (€)", "Facturación (€)", "Margen (€)"};
            for (int i = 0; i < headers.length; i++) {
                org.apache.poi.ss.usermodel.Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            for (ProjectBillingSummary project : report.getProjects()) {
                Row row = summarySheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(project.getProjectName());
                row.createCell(1).setCellValue(project.getWorkOrder());
                row.createCell(2).setCellValue(project.getTotalHours().doubleValue());
                row.createCell(3).setCellValue(project.getTotalCost().setScale(2, RoundingMode.HALF_UP).doubleValue());
                BigDecimal billing = project.getBillingAmount() != null
                        ? project.getBillingAmount() : BigDecimal.ZERO;
                row.createCell(4).setCellValue(billing.doubleValue());
                row.createCell(5).setCellValue(billing.subtract(project.getTotalCost()).doubleValue());
            }

            // Auto-size columnas
            for (int i = 0; i < headers.length; i++) {
                summarySheet.autoSizeColumn(i);
            }

            // Hoja detalle
            Sheet detailSheet = workbook.createSheet("Detalle por empleado");
            rowIdx = 0;
            Row detailHeader = detailSheet.createRow(rowIdx++);
            String[] detailHeaders = {"Proyecto", "Work Order", "Empleado", "Tarifa/día (€)", "Horas", "Coste (€)"};
            for (int i = 0; i < detailHeaders.length; i++) {
                org.apache.poi.ss.usermodel.Cell cell = detailHeader.createCell(i);
                cell.setCellValue(detailHeaders[i]);
                cell.setCellStyle(headerStyle);
            }

            for (ProjectBillingSummary project : report.getProjects()) {
                for (EmployeeBillingSummary emp : project.getEmployees()) {
                    Row row = detailSheet.createRow(rowIdx++);
                    row.createCell(0).setCellValue(project.getProjectName());
                    row.createCell(1).setCellValue(project.getWorkOrder());
                    row.createCell(2).setCellValue(emp.getEmployeeFullName());
                    row.createCell(3).setCellValue(emp.getDailyRate() != null
                            ? emp.getDailyRate().doubleValue() : 0);
                    row.createCell(4).setCellValue(emp.getTotalHours().doubleValue());
                    row.createCell(5).setCellValue(emp.getTotalCost().setScale(2, RoundingMode.HALF_UP).doubleValue());
                }
            }

            for (int i = 0; i < detailHeaders.length; i++) {
                detailSheet.autoSizeColumn(i);
            }

            workbook.write(baos);
            return baos.toByteArray();
        } catch (IOException e) {
            log.error("Error generando Excel: {}", e.getMessage(), e);
            throw new RuntimeException("Error generando el informe Excel", e);
        }
    }

    public DashboardStatsResponse getDashboardStats() {
        long activeEmployees = employeeRepository.findByIsActiveTrue().size();
        long openProjects = projectRepository.findByStatus(com.cronos.model.ProjectStatus.ABIERTO).size();
        long closedProjects = projectRepository.findByStatus(com.cronos.model.ProjectStatus.CERRADO).size();

        YearMonth currentMonth = YearMonth.now();
        LocalDate from = currentMonth.atDay(1);
        LocalDate to = currentMonth.atEndOfMonth();

        List<Object[]> billingData = timeEntryRepository.findBillingDataBetween(from, to);
        BigDecimal hoursCurrentMonth = BigDecimal.ZERO;
        BigDecimal costCurrentMonth = BigDecimal.ZERO;

        for (Object[] row : billingData) {
            BigDecimal totalHours = (BigDecimal) row[6];
            BigDecimal dailyRate = row[7] != null ? (BigDecimal) row[7] : BigDecimal.ZERO;
            hoursCurrentMonth = hoursCurrentMonth.add(totalHours);
            costCurrentMonth = costCurrentMonth.add(
                    totalHours.multiply(dailyRate).divide(new BigDecimal("8"), 2, RoundingMode.HALF_UP));
        }

        List<DashboardStatsResponse.ProjectProgressItem> projectProgress =
                projectRepository.findActiveProjects(LocalDate.now()).stream()
                        .map(p -> DashboardStatsResponse.ProjectProgressItem.builder()
                                .projectId(p.getId())
                                .projectName(p.getName())
                                .workOrder(p.getWorkOrder())
                                .totalHours(BigDecimal.ZERO)
                                .totalCost(BigDecimal.ZERO)
                                .billingAmount(p.getBillingAmount())
                                .build())
                        .toList();

        return DashboardStatsResponse.builder()
                .activeEmployees(activeEmployees)
                .openProjects(openProjects)
                .closedProjects(closedProjects)
                .hoursCurrentMonth(hoursCurrentMonth)
                .costCurrentMonth(costCurrentMonth)
                .projectProgress(projectProgress)
                .build();
    }
}
