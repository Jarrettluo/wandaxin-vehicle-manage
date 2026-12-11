package com.example.demo;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 应用启动与基础接口测试。
 *
 * 原实现有两个问题：
 * 1. 用 JUnit4 的 @Before，但测试是 JUnit5 → setUp 不执行，mockMvc 为 null
 * 2. TestHttpRequest 直连外部 VIN 查询服务（硬编码 API Key），
 *    网络不通就失败，且把密钥泄漏在代码里 → 已移除
 */
@SpringBootTest
@AutoConfigureMockMvc
@org.springframework.test.context.ActiveProfiles("test")
class WandaxinVehicleManageApplicationTests {

    @Autowired
    private WebApplicationContext webApplicationContext;

    @Autowired
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        if (mockMvc == null) {
            mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext).build();
        }
    }

    @Test
    void contextLoads() {
        // 上下文能加载即通过
    }

    @Test
    void healthEndpointShouldReturnOkCode() throws Exception {
        mockMvc.perform(get("/company/list/"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").exists());
    }
}
