
package com.intellihire.backend.controller;

import com.intellihire.backend.service.ResumeService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/resume")
public class ResumeController {

    private final ResumeService resumeService;

    public ResumeController(ResumeService resumeService) {
        this.resumeService = resumeService;
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadResume(
            @RequestParam("file") MultipartFile file) {

        try {
            String extractedText =
                    resumeService.extractText(file);

            return ResponseEntity.ok(
                Map.of(
                    "status", "success",
                    "filename", file.getOriginalFilename(),
                    "message", "Resume processed successfully!",
                    "extractedText", extractedText
                )
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest().body(
                Map.of(
                    "status", "error",
                    "message", e.getMessage()
                )
            );

        } catch (IOException e) {

            return ResponseEntity.badRequest().body(
                Map.of(
                    "status", "error",
                    "message", "Unable to read PDF."
                )
            );
        }
    }
}
