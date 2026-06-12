package com.aryavarta.evconnect.repository;

import com.aryavarta.evconnect.entity.History;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HistoryRepository extends JpaRepository<History, Long> {
    List<History> findAllByOrderByCreatedAtDesc();
}