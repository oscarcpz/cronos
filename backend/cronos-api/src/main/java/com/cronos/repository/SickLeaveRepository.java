package com.cronos.repository;

import com.cronos.model.SickLeave;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface SickLeaveRepository extends JpaRepository<SickLeave, Long> {

    List<SickLeave> findByEmployeeId(Long employeeId);

    List<SickLeave> findByEmployeeIdOrderByStartDateDesc(Long employeeId);

    @Query("SELECT sl FROM SickLeave sl WHERE sl.employee.id = :employeeId " +
           "AND sl.startDate <= :to AND (sl.endDate IS NULL OR sl.endDate >= :from)")
    List<SickLeave> findByEmployeeIdAndDateRange(
            @Param("employeeId") Long employeeId,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to);

    @Query("SELECT sl FROM SickLeave sl WHERE sl.endDate IS NULL")
    List<SickLeave> findActiveSickLeaves();
}
