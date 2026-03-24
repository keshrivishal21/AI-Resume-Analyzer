package vishal.project.backend.controllers;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vishal.project.backend.dto.AnalysisHistoryDto;
import vishal.project.backend.repository.UserRepository;
import vishal.project.backend.service.HistoryService;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/history")
public class HistoryController {

    private final HistoryService historyService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<AnalysisHistoryDto>> getHistory() {
        Long userId = resolveCurrentUserId();
        List<AnalysisHistoryDto> histories = historyService.getHistoryForUser(userId);
        return ResponseEntity.ok(histories);
    }

    private Long resolveCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) {
            throw new IllegalStateException("No authentication found in security context");
        }

        Object principal = auth.getPrincipal();

        // If JWTAuthFilter is later updated to set principal=userId
        if (principal instanceof Long l) {
            return l;
        }
        if (principal instanceof Integer i) {
            return i.longValue();
        }

        // Current JWTAuthFilter uses email as principal
        if (principal instanceof String email) {
            return userRepository.findByEmail(email)
                    .map(u -> u.getId())
                    .orElseThrow(() -> new IllegalStateException("User not found for email: " + email));
        }

        throw new IllegalStateException("Unsupported principal type: " + principal.getClass().getName());
    }
}
