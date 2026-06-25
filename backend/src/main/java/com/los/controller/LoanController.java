package com.los.controller;

import com.los.config.UserDetailsImpl;
import com.los.dto.LoanApplicationRequest;
import com.los.dto.MessageResponse;
import com.los.model.Document;
import com.los.model.LoanApplication;
import com.los.model.User;
import com.los.repository.UserRepository;
import com.los.service.DocumentService;
import com.los.service.LoanApplicationService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/loans")
public class LoanController {

    @Autowired
    private LoanApplicationService loanApplicationService;

    @Autowired
    private DocumentService documentService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/apply")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<?> applyForLoan(@Valid @RequestBody LoanApplicationRequest request,
                                          @AuthenticationPrincipal UserDetailsImpl userDetails) {
        User customer = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        LoanApplication loan = loanApplicationService.applyForLoan(request, customer);
        return ResponseEntity.ok(loan);
    }

    @GetMapping("/my-applications")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<?> getMyApplications(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        User customer = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        List<LoanApplication> loans = loanApplicationService.getCustomerApplications(customer);
        return ResponseEntity.ok(loans);
    }

    @PostMapping("/{id}/upload")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<?> uploadDocument(@PathVariable Long id,
                                            @RequestParam("file") MultipartFile file,
                                            @RequestParam("documentType") String documentType,
                                            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        LoanApplication loan = loanApplicationService.getApplicationById(id)
                .orElseThrow(() -> new IllegalArgumentException("Loan application not found"));

        if (!loan.getCustomer().getId().equals(userDetails.getId())) {
            return ResponseEntity.status(403).body(new MessageResponse("Error: Unauthorized to upload for this application."));
        }

        try {
            Document doc = documentService.saveDocument(file, documentType, id);
            return ResponseEntity.ok(doc);
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(new MessageResponse("Error uploading file: " + e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getLoanById(@PathVariable Long id,
                                         @AuthenticationPrincipal UserDetailsImpl userDetails) {
        LoanApplication loan = loanApplicationService.getApplicationById(id)
                .orElseThrow(() -> new IllegalArgumentException("Loan application not found"));

        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        
        if (!isAdmin && !loan.getCustomer().getId().equals(userDetails.getId())) {
            return ResponseEntity.status(403).body(new MessageResponse("Error: Access Denied"));
        }

        return ResponseEntity.ok(loan);
    }

    @GetMapping("/documents/download/{id}")
    public ResponseEntity<?> downloadDocument(@PathVariable Long id,
                                              @AuthenticationPrincipal UserDetailsImpl userDetails) {
        Document document = documentService.getDocumentById(id)
                .orElseThrow(() -> new IllegalArgumentException("Document not found"));

        LoanApplication loan = document.getLoanApplication();
        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        if (!isAdmin && !loan.getCustomer().getId().equals(userDetails.getId())) {
            return ResponseEntity.status(403).body(new MessageResponse("Error: Access Denied"));
        }

        try {
            Path path = Paths.get(document.getFilePath());
            Resource resource = new UrlResource(path.toUri());

            if (!resource.exists() || !resource.isReadable()) {
                return ResponseEntity.notFound().build();
            }

            String contentType = "application/octet-stream";
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + document.getDocumentName() + "\"")
                    .body(resource);
        } catch (MalformedURLException e) {
            return ResponseEntity.internalServerError().body(new MessageResponse("Error: " + e.getMessage()));
        }
    }
}
