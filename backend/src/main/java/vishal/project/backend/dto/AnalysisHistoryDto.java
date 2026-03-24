package vishal.project.backend.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class AnalysisHistoryDto {
    private Long id;
    private double ats_score;
    private String fit_level;
    private int experience_years;
    private int experience_required;
    private double skill_score;
    private double preferred_skill_score;
    private double keyword_score;
    private double semantic_score;
    private List<String> matched_skills;
    private List<String> missing_skills;
    private List<String> required_skills_matched;
    private List<String> required_skills_missing;
    private List<String> preferred_skills_matched;
    private List<String> preferred_skills_missing;
    private List<String> recommendations;
    private LocalDateTime createdAt;
}
