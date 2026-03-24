package vishal.project.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.util.ArrayList;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Getter
@Setter
@Table(name = "analysis_history")
@AllArgsConstructor
@NoArgsConstructor
public class AnalysisHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    private double ats_score;
    private String fit_level;
    private int experience_years;

    @Column(name = "experience_required", nullable = false)
    private int experience_required;

    private double skill_score;

    @Column(name = "preferred_skill_score", nullable = false)
    private double preferred_skill_score;
    private double keyword_score;
    private double semantic_score;

    @ElementCollection
    @CollectionTable(name = "analysis_history_matched_skills", joinColumns = @JoinColumn(name = "history_id"))
    @Column(name = "skill")
    private List<String> matched_skills = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "analysis_history_missing_skills", joinColumns = @JoinColumn(name = "history_id"))
    @Column(name = "skill")
    private List<String> missing_skills = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "analysis_history_required_skills_matched", joinColumns = @JoinColumn(name = "history_id"))
    @Column(name = "skill")
    private List<String> required_skills_matched = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "analysis_history_required_skills_missing", joinColumns = @JoinColumn(name = "history_id"))
    @Column(name = "skill")
    private List<String> required_skills_missing = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "analysis_history_preferred_skills_matched", joinColumns = @JoinColumn(name = "history_id"))
    @Column(name = "skill")
    private List<String> preferred_skills_matched = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "analysis_history_preferred_skills_missing", joinColumns = @JoinColumn(name = "history_id"))
    @Column(name = "skill")
    private List<String> preferred_skills_missing = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "analysis_history_recommendations", joinColumns = @JoinColumn(name = "history_id"))
    @Column(name = "recommendation", length = 2000)
    private List<String> recommendations = new ArrayList<>();

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

}
