
package com.intellihire.backend.controller;

import com.intellihire.backend.service.ResumeService;
import com.intellihire.backend.service.JobMatchService;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import java.util.Map;
@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/match")
public class JobMatchController {

    private final ResumeService resumeService;
    private final JobMatchService jobMatchService;

    public JobMatchController(
            ResumeService resumeService,
            JobMatchService jobMatchService) {

        this.resumeService = resumeService;
        this.jobMatchService = jobMatchService;
    }

    @PostMapping("/analyze")
    public ResponseEntity<?> analyze(
            @RequestParam("file") MultipartFile file,
            @RequestParam("jobDescription") String jobDescription) {

        try {

            if (jobDescription == null ||
                    jobDescription.isBlank()) {
                return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "Job description is required.")
                );
            }

            String resumeText =
                    resumeService.extractText(file);

            Map<String, Object> result =
                    jobMatchService.analyze(
                            resumeText, jobDescription);

            result.put("status", "success");
            result.put("filename", file.getOriginalFilename());

            return ResponseEntity.ok(result);

        } catch (Exception e) {

            return ResponseEntity.badRequest().body(
                Map.of(
                    "status", "error",
                    "message", e.getMessage() == null
                            ? "Analysis failed"
                            : e.getMessage()
                )
            );
        }
    }
}
