package vishal.project.backend.controllers;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vishal.project.backend.dto.ATSRequest;
import vishal.project.backend.dto.ATSResponse;
import vishal.project.backend.service.ATSService;

@RestController
@RequiredArgsConstructor
@RequestMapping("/ats")
public class ATSController {
    private final ATSService atsService;

    @PostMapping("/analyze")
    public ResponseEntity<ATSResponse> analyzeResume(@RequestBody ATSRequest atsRequest){
        ATSResponse response = atsService.analyzeResume(atsRequest);
        return ResponseEntity.ok(response);
    }
}
