package com.los.service;

import com.los.dto.LoanApplicationRequest;
import com.los.model.LoanApplication;
import com.los.model.LoanStatus;
import com.los.model.User;
import com.los.repository.LoanApplicationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class LoanApplicationService {

    @Autowired
    private LoanApplicationRepository loanApplicationRepository;

    @Transactional
    public LoanApplication applyForLoan(LoanApplicationRequest request, User customer) {
        LoanApplication loan = LoanApplication.builder()
                .customer(customer)
                .loanType(request.getLoanType())
                .amount(request.getAmount())
                .interestRate(request.getInterestRate())
                .durationMonths(request.getDurationMonths())
                .personalDetails(request.getPersonalDetails())
                .status(LoanStatus.PENDING)
                .build();
        return loanApplicationRepository.save(loan);
    }

    @Transactional(readOnly = true)
    public List<LoanApplication> getCustomerApplications(User customer) {
        return loanApplicationRepository.findByCustomerOrderByAppliedAtDesc(customer);
    }

    @Transactional(readOnly = true)
    public List<LoanApplication> getAllApplications() {
        return loanApplicationRepository.findAllByOrderByAppliedAtDesc();
    }

    @Transactional(readOnly = true)
    public List<LoanApplication> getApplicationsByStatus(LoanStatus status) {
        return loanApplicationRepository.findByStatusOrderByAppliedAtDesc(status);
    }

    @Transactional(readOnly = true)
    public Optional<LoanApplication> getApplicationById(Long id) {
        return loanApplicationRepository.findById(id);
    }

    @Transactional
    public LoanApplication updateApplicationStatus(Long id, LoanStatus status, String remarks) {
        LoanApplication loan = loanApplicationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Loan application not found with ID: " + id));
        
        loan.setStatus(status);
        loan.setRemarks(remarks);
        return loanApplicationRepository.save(loan);
    }
}
