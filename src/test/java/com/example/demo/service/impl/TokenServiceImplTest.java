package com.example.demo.service.impl;

import com.example.demo.domain.dto.UserDTO;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Token 生成单元测试。
 *
 * 原实现用 @Autowired 但没有 Spring 上下文注解，tokenService 为 null，
 * 测试必然 NPE。这里改为直接 new，不依赖容器。
 */
class TokenServiceImplTest {

    private final TokenServiceImpl tokenService = new TokenServiceImpl();

    @Test
    void getTokenShouldContainUserIdAndBeVerifiable() {
        UserDTO userDTO = new UserDTO();
        userDTO.setId("1");
        userDTO.setUsername("ljr");
        userDTO.setPassword("123456");

        String token = tokenService.getToken(userDTO);

        assertThat(token).isNotNull();
        assertThat(token.split("\\.")).hasSize(3);          // JWT 三段
        assertThat(com.auth0.jwt.JWT.decode(token).getAudience()).containsExactly("1");
    }
}
