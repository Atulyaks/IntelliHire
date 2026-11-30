
package com.intellihire.backend.model;

public record DiscoveredJob(
        String company,
        String title,
        String location,
        String description,
        String applyUrl,
        String careersUrl,
        String source,
        String updatedAt,
        double skillMatchPercentage,
        double tfidfSimilarity,
        double matchScore
) {
}
