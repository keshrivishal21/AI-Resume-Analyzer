package vishal.project.backend.controllers;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import vishal.project.backend.dto.ATSResponse;
import vishal.project.backend.service.ResumeService;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ResumeController.class)
@AutoConfigureMockMvc(addFilters = false)
@TestPropertySource(properties = "server.servlet.context-path=")
class ResumeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ResumeService resumeService;

    @Test
    void uploadResumeReturnsWrappedAnalysisResult() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.pdf",
                MediaType.APPLICATION_PDF_VALUE,
                "dummy pdf content".getBytes()
        );

        ATSResponse response = new ATSResponse();
        response.setAts_score(82.4);
        response.setFit_level("Strong Match");
        response.setExperience_years(3);
        response.setExperience_required(2);
        response.setSkill_score(0.84);
        response.setPreferred_skill_score(0.67);
        response.setKeyword_score(0.73);
        response.setSemantic_score(0.79);
        response.setMatched_skills(List.of("Java", "Spring Boot", "SQL"));
        response.setMissing_skills(List.of("Docker"));
        response.setRecommendations(List.of("Add Docker project experience"));

        given(resumeService.processResume(any(), eq("Spring Boot developer role"), eq("Backend Developer")))
                .willReturn(response);

        mockMvc.perform(
                        multipart("/resume/upload")
                                .file(file)
                                .param("jobDescription", "Spring Boot developer role")
                                .param("jobRole", "Backend Developer")
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.ats_score").value(82.4))
                .andExpect(jsonPath("$.data.fit_level").value("Strong Match"))
                .andExpect(jsonPath("$.data.experience_years").value(3))
                .andExpect(jsonPath("$.data.experience_required").value(2))
                .andExpect(jsonPath("$.data.matched_skills[0]").value("Java"))
                .andExpect(jsonPath("$.data.missing_skills[0]").value("Docker"))
                .andExpect(jsonPath("$.data.recommendations[0]").value("Add Docker project experience"));

        verify(resumeService).processResume(any(), eq("Spring Boot developer role"), eq("Backend Developer"));
    }
}
