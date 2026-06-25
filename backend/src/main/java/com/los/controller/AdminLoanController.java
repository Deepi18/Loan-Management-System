package com.los.controller;

import com.los.dto.AdminStatusUpdateRequest;
import com.los.dto.MessageResponse;
import com.los.model.LoanApplication;
import com.los.model.LoanStatus;
import com.los.service.LoanApplicationService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/admin/loans")
@PreAuthorize("hasRole('ADMIN')")
public class AdminLoanController {

    @Autowired
    private LoanApplicationService loanApplicationService;

    @GetMapping
    public ResponseEntity<?> getAllLoans(@RequestParam(value = "status", required = false) String status) {
        if (status != null && !status.trim().isEmpty()) {
            try {
                LoanStatus loanStatus = LoanStatus.valueOf(status.toUpperCase());
                List<LoanApplication> loans = loanApplicationService.getApplicationsByStatus(loanStatus);
                return ResponseEntity.ok(loans);
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(new MessageResponse("Error: Invalid loan status parameter."));
            }
        }
        
        List<LoanApplication> loans = loanApplicationService.getAllApplications();
        return ResponseEntity.ok(loans);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateLoanStatus(@PathVariable Long id,
                                              @Valid @RequestBody AdminStatusUpdateRequest request) {
        try {
            LoanStatus newStatus = LoanStatus.valueOf(request.getStatus().toUpperCase());
            if (newStatus == LoanStatus.PENDING) {
                return ResponseEntity.badRequest().body(new MessageResponse("Error: Cannot set status back to PENDING."));
            }
            
            LoanApplication updatedLoan = loanApplicationService.updateApplicationStatus(id, newStatus, request.getRemarks());
            return ResponseEntity.ok(updatedLoan);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: " + e.getMessage()));
        }
    }
}
