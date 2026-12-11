package com.example.demo.config;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.Module;
import com.fasterxml.jackson.databind.module.SimpleModule;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.converter.json.Jackson2ObjectMapperBuilder;

import java.io.IOException;
import java.sql.Date;
import java.sql.Timestamp;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.TimeZone;

/**
 * Jackson 配置：让 java.sql.Date / java.sql.Timestamp 能接受
 * "2022-01-05" / "2022-01-05 12:00:00" / 时间戳 等多种格式。
 *
 * 原项目直接声明 java.sql.Date 字段，Jackson 默认只认
 * "yyyy-MM-dd'T'HH:mm:ss.SSSZ"，导致前端传 "2022-01-05" 就 400。
 */
@Configuration
public class JacksonConfig {

    private static final String DATE_ONLY = "yyyy-MM-dd";
    private static final String DATE_TIME = "yyyy-MM-dd HH:mm:ss";
    private static final String ISO = "yyyy-MM-dd'T'HH:mm:ss";

    @Bean
    public Jackson2ObjectMapperBuilder jackson2ObjectMapperBuilder() {
        Jackson2ObjectMapperBuilder builder = new Jackson2ObjectMapperBuilder();
        builder.timeZone(TimeZone.getTimeZone("GMT+8"));
        builder.simpleDateFormat(DATE_TIME);
        builder.modules(new JavaTimeModule(), sqlDateModule());
        return builder;
    }

    @Bean
    public Module sqlDateModule() {
        SimpleModule module = new SimpleModule("SqlDateModule");
        module.addDeserializer(Date.class, new JsonDeserializer<Date>() {
            @Override
            public Date deserialize(JsonParser p, DeserializationContext ctx) throws IOException {
                String text = p.getText();
                if (text == null || text.trim().isEmpty()) {
                    return null;
                }
                text = text.trim();
                // 纯数字：当作毫秒时间戳
                if (text.matches("^\\d{10,13}$")) {
                    long ts = Long.parseLong(text);
                    if (ts < 10000000000L) {
                        ts *= 1000L;
                    }
                    return new Date(ts);
                }
                String[] patterns = {DATE_ONLY, DATE_TIME, ISO, "yyyy/MM/dd", "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'"};
                for (String pattern : patterns) {
                    try {
                        return new Date(new SimpleDateFormat(pattern).parse(text).getTime());
                    } catch (ParseException ignored) {
                        // 试下一个格式
                    }
                }
                throw new IOException("无法解析日期: " + text);
            }
        });
        module.addDeserializer(Timestamp.class, new JsonDeserializer<Timestamp>() {
            @Override
            public Timestamp deserialize(JsonParser p, DeserializationContext ctx) throws IOException {
                String text = p.getText();
                if (text == null || text.trim().isEmpty()) {
                    return null;
                }
                text = text.trim();
                if (text.matches("^\\d{10,13}$")) {
                    long ts = Long.parseLong(text);
                    if (ts < 10000000000L) {
                        ts *= 1000L;
                    }
                    return new Timestamp(ts);
                }
                String[] patterns = {DATE_TIME, DATE_ONLY, ISO, "yyyy/MM/dd"};
                for (String pattern : patterns) {
                    try {
                        return new Timestamp(new SimpleDateFormat(pattern).parse(text).getTime());
                    } catch (ParseException ignored) {
                        // 试下一个格式
                    }
                }
                throw new IOException("无法解析时间: " + text);
            }
        });
        return module;
    }
}