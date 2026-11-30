
package com.intellihire.backend.service;

import org.springframework.stereotype.Service;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class JobMatchService {

    private final SkillExtractorService skillExtractor;

    public JobMatchService(SkillExtractorService skillExtractor) {
        this.skillExtractor = skillExtractor;
    }

    public Map<String, Object> analyze(
            String resumeText, String jobDescription) {

        List<String> resumeSkills =
                skillExtractor.extractSkills(resumeText);

        List<String> requiredSkills =
                skillExtractor.extractSkills(jobDescription);

        List<String> matchedSkills = requiredSkills.stream()
                .filter(resumeSkills::contains)
                .collect(Collectors.toList());

        List<String> missingSkills = requiredSkills.stream()
                .filter(skill -> !resumeSkills.contains(skill))
                .collect(Collectors.toList());

        double skillMatch = requiredSkills.isEmpty()
                ? 0
                : (matchedSkills.size() * 100.0)
                    / requiredSkills.size();

        double similarity = calculateTfIdfSimilarity(
                resumeText, jobDescription);

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("resumeSkills", resumeSkills);
        result.put("requiredSkills", requiredSkills);
        result.put("matchedSkills", matchedSkills);
        result.put("missingSkills", missingSkills);
        result.put("skillMatchPercentage",
                Math.round(skillMatch * 100.0) / 100.0);
        result.put("tfidfSimilarity",
                Math.round(similarity * 100.0) / 100.0);

        return result;
    }

    private double calculateTfIdfSimilarity(
            String text1, String text2) {

        Map<String, Integer> doc1 = tokenize(text1);
        Map<String, Integer> doc2 = tokenize(text2);

        Set<String> vocabulary = new HashSet<>();
        vocabulary.addAll(doc1.keySet());
        vocabulary.addAll(doc2.keySet());

        Map<String, Double> vector1 = new HashMap<>();
        Map<String, Double> vector2 = new HashMap<>();

        int total1 = doc1.values().stream()
                .mapToInt(Integer::intValue).sum();

        int total2 = doc2.values().stream()
                .mapToInt(Integer::intValue).sum();

        if (total1 == 0 || total2 == 0) {
            return 0;
        }

        for (String word : vocabulary) {

            int df = (doc1.containsKey(word) ? 1 : 0)
                   + (doc2.containsKey(word) ? 1 : 0);

            double idf = Math.log(3.0 / (df + 1)) + 1;

            double tf1 = doc1.getOrDefault(word, 0)
                    / (double) total1;

            double tf2 = doc2.getOrDefault(word, 0)
                    / (double) total2;

            vector1.put(word, tf1 * idf);
            vector2.put(word, tf2 * idf);
        }

        double dot = 0;
        double norm1 = 0;
        double norm2 = 0;

        for (String word : vocabulary) {

            double a = vector1.get(word);
            double b = vector2.get(word);

            dot += a * b;
            norm1 += a * a;
            norm2 += b * b;
        }

        if (norm1 == 0 || norm2 == 0) {
            return 0;
        }

        return (dot / (Math.sqrt(norm1) * Math.sqrt(norm2)))
                * 100;
    }

    private Map<String, Integer> tokenize(String text) {

        Set<String> stopWords = Set.of(
                "the", "and", "for", "with", "this",
                "that", "are", "was", "were", "have",
                "has", "you", "your", "from", "our",
                "will", "can", "all", "into", "using",
                "experience", "skills", "ability"
        );

        Map<String, Integer> frequencies = new HashMap<>();

        String[] words = text.toLowerCase()
                .replaceAll("[^a-z0-9+#.]", " ")
                .split("\\s+");

        for (String word : words) {

            if (word.length() < 2 || stopWords.contains(word)) {
                continue;
            }

            frequencies.merge(word, 1, Integer::sum);
        }

        return frequencies;
    }
}
