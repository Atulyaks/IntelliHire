
package com.intellihire.backend.service;

import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class SkillExtractorService {

    private static final Map<String, List<String>> SKILLS =
            new LinkedHashMap<>();

    static {
        SKILLS.put("Java", List.of("java"));
        SKILLS.put("Python", List.of("python"));
        SKILLS.put("C", List.of(" c ", "c language"));
        SKILLS.put("C++", List.of("c++"));
        SKILLS.put("JavaScript", List.of("javascript"));
        SKILLS.put("Node.js", List.of("node.js", "nodejs"));
        SKILLS.put("React", List.of("react", "react.js"));
        SKILLS.put("SQL", List.of("sql", "mysql"));
        SKILLS.put("HTML", List.of("html"));
        SKILLS.put("CSS", List.of("css"));
        SKILLS.put("Spring Boot", List.of("spring boot"));
        SKILLS.put("Machine Learning",
                List.of("machine learning", "ml"));
        SKILLS.put("Deep Learning", List.of("deep learning"));
        SKILLS.put("Data Structures",
                List.of("data structures", "dsa"));
        SKILLS.put("Algorithms", List.of("algorithms"));
        SKILLS.put("Flutter", List.of("flutter"));
        SKILLS.put("MongoDB", List.of("mongodb"));
        SKILLS.put("Git", List.of("git", "github"));
        SKILLS.put("REST API",
                List.of("rest api", "restful api"));
        SKILLS.put("TensorFlow", List.of("tensorflow"));
        SKILLS.put("NumPy", List.of("numpy"));
        SKILLS.put("Pandas", List.of("pandas"));
    }

    public List<String> extractSkills(String resumeText) {

        String text = " " + resumeText.toLowerCase() + " ";

        List<String> detectedSkills = new ArrayList<>();

        for (Map.Entry<String, List<String>> entry :
                SKILLS.entrySet()) {

            for (String alias : entry.getValue()) {

                if (text.contains(alias)) {
                    detectedSkills.add(entry.getKey());
                    break;
                }
            }
        }

        return detectedSkills;
    }
}
