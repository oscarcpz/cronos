package com.cronos.repository;

import com.cronos.model.TimeEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TimeEntryRepository extends JpaRepository<TimeEntry, Long> {

    List<TimeEntry> findByEmployeeId(Long employeeId);

    List<TimeEntry> findByProjectId(Long projectId);

    List<TimeEntry> findByEmployeeIdAndEntryDateBetween(Long employeeId, LocalDate from, LocalDate to);

    List<TimeEntry> findByProjectIdAndEntryDateBetween(Long projectId, LocalDate from, LocalDate to);

    List<TimeEntry> findByEmployeeIdAndProjectIdAndEntryDateBetween(
            Long employeeId, Long projectId, LocalDate from, LocalDate to);

    Optional<TimeEntry> findByEmployeeIdAndProjectIdAndEntryDate(
            Long employeeId, Long projectId, LocalDate entryDate);

    @Query("SELECT COALESCE(SUM(te.hours), 0) FROM TimeEntry te " +
           "WHERE te.employee.id = :employeeId AND te.entryDate = :date")
    BigDecimal sumHoursByEmployeeAndDate(
            @Param("employeeId") Long employeeId,
            @Param("date") LocalDate date);

    @Query("SELECT te.employee.id, te.project.id, " +
           "te.employee.firstName, te.employee.lastName, " +
           "te.project.name, te.project.workOrder, " +
           "SUM(te.hours), te.employee.dailyRate, " +
           "te.project.billingAmount " +
           "FROM TimeEntry te " +
           "WHERE te.entryDate BETWEEN :from AND :to " +
           "GROUP BY te.employee.id, te.project.id, " +
           "te.employee.firstName, te.employee.lastName, " +
           "te.project.name, te.project.workOrder, " +
           "te.employee.dailyRate, te.project.billingAmount")
    List<Object[]> findBillingDataBetween(
            @Param("from") LocalDate from,
            @Param("to") LocalDate to);

    @Query("SELECT te.employee.id, te.project.id, " +
           "te.employee.firstName, te.employee.lastName, " +
           "te.project.name, te.project.workOrder, " +
           "SUM(te.hours), te.employee.dailyRate, " +
           "te.project.billingAmount " +
           "FROM TimeEntry te " +
           "WHERE te.entryDate BETWEEN :from AND :to " +
           "AND te.project.id IN :projectIds " +
           "GROUP BY te.employee.id, te.project.id, " +
           "te.employee.firstName, te.employee.lastName, " +
           "te.project.name, te.project.workOrder, " +
           "te.employee.dailyRate, te.project.billingAmount")
    List<Object[]> findBillingDataBetweenForProjects(
            @Param("from") LocalDate from,
            @Param("to") LocalDate to,
            @Param("projectIds") List<Long> projectIds);
}
