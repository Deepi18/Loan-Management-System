package com.los.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "loan_applications")
public class LoanApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "customer_id", nullable = false)
    @JsonIgnoreProperties({"password", "createdAt", "role", "email"})
    private User customer;

    @NotBlank
    @Column(name = "loan_type", nullable = false)
    private String loanType;

    @NotNull
    @DecimalMin(value = "0.0", inclusive = false)
    @Column(nullable = false)
    private BigDecimal amount;

    @NotNull
    @DecimalMin(value = "0.0", inclusive = true)
    @Column(name = "interest_rate", nullable = false)
    private BigDecimal interestRate;

    @NotNull
    @Min(1)
    @Column(name = "duration_months", nullable = false)
    private Integer durationMonths;

    @Enumerated(EnumType.STRING)
    @Column(length = 20, nullable = false)
    private LoanStatus status = LoanStatus.PENDING;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    @Column(columnDefinition = "TEXT", name = "personal_details")
    private String personalDetails;

    @CreationTimestamp
    @Column(name = "applied_at", updatable = false)
    private LocalDateTime appliedAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "loanApplication", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JsonIgnoreProperties("loanApplication")
    private List<Document> documents = new ArrayList<>();

    public LoanApplication() {}

    public LoanApplication(Long id, User customer, String loanType, BigDecimal amount, BigDecimal interestRate,
                           Integer durationMonths, LoanStatus status, String remarks, String personalDetails, LocalDateTime appliedAt,
                           LocalDateTime updatedAt, List<Document> documents) {
        this.id = id;
        this.customer = customer;
        this.loanType = loanType;
        this.amount = amount;
        this.interestRate = interestRate;
        this.durationMonths = durationMonths;
        this.status = status != null ? status : LoanStatus.PENDING;
        this.remarks = remarks;
        this.personalDetails = personalDetails;
        this.appliedAt = appliedAt;
        this.updatedAt = updatedAt;
        this.documents = documents != null ? documents : new ArrayList<>();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getCustomer() { return customer; }
    public void setCustomer(User customer) { this.customer = customer; }

    public String getLoanType() { return loanType; }
    public void setLoanType(String loanType) { this.loanType = loanType; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public BigDecimal getInterestRate() { return interestRate; }
    public void setInterestRate(BigDecimal interestRate) { this.interestRate = interestRate; }

    public Integer getDurationMonths() { return durationMonths; }
    public void setDurationMonths(Integer durationMonths) { this.durationMonths = durationMonths; }

    public LoanStatus getStatus() { return status; }
    public void setStatus(LoanStatus status) { this.status = status; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }

    public String getPersonalDetails() { return personalDetails; }
    public void setPersonalDetails(String personalDetails) { this.personalDetails = personalDetails; }

    public LocalDateTime getAppliedAt() { return appliedAt; }
    public void setAppliedAt(LocalDateTime appliedAt) { this.appliedAt = appliedAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public List<Document> getDocuments() { return documents; }
    public void setDocuments(List<Document> documents) { this.documents = documents; }

    public static LoanApplicationBuilder builder() {
        return new LoanApplicationBuilder();
    }

    public static class LoanApplicationBuilder {
        private Long id;
        private User customer;
        private String loanType;
        private BigDecimal amount;
        private BigDecimal interestRate;
        private Integer durationMonths;
        private LoanStatus status;
        private String remarks;
        private String personalDetails;
        private LocalDateTime appliedAt;
        private LocalDateTime updatedAt;
        private List<Document> documents = new ArrayList<>();

        public LoanApplicationBuilder id(Long id) { this.id = id; return this; }
        public LoanApplicationBuilder customer(User customer) { this.customer = customer; return this; }
        public LoanApplicationBuilder loanType(String loanType) { this.loanType = loanType; return this; }
        public LoanApplicationBuilder amount(BigDecimal amount) { this.amount = amount; return this; }
        public LoanApplicationBuilder interestRate(BigDecimal interestRate) { this.interestRate = interestRate; return this; }
        public LoanApplicationBuilder durationMonths(Integer durationMonths) { this.durationMonths = durationMonths; return this; }
        public LoanApplicationBuilder status(LoanStatus status) { this.status = status; return this; }
        public LoanApplicationBuilder remarks(String remarks) { this.remarks = remarks; return this; }
        public LoanApplicationBuilder personalDetails(String personalDetails) { this.personalDetails = personalDetails; return this; }
        public LoanApplicationBuilder appliedAt(LocalDateTime appliedAt) { this.appliedAt = appliedAt; return this; }
        public LoanApplicationBuilder updatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; return this; }
        public LoanApplicationBuilder documents(List<Document> documents) { this.documents = documents; return this; }

        public LoanApplication build() {
            return new LoanApplication(id, customer, loanType, amount, interestRate, durationMonths, status, remarks, personalDetails, appliedAt, updatedAt, documents);
        }
    }
}
