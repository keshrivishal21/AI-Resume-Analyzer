package vishal.project.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;
import vishal.project.backend.dto.ATSRequest;
import vishal.project.backend.dto.ATSResponse;
import vishal.project.backend.exception.BadRequestException;

@Service
public class ATSService {
    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

    @Value("${ml.service.url}")
    private String fastApiUrl;


    public ATSResponse analyzeResume(ATSRequest atsRequest){
        RestTemplate restTemplate = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<ATSRequest> entity = new HttpEntity<>(atsRequest, headers);
        try {
            ResponseEntity<ATSResponse> response = restTemplate.postForEntity(fastApiUrl, entity, ATSResponse.class);
            return response.getBody();
        } catch (HttpStatusCodeException exception) {
            throw new BadRequestException(extractErrorMessage(exception));
        } catch (ResourceAccessException exception) {
            throw new RuntimeException("ATS service is unavailable", exception);
        }
    }

    private String extractErrorMessage(HttpStatusCodeException exception) {
        String responseBody = exception.getResponseBodyAsString();
        if (responseBody == null || responseBody.isBlank()) {
            return "ATS analysis request failed";
        }

        try {
            JsonNode payload = OBJECT_MAPPER.readTree(responseBody);
            if (payload.hasNonNull("detail")) {
                return payload.get("detail").asText();
            }
            if (payload.hasNonNull("message")) {
                return payload.get("message").asText();
            }
        } catch (Exception ignored) {
            // Fall back to the raw response body when it is not JSON.
        }

        return responseBody;
    }
}
