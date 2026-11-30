
package com.intellihire.backend.repository;

import com.intellihire.backend.model.SavedJob;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SavedJobRepository extends JpaRepository<SavedJob, Long> {
}
