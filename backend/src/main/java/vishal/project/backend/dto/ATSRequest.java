package vishal.project.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class ATSRequest {
    private String resume;

    @JsonProperty("job_description")
    private String jobDescription;

    @JsonProperty("job_role")
    private String jobRole;
}
