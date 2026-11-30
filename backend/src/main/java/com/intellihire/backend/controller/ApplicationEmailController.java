
package com.intellihire.backend.controller;

import com.intellihire.backend.service.LocalAIService;
import com.intellihire.backend.service.ResumeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "http://localhost:5173")
public class ApplicationEmailController {

    private final ResumeService resumeService;
    private final LocalAIService localAIService;

    public ApplicationEmailController(
            ResumeService resumeService,
            LocalAIService localAIService) {
        this.resumeService = resumeService;
        this.localAIService = localAIService;
    }

    @PostMapping("/application-email")
    public ResponseEntity<?> generateApplicationEmail(
            @RequestParam("file") MultipartFile file,
            @RequestParam("company") String company,
            @RequestParam("role") String role,
            @RequestParam("jobDescription") String jobDescription,
            @RequestParam(value = "recruiterEmail", required = false)
                    String recruiterEmail) {

        try {
            if (file == null || file.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Please upload your resume."));
            }

            if (company == null || company.isBlank()
                    || role == null || role.isBlank()
                    || jobDescription == null || jobDescription.isBlank()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message",
                                "Company, role and job description are required."));
            }

            String resumeText = resumeService.extractText(file);

            String recipient = recruiterEmail == null
                    || recruiterEmail.isBlank()
                    ? "Not provided" : recruiterEmail.trim();

            String prompt = """
                You are a professional job application email writer.

                Create a personalized, concise application email using
                ONLY the candidate information and job information below.

                STRICT RULES:
                1. Never invent qualifications, experience, projects,
                   achievements, certifications or skills.
                2. Do not claim the candidate has professional experience
                   unless the resume explicitly says so.
                3. Emphasize relevant projects, education and skills.
                4. Do not invent a recruiter name or email address.
                5. If the recipient email is not provided, use
                   "Recipient: Not provided" outside the email body.
                6. Include a clear subject line.
                7. Keep the email professional and concise.
                8. Return the email draft only.

                COMPANY: %s
                ROLE: %s
                RECIPIENT EMAIL: %s

                JOB DESCRIPTION:
                %s

                CANDIDATE RESUME:
                %s
                """.formatted(
                    company.trim(),
                    role.trim(),
                    recipient,
                    jobDescription,
                    resumeText
                );

            String emailDraft = localAIService.generateResponse(prompt);

            return ResponseEntity.ok(Map.of(
                    "status", "success",
                    "company", company,
                    "role", role,
                    "recipientEmail", recipient,
                    "emailDraft", emailDraft
            ));

        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of(
                    "status", "error",
                    "message", ex.getMessage() == null
                            ? "Could not generate application email."
                            : ex.getMessage()
            ));
        }
    }
}
