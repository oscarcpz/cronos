package com.cronos.repository;

import com.cronos.model.EmployeeProject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmployeeProjectRepository extends JpaRepository<EmployeeProject, Long> {

    List<EmployeeProject> findByEmployeeId(Long employeeId);

    List<EmployeeProject> findByProjectId(Long projectId);

    List<EmployeeProject> findByProjectIdAndIsActiveTrue(Long projectId);

    List<EmployeeProject> findByEmployeeIdAndIsActiveTrue(Long employeeId);

    @Query("SELECT ep FROM EmployeeProject ep WHERE ep.employee.id = :employeeId " +
           "AND ep.project.id = :projectId AND ep.isActive = true")
    Optional<EmployeeProject> findActiveAssignment(
            @Param("employeeId") Long employeeId,
            @Param("projectId") Long projectId);
}
