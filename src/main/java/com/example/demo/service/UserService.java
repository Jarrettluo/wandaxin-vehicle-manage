package com.example.demo.service;

import com.example.demo.domain.dto.UserDTO;
import com.example.utils.result.ApiResult;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service("UserService")
public interface UserService {

    ApiResult findByUsername(UserDTO userDTO);

    UserDTO findUserById(String userId);

    ApiResult list(Long companyId);

    ApiResult changePwd(Map<String, String> pwdMap);

    ApiResult changeType(Map<String, String> type);

    ApiResult deleteUser(String userId);

    /** 新建账号（管理员） */
    ApiResult createUser(String username, String password, String type, Long companyId);

}
