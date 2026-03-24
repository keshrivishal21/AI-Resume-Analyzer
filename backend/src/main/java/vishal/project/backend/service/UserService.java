package vishal.project.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import vishal.project.backend.entity.User;
import vishal.project.backend.exception.ResourceNotFoundException;
import vishal.project.backend.repository.UserRepository;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;



    public User getUserById(Long id) {
        return userRepository.findById(id).orElseThrow(()->new ResourceNotFoundException("User not found with id: "+id));
    }

}
