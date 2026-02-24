package com.cronos.repository;

import com.cronos.model.Vacation;
import com.cronos.model.VacationType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface VacationRepository extends JpaRepository<Vacation, Long> {

    List<Vacation> findByEmployeeId(Long employeeId);

    List<Vacation> findByEmployeeIdAndType(Long employeeId, VacationType type);

    @Query("SELECT v FROM Vacation v WHERE v.employee.id = :employeeId " +
           "AND v.startDate <= :to AND v.endDate >= :from")
    List<Vacation> findByEmployeeIdAndDateRange(
            @Param("employeeId") Long employeeId,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to);

    @Query("SELECT v FROM Vacation v WHERE v.startDate <= :to AND v.endDate >= :from")
    List<Vacation> findByDateRange(
            @Param("from") LocalDate from,
            @Param("to") LocalDate to);
}
