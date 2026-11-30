
package com.intellihire.backend.controller;

import com.intellihire.backend.service.ResumeService;
import com.intellihire.backend.service.SkillExtractorService;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.ResponseEntity;

import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/api/skills")
public class SkillController {

    private final ResumeService resumeService;
    private final SkillExtractorService skillExtractor;

    public SkillController(
            ResumeService resumeService,
            SkillExtractorService skillExtractor) {

        this.resumeService = resumeService;
        this.skillExtractor = skillExtractor;
    }

    @PostMapping("/extract")
    public ResponseEntity<?> extractSkills(
            @RequestParam("file") MultipartFile file) {

        try {
            String text = resumeService.extractText(file);

            List<String> skills =
                    skillExtractor.extractSkills(text);

            return ResponseEntity.ok(
                Map.of(
                    "status", "success",
                    "filename", file.getOriginalFilename(),
                    "totalSkills", skills.size(),
                    "skills", skills
                )
            );

        } catch (Exception e) {

            return ResponseEntity.badRequest().body(
                Map.of(
                    "status", "error",
                    "message", e.getMessage() == null
                            ? "Resume analysis failed"
                            : e.getMessage()
                )
            );
        }
    }
}
