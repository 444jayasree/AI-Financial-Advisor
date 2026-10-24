package com.aifinancialadvisor.backend.repository;

import com.aifinancialadvisor.backend.entity.Profile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProfileRepository extends JpaRepository<Profile, Long> {
}