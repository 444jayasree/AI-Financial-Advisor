package com.aifinancialadvisor.backend.controller;

import com.aifinancialadvisor.backend.service.AdvisorService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/advisor")
@CrossOrigin(origins = "http://localhost:5173")
public class AdvisorController {

    private final AdvisorService advisorService;

    public AdvisorController(AdvisorService advisorService) {
        this.advisorService = advisorService;
    }

    @GetMapping
    public Map<String, Object> getAdvice() {
        return advisorService.getFinancialAdvice();
    }
}