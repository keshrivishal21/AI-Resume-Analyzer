package vishal.project.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vishal.project.backend.entity.AnalysisHistory;

import java.util.List;

public interface AnalysisHistoryRepository extends JpaRepository<AnalysisHistory,Long> {
    List<AnalysisHistory> findByUser_IdOrderByCreatedAtDesc(Long userId);
}
