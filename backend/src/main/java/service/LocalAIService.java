
package com.intellihire.backend.service;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.http.MediaType;

import java.util.Map;
import java.util.List;

@Service
public class LocalAIService {

    private final RestClient restClient;

    public LocalAIService() {
        this.restClient = RestClient.builder()
                .baseUrl("http://localhost:11434")
                .build();
    }

    public String generateResponse(String prompt) {

        Map<String, Object> request = Map.of(
                "model", "qwen2.5:7b",
                "prompt", prompt,
                "stream", false
        );

        Map response = restClient.post()
                .uri("/api/generate")
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(Map.class);

        if (response == null || response.get("response") == null) {
            throw new RuntimeException("No response received from Ollama");
        }

        return response.get("response").toString();
    }
}
