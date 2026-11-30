
package com.intellihire.backend.service;

import com.intellihire.backend.model.DiscoveredJob;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class JobDiscoveryService {

    private final RestClient restClient = RestClient.create();
    private final JobMatchService jobMatchService;

    private static final double MINIMUM_MATCH_SCORE = 15.0;

    @Value("${intellihire.company-sources:}")
    private String configuredSources;

    public JobDiscoveryService(JobMatchService jobMatchService) {
        this.jobMatchService = jobMatchService;
    }

    // Company source configuration
    private record CompanySource(
            String provider,
            String token,
            String company,
            String careersUrl
    ) {}

    // ==========================================
    // MAIN JOB DISCOVERY METHOD
    // ==========================================

    public Map<String, Object> discoverJobs(
            String resumeText,
            String scope
    ) {

        List<DiscoveredJob> jobs = new ArrayList<>();
        List<String> failedSources = new ArrayList<>();

        List<CompanySource> sources = parseSources();

        for (CompanySource source : sources) {

            try {

                List<DiscoveredJob> companyJobs;

                if (source.provider().equals("greenhouse")) {

                    companyJobs = fetchGreenhouse(source);

                } else if (source.provider().equals("lever")) {

                    companyJobs = fetchLever(source);

                } else {

                    failedSources.add(
                            source.company() + ": Unsupported provider"
                    );

                    continue;
                }

                for (DiscoveredJob job : companyJobs) {

                    // 1. Filter irrelevant job roles
                    if (!isRelevantRole(job.title())) {
                        continue;
                    }

                    // 2. Skip empty descriptions
                    if (job.description() == null ||
                            job.description().isBlank()) {
                        continue;
                    }

                    // 3. Filter by India / remote eligibility
                    if (!matchesScope(
                            job.location(),
                            job.description(),
                            scope
                    )) {
                        continue;
                    }

                    // 4. Analyze job against resume
                    Map<String, Object> match =
                            jobMatchService.analyze(
                                    resumeText,
                                    job.description()
                            );

                    double skillScore = toDouble(
                            match.get("skillMatchPercentage")
                    );

                    double tfidfScore = toDouble(
                            match.get("tfidfSimilarity")
                    );

                    // 5. Combined recommendation score
                    double combinedScore =
                            (skillScore * 0.70) +
                            (tfidfScore * 0.30);

                    // 6. Remove weak matches
                    if (combinedScore < MINIMUM_MATCH_SCORE) {
                        continue;
                    }

                    // 7. Store recommendation
                    jobs.add(new DiscoveredJob(
                            job.company(),
                            job.title(),
                            job.location(),
                            job.description(),
                            job.applyUrl(),
                            job.careersUrl(),
                            job.source(),
                            job.updatedAt(),
                            round(skillScore),
                            round(tfidfScore),
                            round(combinedScore)
                    ));
                }

            } catch (Exception ex) {

                failedSources.add(
                        source.company() + ": " + safeMessage(ex)
                );
            }
        }

        // 8. Remove duplicate application URLs
        Map<String, DiscoveredJob> uniqueJobs =
                jobs.stream().collect(
                        Collectors.toMap(
                                DiscoveredJob::applyUrl,
                                job -> job,
                                (existing, duplicate) -> existing,
                                LinkedHashMap::new
                        )
                );

        List<DiscoveredJob> finalJobs =
                new ArrayList<>(uniqueJobs.values());

        // 9. Sort highest match first
        finalJobs.sort(
                Comparator.comparingDouble(
                        DiscoveredJob::matchScore
                ).reversed()
        );

        // 10. Build response
        Map<String, Object> response = new LinkedHashMap<>();

        response.put("status", "success");
        response.put("scope", scope);
        response.put("companiesChecked", sources.size());
        response.put("totalJobsMatched", finalJobs.size());
        response.put("minimumMatchScore", MINIMUM_MATCH_SCORE);
        response.put("jobs", finalJobs);
        response.put("failedSources", failedSources);

        if (sources.isEmpty()) {

            response.put(
                    "message",
                    "No company sources configured. Add Greenhouse or Lever board identifiers in application.properties."
            );
        }

        return response;
    }

    // ==========================================
    // COMPANY SOURCE CONFIGURATION
    // ==========================================

    private List<CompanySource> parseSources() {

        List<CompanySource> sources = new ArrayList<>();

        if (configuredSources == null ||
                configuredSources.isBlank()) {

            return sources;
        }

        for (String entry : configuredSources.split(";")) {

            String[] parts = entry.trim().split("\\|", 4);

            if (parts.length != 4) {
                continue;
            }

            String provider =
                    parts[0].trim().toLowerCase();

            String token =
                    parts[1].trim();

            String company =
                    parts[2].trim();

            String careersUrl =
                    parts[3].trim();

            if (!Set.of("greenhouse", "lever").contains(provider)
                    || !token.matches("[a-zA-Z0-9_-]+")
                    || company.isBlank()) {

                continue;
            }

            sources.add(new CompanySource(
                    provider,
                    token,
                    company,
                    careersUrl
            ));
        }

        return sources;
    }

    // ==========================================
    // GREENHOUSE API
    // ==========================================

    private List<DiscoveredJob> fetchGreenhouse(
            CompanySource source
    ) {

        Map response = restClient.get()
                .uri(
                        "https://boards-api.greenhouse.io/v1/boards/{token}/jobs?content=true",
                        source.token()
                )
                .retrieve()
                .body(Map.class);

        if (response == null ||
                !(response.get("jobs") instanceof List<?> rawJobs)) {

            return List.of();
        }

        List<DiscoveredJob> jobs = new ArrayList<>();

        for (Object item : rawJobs) {

            if (!(item instanceof Map<?, ?> job)) {
                continue;
            }

            String title =
                    stringValue(job.get("title"));

            String applyUrl =
                    stringValue(job.get("absolute_url"));

            String description =
                    stripHtml(stringValue(job.get("content")));

            Map<?, ?> locationMap =
                    job.get("location") instanceof Map<?, ?> map
                            ? map : Map.of();

            String location =
                    stringValue(locationMap.get("name"));

            String updatedAt =
                    stringValue(job.get("updated_at"));

            if (title.isBlank() || applyUrl.isBlank()) {
                continue;
            }

            jobs.add(new DiscoveredJob(
                    source.company(),
                    title,
                    location,
                    description,
                    applyUrl,
                    source.careersUrl(),
                    "Greenhouse",
                    updatedAt,
                    0, 0, 0
            ));
        }

        return jobs;
    }

    // ==========================================
    // LEVER API
    // ==========================================

    private List<DiscoveredJob> fetchLever(
            CompanySource source
    ) {

        List response = restClient.get()
                .uri(
                        "https://api.lever.co/v0/postings/{site}?mode=json",
                        source.token()
                )
                .retrieve()
                .body(List.class);

        if (response == null) {
            return List.of();
        }

        List<DiscoveredJob> jobs = new ArrayList<>();

        for (Object item : response) {

            if (!(item instanceof Map<?, ?> job)) {
                continue;
            }

            String title =
                    stringValue(job.get("text"));

            String applyUrl =
                    stringValue(job.get("hostedUrl"));

            StringBuilder descriptionBuilder =
                    new StringBuilder();

            // Main description
            String plain =
                    stringValue(job.get("descriptionPlain"));

            if (!plain.isBlank()) {

                descriptionBuilder.append(plain).append(" ");

            } else {

                descriptionBuilder.append(
                        stripHtml(
                                stringValue(job.get("description"))
                        )
                ).append(" ");
            }

            // Responsibilities and requirements
            Object listsObject = job.get("lists");

            if (listsObject instanceof List<?> lists) {

                for (Object listItem : lists) {

                    if (listItem instanceof Map<?, ?> section) {

                        descriptionBuilder.append(
                                stripHtml(
                                        stringValue(section.get("text"))
                                )
                        ).append(" ");

                        descriptionBuilder.append(
                                stripHtml(
                                        stringValue(section.get("content"))
                                )
                        ).append(" ");
                    }
                }
            }

            // Additional information
            descriptionBuilder.append(
                    stripHtml(
                            stringValue(job.get("additional"))
                    )
            );

            String description =
                    descriptionBuilder.toString().trim();

            Map<?, ?> categories =
                    job.get("categories") instanceof Map<?, ?> map
                            ? map : Map.of();

            String location =
                    stringValue(categories.get("location"));

            String updatedAt =
                    stringValue(job.get("updatedAt"));

            if (title.isBlank() || applyUrl.isBlank()) {
                continue;
            }

            jobs.add(new DiscoveredJob(
                    source.company(),
                    title,
                    location,
                    description,
                    applyUrl,
                    source.careersUrl(),
                    "Lever",
                    updatedAt,
                    0, 0, 0
            ));
        }

        return jobs;
    }

    // ==========================================
    // ENTRY-LEVEL TECHNICAL ROLE FILTER
    // ==========================================

    private boolean isRelevantRole(String title) {

        if (title == null || title.isBlank()) {
            return false;
        }

        String role = title.toLowerCase();

        // Exclude senior and unrelated roles
        String[] excluded = {
                "senior",
                "sr.",
                "sr ",
                "lead",
                "manager",
                "management",
                "director",
                "principal",
                "staff engineer",
                "architect",
                "head of",
                "vice president",
                "vp ",
                "sales",
                "recruiter",
                "human resources",
                "people technology",
                "account executive",
                "business development",
                "customer success",
                "commercial",
                "renewals",
                "staff",
                "staff software engineer",
                "staff engineer",
                "experienced hire",
                "team lead",
                "technical lead",
                "engineering manager",
        };

        for (String word : excluded) {

            if (role.contains(word)) {
                return false;
            }
        }

        // Include relevant early-career technical roles
        String[] relevant = {
                "intern",
                "internship",
                "graduate",
                "entry level",
                "entry-level",
                "junior",
                "software engineer",
                "software developer",
                "backend",
                "back-end",
                "frontend",
                "front-end",
                "full stack",
                "fullstack",
                "java developer",
                "python developer",
                "web developer",
                "mobile developer",
                "application developer",
                "machine learning engineer",
                "data engineer",
                "data analyst",
                "qa engineer",
                "automation engineer"
        };

        for (String word : relevant) {

            if (role.contains(word)) {
                return true;
            }
        }

        return false;
    }

    // ==========================================
    // INDIA AND REMOTE INTERNATIONAL FILTER
    // ==========================================

    private boolean matchesScope(
            String location,
            String description,
            String scope
    ) {

        String loc = location == null
                ? "" : location.toLowerCase().trim();

        String desc = description == null
                ? "" : description.toLowerCase();

        if (scope == null || scope.isBlank()) {
            return true;
        }

        if (scope.equalsIgnoreCase("Worldwide")) {
            return true;
        }

        // Indian locations
        boolean india =
                loc.contains("india") ||
                loc.contains("bengaluru") ||
                loc.contains("bangalore") ||
                loc.contains("hyderabad") ||
                loc.contains("gurugram") ||
                loc.contains("gurgaon") ||
                loc.contains("noida") ||
                loc.contains("mumbai") ||
                loc.contains("pune") ||
                loc.contains("chennai") ||
                loc.contains("delhi") ||
                loc.contains("kolkata");

        // Explicit India remote
        boolean indiaRemote =
                loc.contains("remote - india") ||
                loc.contains("remote, india") ||
                loc.contains("india remote") ||
                loc.contains("remote (india)") ||
                loc.equals("remote india");

        // Clearly unrestricted international remote
        boolean unrestrictedRemote =
                loc.contains("worldwide") ||
                loc.contains("anywhere") ||
                loc.contains("global remote");

        // Description explicitly permits worldwide work
        boolean descriptionWorldwide =
                desc.contains("work from anywhere") ||
                desc.contains("remote worldwide") ||
                desc.contains("worldwide remote") ||
                desc.contains("anywhere in the world") ||
                desc.contains("globally remote") ||
                desc.contains("open to candidates worldwide");

        // Generic remote must not be assumed to mean worldwide.
        boolean remoteWithUnknownEligibility =
                loc.equals("remote") ||
                loc.equals("fully remote") ||
                loc.equals("remote - global");

        if (scope.equalsIgnoreCase("India only")) {

            return india || indiaRemote;
        }

        // India + remote international
        return india ||
                indiaRemote ||
                unrestrictedRemote ||
                descriptionWorldwide;
    }

    // ==========================================
    // HTML CLEANING
    // ==========================================

    private String stripHtml(String html) {

        if (html == null) {
            return "";
        }

        return html
                .replaceAll("(?i)<br\\s*/?>", " ")
                .replaceAll("(?i)</p>", " ")
                .replaceAll("(?i)</li>", " ")
                .replaceAll("<[^>]+>", " ")
                .replace("&amp;", "&")
                .replace("&lt;", "<")
                .replace("&gt;", ">")
                .replace("&nbsp;", " ")
                .replace("&quot;", "\"")
                .replace("&#39;", "'")
                .replaceAll("\\s+", " ")
                .trim();
    }

    // ==========================================
    // UTILITY METHODS
    // ==========================================

    private String stringValue(Object value) {

        return value == null
                ? "" : value.toString().trim();
    }

    private double toDouble(Object value) {

        if (value instanceof Number number) {
            return number.doubleValue();
        }

        return 0;
    }

    private double round(double value) {

        return Math.round(value * 100.0) / 100.0;
    }

    private String safeMessage(Exception ex) {

        String message = ex.getMessage();

        return message == null
                ? "Could not fetch jobs"
                : message;
    }
}
