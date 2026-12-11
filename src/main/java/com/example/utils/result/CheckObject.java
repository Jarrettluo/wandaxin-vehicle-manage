package com.example.utils.result;

import java.lang.reflect.Field;

public class CheckObject {

    // 如果对象不为空，且没有空值。返回false，对象为空或者有空值，返回true
    public static boolean checkObjFieldIsNull(Object obj) throws IllegalAccessException {
        boolean flag = false;
        if(null != obj) {
            for(Field f : obj.getClass().getDeclaredFields()){
                // 如果其中含有getId的属性，那么就跳过
                if(f.getName().equals("id")){
                    continue;
                }
                f.setAccessible(true); // 在用反射时访问私有变量
                if(f.get(obj) == null || f.get(obj).equals("")){
                    flag = true;
                    return flag;
                }
                if(f.get(obj) != null&&f.get(obj).toString().trim().equals("")){
                    flag = true;
                    return flag;
                }
            }
        } else {
            flag = false;
        }
        return flag;
    }

    /**
     * 只校验指定的必填字段是否为 null 或空串。
     *
     * 原 checkObjFieldIsNull 要求对象的所有字段都非空，对含有可选字段的 DTO
     * （如销售单的返佣/保险退费/佣金）永远返回 true，导致接口必然报“参数错误”。
     * 新接口用于只校验真正必填的字段。
     *
     * @param obj            待校验对象
     * @param requiredFields 必填字段名
     * @return true 表示存在缺失（校验不通过）
     */
    public static boolean hasMissingRequired(Object obj, String... requiredFields) {
        if (obj == null) {
            return true;
        }
        for (String name : requiredFields) {
            try {
                Field f = obj.getClass().getDeclaredField(name);
                f.setAccessible(true);
                Object v = f.get(obj);
                if (v == null) {
                    return true;
                }
                if (v instanceof CharSequence && v.toString().trim().isEmpty()) {
                    return true;
                }
            } catch (NoSuchFieldException e) {
                // 字段不存在：视为配置错误，直接判为缺失
                return true;
            } catch (IllegalAccessException e) {
                return true;
            }
        }
        return false;
    }
}