package vishal.project.backend.service;

import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vishal.project.backend.dto.AnalysisHistoryDto;
import vishal.project.backend.dto.ATSResponse;
import vishal.project.backend.entity.AnalysisHistory;
import vishal.project.backend.entity.User;
import vishal.project.backend.repository.AnalysisHistoryRepository;
import vishal.project.backend.repository.UserRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
public class HistoryService {
    private final AnalysisHistoryRepository analysisHistoryRepository;
    private final ModelMapper modelMapper;
    private final UserRepository userRepository;

    @Transactional
    public void saveHistory(Long userId,ATSResponse response) {

        AnalysisHistory history = modelMapper.map(response, AnalysisHistory.class);
        User user = userRepository.getReferenceById(userId);
        history.setUser(user);
        analysisHistoryRepository.save(history);
    }

    @Transactional(readOnly = true)
    public List<AnalysisHistoryDto> getHistoryForUser(Long userId) {
        return analysisHistoryRepository.findByUser_IdOrderByCreatedAtDesc(userId)
                .stream()
                .map(history -> modelMapper.map(history, AnalysisHistoryDto.class))
                .toList();
    }
}
