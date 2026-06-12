package com.aryavarta.evconnect.controller;

import com.aryavarta.evconnect.dto.HistoryDto;
import com.aryavarta.evconnect.entity.History;
import com.aryavarta.evconnect.repository.HistoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/history")
@CrossOrigin(origins = "*")
public class HistoryController {

    @Autowired
    private HistoryRepository historyRepository;

    @GetMapping
    public List<HistoryDto> getHistory() {
        List<History> historyList = historyRepository.findAllByOrderByCreatedAtDesc();

        return historyList.stream()
                .map(h -> new HistoryDto(
                        h.getId(),
                        h.getDescription(),
                        h.getCreatedAt() != null ? h.getCreatedAt().toString() : ""
                ))
                .toList();
    }
}