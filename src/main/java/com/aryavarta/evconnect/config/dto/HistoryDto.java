package com.aryavarta.evconnect.dto;

public class HistoryDto {

    private Long id;
    private String description;
    private String createdAt;

    public HistoryDto() {
    }

    public HistoryDto(Long id, String description, String createdAt) {
        this.id = id;
        this.description = description;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }
}