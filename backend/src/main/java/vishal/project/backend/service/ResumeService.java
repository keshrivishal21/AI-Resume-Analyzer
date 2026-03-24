// java
package vishal.project.backend.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import vishal.project.backend.dto.ATSRequest;
import vishal.project.backend.dto.ATSResponse;
import vishal.project.backend.exception.BadRequestException;
import vishal.project.backend.repository.UserRepository;
import vishal.project.backend.utils.FileParser;

import java.util.Objects;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResumeService {

    private final ATSService atsService;
    private final HistoryService historyService;
    private final UserRepository userRepository;

    public ATSResponse processResume(MultipartFile file, String jd, String role) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded file is empty");
        }

        String original = StringUtils.cleanPath(Objects.requireNonNull(file.getOriginalFilename(), "filename is null"));
        try {
            String text;
            String lower = original.toLowerCase();
            if (lower.endsWith(".pdf")) {
                text = FileParser.parsePDF(file.getInputStream());
            } else {
                text = FileParser.parseDOCX(file.getInputStream());
            }

            ATSRequest request = new ATSRequest();
            request.setResume(text);
            request.setJobDescription(jd);
            request.setJobRole(role);

            ATSResponse response = atsService.analyzeResume(request);

            Long userId = resolveCurrentUserId();
            historyService.saveHistory(userId, response);
            return response;
        } catch (BadRequestException e) {
            log.warn("Resume analysis validation failed for file {}: {}", original, e.getMessage());
            throw e;
        } catch (Exception e) {
            log.error("Failed to process resume file: {}", original, e);
            throw new RuntimeException("Processing failed: " + e.getMessage(), e);
        }
    }

    private Long resolveCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) {
            throw new IllegalStateException("No authentication found in security context");
        }

        Object principal = auth.getPrincipal();

        // If you later change JWTAuthFilter to set principal=userId, this works too.
        if (principal instanceof Long l) {
            return l;
        }
        if (principal instanceof Integer i) {
            return i.longValue();
        }

        // Current JWTAuthFilter sets principal to email (String)
        if (principal instanceof String s) {
            String email = s;
            return userRepository.findByEmail(email)
                    .map(u -> u.getId())
                    .orElseThrow(() -> new IllegalStateException("User not found for email: " + email));
        }

        throw new IllegalStateException("Unsupported principal type: " + principal.getClass().getName());
    }
}
