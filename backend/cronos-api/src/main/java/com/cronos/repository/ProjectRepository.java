package com.cronos.repository;

import com.cronos.model.Project;
import com.cronos.model.ProjectStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {

    Optional<Project> findByWorkOrder(String workOrder);

    List<Project> findByStatus(ProjectStatus status);

    Page<Project> findByStatus(ProjectStatus status, Pageable pageable);

    @Query("SELECT p FROM Project p WHERE p.status = 'ABIERTO' " +
           "AND (p.endDate IS NULL OR p.endDate >= :date)")
    List<Project> findActiveProjects(@Param("date") LocalDate date);

    @Query("SELECT p FROM Project p WHERE " +
           "(:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(p.workOrder) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Project> findBySearchTerm(@Param("search") String search, Pageable pageable);
}
