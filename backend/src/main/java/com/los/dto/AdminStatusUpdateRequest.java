package com.los.dto;

import jakarta.validation.constraints.NotBlank;

public class AdminStatusUpdateRequest {
    @NotBlank
    private String status;

    private String remarks;

    public AdminStatusUpdateRequest() {}

    public AdminStatusUpdateRequest(String status, String remarks) {
        this.status = status;
        this.remarks = remarks;
    }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
