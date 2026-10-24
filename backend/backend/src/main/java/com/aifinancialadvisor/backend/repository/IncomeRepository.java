package com.aifinancialadvisor.backend.repository;

import com.aifinancialadvisor.backend.entity.Income;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface IncomeRepository extends JpaRepository<Income, Long> {

    List<Income> findByUser_Id(Long userId);
}