package vishal.project.backend.controllers;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import vishal.project.backend.dto.ATSResponse;
import vishal.project.backend.service.ResumeService;

@RestController
@RequestMapping("/resume")
@RequiredArgsConstructor
public class ResumeController {

    private final ResumeService resumeService;

    @PostMapping("/upload")
    public ResponseEntity<ATSResponse> uploadResume(@RequestParam("file") MultipartFile file, @RequestParam("jobDescription") String jobDescription,
                                                    @RequestParam("jobRole") String jobRole){
        ATSResponse response= resumeService.processResume(file, jobDescription, jobRole);
        return ResponseEntity.ok(response);
    }

}
