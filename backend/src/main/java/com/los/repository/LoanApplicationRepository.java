package com.los.repository;

import com.los.model.LoanApplication;
import com.los.model.LoanStatus;
import com.los.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LoanApplicationRepository extends JpaRepository<LoanApplication, Long> {
    List<LoanApplication> findByCustomerOrderByAppliedAtDesc(User customer);
    List<LoanApplication> findByStatusOrderByAppliedAtDesc(LoanStatus status);
    List<LoanApplication> findAllByOrderByAppliedAtDesc();
}
