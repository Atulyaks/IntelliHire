
package com.intellihire.backend.controller;

import com.intellihire.backend.service.LocalAIService;
import com.intellihire.backend.service.ResumeService;
import com.intellihire.backend.service.SkillExtractorService;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "http://localhost:5173")
public class AIController {

    private final LocalAIService localAIService;
    private final ResumeService resumeService;
    private final SkillExtractorService skillExtractorService;

    public AIController(
            LocalAIService localAIService,
            ResumeService resumeService,
            SkillExtractorService skillExtractorService) {

        this.localAIService = localAIService;
        this.resumeService = resumeService;
        this.skillExtractorService = skillExtractorService;
    }

    // Existing feature: AI Job Profile Generator
    @PostMapping("/job-profile")
    public Map<String, String> generateJobProfile(
            @RequestBody Map<String, String> request) {

        String role = request.get("role");

        if (role == null || role.isBlank()) {
            throw new IllegalArgumentException("Job role is required");
        }

        String prompt = """
                You are IntelliHire, an AI recruitment assistant.

                Generate a detailed job profile for: %s

                Include:
                1. Job overview
                2. Required technical skills
                3. Preferred skills
                4. Responsibilities
                5. Five interview questions

                Make the response structured and easy to read.
                Do not invent company-specific requirements.
                """.formatted(role);

        String result = localAIService.generateResponse(prompt);

        return Map.of("role", role, "jobProfile", result);
    }

    // New feature: Resume-based AI Candidate Profile
    @PostMapping("/analyze-resume")
    public Map<String, Object> analyzeResume(
            @RequestParam("file") MultipartFile file,
            @RequestParam(
                    value = "scope",
                    defaultValue = "India + remote international"
            ) String scope) throws IOException {

        // 1. Extract text from uploaded PDF
        String resumeText = resumeService.extractText(file);

        // 2. Detect technical skills
        List<String> detectedSkills =
                skillExtractorService.extractSkills(resumeText);

        // 3. Ask local Qwen model to analyze the resume
        String prompt = """
                You are IntelliHire, an AI career analysis assistant.

                Analyze the candidate resume provided below.

                TARGET JOB SEARCH SCOPE:
                %s

                DETECTED TECHNICAL SKILLS:
                %s

                RESUME TEXT:
                %s

                Return a structured candidate analysis with these sections:

                1. Professional Summary
                2. Technical Strengths
                3. Education
                4. Projects and Practical Experience
                5. Suitable Entry-Level Job Roles
                6. Skills to Improve
                7. Recommended Career Directions

                IMPORTANT RULES:
                - Use only facts supported by the resume.
                - Do not invent work experience, qualifications or projects.
                - If information is missing, explicitly say "Not specified".
                - Distinguish detected skills from skills you recommend learning.
                - Treat this candidate as an early-career applicant unless
                  the resume clearly shows otherwise.
                - Keep the analysis useful for internship and entry-level roles.
                """.formatted(
                scope,
                String.join(", ", detectedSkills),
                resumeText
        );

        String analysis = localAIService.generateResponse(prompt);

        // 4. Return the profile to React
        return Map.of(
                "filename", file.getOriginalFilename() == null
                        ? "resume.pdf"
                        : file.getOriginalFilename(),
                "targetScope", scope,
                "detectedSkills", detectedSkills,
                "candidateAnalysis", analysis
        );
    }
}
