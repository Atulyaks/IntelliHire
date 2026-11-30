
package com.intellihire.backend.controller;

import com.intellihire.backend.model.SavedJob;
import com.intellihire.backend.repository.SavedJobRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/saved-jobs")
@CrossOrigin(origins = "http://localhost:5173")
public class SavedJobController {

    private final SavedJobRepository repository;

    private static final Set<String> VALID_STATUSES = Set.of(
            "SAVED", "APPLIED", "INTERVIEW", "REJECTED", "OFFER"
    );

    public SavedJobController(SavedJobRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<?> getSavedJobs() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping
    public ResponseEntity<?> saveJob(@RequestBody SavedJob job) {
        if (job.getCompany() == null || job.getCompany().isBlank()
                || job.getTitle() == null || job.getTitle().isBlank()) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Company and job title are required.")
            );
        }

        job.setId(null);
        job.setStatus("SAVED");

        return ResponseEntity.ok(repository.save(job));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        String status = body.get("status");

        if (status == null
                || !VALID_STATUSES.contains(status.toUpperCase())) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Invalid application status.")
            );
        }

        return repository.findById(id)
                .map(job -> {
                    job.setStatus(status.toUpperCase());
                    return ResponseEntity.ok(repository.save(job));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteJob(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        repository.deleteById(id);
        return ResponseEntity.ok(
                Map.of("message", "Saved job deleted.")
        );
    }
}
