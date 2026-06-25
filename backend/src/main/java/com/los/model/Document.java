package com.los.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "documents")
public class Document {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "loan_application_id", nullable = false)
    @JsonIgnoreProperties("documents")
    private LoanApplication loanApplication;

    @NotBlank
    @Column(name = "document_name", nullable = false)
    private String documentName;

    @NotBlank
    @Column(name = "document_type", nullable = false)
    private String documentType;

    @NotBlank
    @Column(name = "file_path", length = 512, nullable = false)
    private String filePath;

    @CreationTimestamp
    @Column(name = "uploaded_at", updatable = false)
    private LocalDateTime uploadedAt;

    public Document() {}

    public Document(Long id, LoanApplication loanApplication, String documentName, String documentType, String filePath, LocalDateTime uploadedAt) {
        this.id = id;
        this.loanApplication = loanApplication;
        this.documentName = documentName;
        this.documentType = documentType;
        this.filePath = filePath;
        this.uploadedAt = uploadedAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public LoanApplication getLoanApplication() { return loanApplication; }
    public void setLoanApplication(LoanApplication loanApplication) { this.loanApplication = loanApplication; }

    public String getDocumentName() { return documentName; }
    public void setDocumentName(String documentName) { this.documentName = documentName; }

    public String getDocumentType() { return documentType; }
    public void setDocumentType(String documentType) { this.documentType = documentType; }

    public String getFilePath() { return filePath; }
    public void setFilePath(String filePath) { this.filePath = filePath; }

    public LocalDateTime getUploadedAt() { return uploadedAt; }
    public void setUploadedAt(LocalDateTime uploadedAt) { this.uploadedAt = uploadedAt; }

    public static DocumentBuilder builder() {
        return new DocumentBuilder();
    }

    public static class DocumentBuilder {
        private Long id;
        private LoanApplication loanApplication;
        private String documentName;
        private String documentType;
        private String filePath;
        private LocalDateTime uploadedAt;

        public DocumentBuilder id(Long id) { this.id = id; return this; }
        public DocumentBuilder loanApplication(LoanApplication loanApplication) { this.loanApplication = loanApplication; return this; }
        public DocumentBuilder documentName(String documentName) { this.documentName = documentName; return this; }
        public DocumentBuilder documentType(String documentType) { this.documentType = documentType; return this; }
        public DocumentBuilder filePath(String filePath) { this.filePath = filePath; return this; }
        public DocumentBuilder uploadedAt(LocalDateTime uploadedAt) { this.uploadedAt = uploadedAt; return this; }

        public Document build() {
            return new Document(id, loanApplication, documentName, documentType, filePath, uploadedAt);
        }
    }
}
