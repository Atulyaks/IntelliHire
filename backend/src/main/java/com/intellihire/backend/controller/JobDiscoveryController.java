
package com.intellihire.backend.controller;

import com.intellihire.backend.service.ResumeService;
import com.intellihire.backend.service.JobDiscoveryService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "http://localhost:5173")
public class JobDiscoveryController {

    private final ResumeService resumeService;
    private final JobDiscoveryService jobDiscoveryService;

    public JobDiscoveryController(
            ResumeService resumeService,
            JobDiscoveryService jobDiscoveryService) {

        this.resumeService = resumeService;
        this.jobDiscoveryService = jobDiscoveryService;
    }

    @PostMapping("/recommendations")
    public ResponseEntity<?> getRecommendations(
            @RequestParam("file") MultipartFile file,
            @RequestParam(
                    value = "scope",
                    defaultValue = "India + remote international"
            ) String scope) {

        try {
            String resumeText = resumeService.extractText(file);

            Map<String, Object> result =
                    jobDiscoveryService.discoverJobs(
                            resumeText,
                            scope
                    );

            return ResponseEntity.ok(result);

        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(
                    Map.of(
                            "status", "error",
                            "message", ex.getMessage() == null
                                    ? "Job discovery failed"
                                    : ex.getMessage()
                    )
            );
        }
    }
}
