package com.example.demo.controller;

import com.example.demo.annotation.UserLoginToken;
import com.example.demo.aop.OperationLogAnnotation;
import com.example.demo.domain.dto.UserDTO;
import com.example.demo.service.UserService;
import com.example.utils.result.ApiResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.util.Map;
@CrossOrigin
@RestController
@RequestMapping("/user")
public class UserController {

    @Autowired
    UserService userService;

    @Autowired
    private HttpServletRequest request;


    //登录
    @OperationLogAnnotation(operModul = "用户系统",operType = "登录", operDesc = "用户登录")

    @PostMapping("/login")
    public ApiResult login(@RequestBody UserDTO user){
        return userService.findByUsername(user);
    }


    @UserLoginToken
    @GetMapping("/getMessage")
    public String getMessage(){
        return "你已通过验证";
    }

    /**
     * 新建账号。
     * 原实现是空壳（直接 return success），根本没写库，已修正为调用 service。
     */
    @UserLoginToken
    @OperationLogAnnotation(operModul = "用户系统", operType = "新增", operDesc = "新增账号")
    @PostMapping("/save/")
    public ApiResult save(@RequestParam("username") String username,
                          @RequestParam("password") String password,
                          @RequestParam(value = "type", required = false) String type,
                          @RequestParam("companyId") Long companyId) {
        return userService.createUser(username, password, type, companyId);
    }

    @UserLoginToken
    @GetMapping("/list/")
    public ApiResult list(@RequestParam Long companyId) {
        return userService.list(companyId);
    }

    @UserLoginToken
    @PostMapping("/changePwd/")
    public ApiResult changePwd(@RequestBody Map<String, String> pwd) {
        return userService.changePwd(pwd);
    }

    @UserLoginToken
    @PostMapping("/changeType/")
    public ApiResult changeType(@RequestBody Map<String, String> type) {
        return userService.changeType(type);
    }

    @UserLoginToken
    @DeleteMapping("/")
    public ApiResult deleteUser(@RequestParam("userId") String userId) {
        return userService.deleteUser(userId);
    }

}
