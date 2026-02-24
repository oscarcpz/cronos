package com.cronos.repository;

import com.cronos.model.Employee;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    Optional<Employee> findByEmail(String email);

    Optional<Employee> findByKeycloakUserId(String keycloakUserId);

    List<Employee> findByIsActiveTrue();

    Page<Employee> findAll(Pageable pageable);

    @Query("SELECT e FROM Employee e WHERE " +
           "(:search IS NULL OR LOWER(e.firstName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(e.lastName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(e.email) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Employee> findBySearchTerm(@Param("search") String search, Pageable pageable);

    @Query("SELECT e FROM Employee e JOIN e.employeeProjects ep " +
           "WHERE ep.project.id = :projectId AND ep.isActive = true")
    List<Employee> findActiveByProjectId(@Param("projectId") Long projectId);
}
