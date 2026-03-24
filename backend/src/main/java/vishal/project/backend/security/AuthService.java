package vishal.project.backend.security;


import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import vishal.project.backend.dto.LoginDto;
import vishal.project.backend.dto.SignUpRequestDto;
import vishal.project.backend.dto.UserDto;
import vishal.project.backend.entity.User;
import vishal.project.backend.entity.enums.Role;
import vishal.project.backend.exception.BadRequestException;
import vishal.project.backend.exception.UnauthorizedException;
import vishal.project.backend.repository.UserRepository;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final ModelMapper modelMapper;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JWTService jwtService;

    public UserDto signUp(SignUpRequestDto signUpRequestDto) {

        User user = userRepository.findByEmail(signUpRequestDto.getEmail()).orElse(null);

        if (user != null) {
            throw new BadRequestException("Email already exists");
        }

        User newUser = modelMapper.map(signUpRequestDto, User.class);
        newUser.setRole(Role.USER);
        newUser.setPassword(passwordEncoder.encode(signUpRequestDto.getPassword()));
        newUser = userRepository.save(newUser);

        return modelMapper.map(newUser, UserDto.class);
    }

    public String login(LoginDto loginDto) {

        User user = userRepository.findByEmail(loginDto.getEmail())
                .orElseThrow(() -> new UnauthorizedException("Invalid credentials"));
        if (!passwordEncoder.matches(loginDto.getPassword(), user.getPassword())) {
            throw new UnauthorizedException("Invalid credentials");
        }
        return jwtService.generateAccessToken(user);
    }
    
}
