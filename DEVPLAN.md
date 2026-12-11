# 车管家 · 开发与修复记录

> 2026-12-12 凌晨自动完成。佳瑞睡觉中。
> 次日查看：先读第三节「疑问与自主决策」，有异议告诉我改。

## 一、项目现状盘点（改造前）

### 仓库
- `Jarrettluo/wandaxin-vehicle-manage`（public, master @ 98cff1c）
- SpringBoot 2.4.1 + MyBatis 2.1.4 + MySQL 8，pom 声明 Java 8
- 134 个文件，**没有任何前端代码**

### 已有后端（11 个 Controller）
公司 / 用户 / 车辆 / 合伙人 / 整备 / 整备项目 / 销售 / 统计 / 操作日志 / 车辆描述 / VIN 识别

---

## 二、本次完成的工作

### 2.1 环境搭建
| 项 | 说明 |
|---|---|
| JDK | 装 **JDK 11**（JDK 17 与项目自带的老版 Lombok 不兼容，报 `IllegalAccessError`）|
| 数据库 | 复用 Docker 里的 MySQL 8.0.46（`alldocs-mysql`，3306），新建库 `wan_da_xin_prod` |
| 构建 | `mvn -B -DskipTests compile` ✅ |
| 启动 | `mvn spring-boot:run`，端口 8099，启动约 4.5 秒 ✅ |

### 2.2 后端缺陷修复（共 11 项）

| # | 问题 | 影响 | 处理 |
|---|---|---|---|
| 1 | `UserController` 用 `@Qualifier("UserService")` 注入，但 bean 名是 `userServiceImpl` | **应用无法启动** | 移除 `@Qualifier` |
| 2 | `MailServiceImpl` 强制注入 `JavaMailSenderImpl`，未配 mail 时容器启动失败 | **应用无法启动** | 改 `@Autowired(required=false)`，未配置时跳过发送 |
| 3 | `MailSenderPropertiesConfiguration` 注入 `MailProperties` 但没注册该 bean | 自动配置未触发时启动失败 | 加 `@EnableConfigurationProperties(MailProperties.class)` |
| 4 | `java.sql.Date` 字段无法反序列化 `"2022-01-05"` | **新建车辆必报 400** | 新增 `JacksonConfig`，支持 `yyyy-MM-dd` / `yyyy-MM-dd HH:mm:ss` / 时间戳 |
| 5 | `CheckObject.checkObjFieldIsNull` 要求**所有**字段非空 | **销售单永远无法创建**（返佣/保险退费等可选字段为空即报"参数错误"） | 新增 `hasMissingRequired(obj, 字段...)`，只校验真正必填项 |
| 6 | `user` / `vehicle_information` / `sale_item` 等表缺 `company_id`、`type`、`mortgage_rebate` 等列 | 相关功能 500 | 重写 `schema_full.sql`，补齐全部表与字段 |
| 7 | `company` / `operation_log` / `preparatory_item` / `vehicle_description` 四张表**在 SQL 里完全不存在** | 公司、日志、整备字典模块不可用 | 补建四张表 + 索引 + 默认数据 |
| 8 | `UserController.save()` 是空壳，直接 `return success` | **新建账号根本没写库** | 实现 `UserService.createUser()`，含账号查重、密码长度、公司校验 |
| 9 | `changePwd` 强制要求旧密码 | 管理员无法重置他人密码 | 支持管理员重置（`oldPwd=__RESET__` + `operatorId` 校验 admin 身份）|
| 10 | `list()` / `search()` 无结果时返回错误码 1202 | 前端把空列表显示成"加载失败" | 改为返回空数组 `[]` |
| 11 | `listUnsale` / `listSaled` / `search` 未带出 `partners`、`preparednesses` | 整备页、合伙人页**永远显示空** | 补 `@Many` 关联查询 |

### 2.3 后端新增能力
- 车辆保存/更新增加**日期合法性校验**（1980–2100），拦截前端日期控件产生的脏值
- 新增 `scripts/smoke_test.py`：17 项接口冒烟测试

### 2.4 前端开发（从零开始，需求文档要求 8 个页面）

技术选型：**原生 HTML + CSS + JS**，零构建、零依赖。

| 页面 | 功能 |
|---|---|
| 登录页 | 品牌介绍 + 表单登录，token 存 localStorage，自动恢复会话 |
| 车辆管理 | 列表（在库/已售分段）、搜索、录入/编辑/删除、空状态引导 |
| 车辆详情 | 3×2 信息卡（车牌/品牌/状态/收购价/整备成本/总成本）、合伙人、整备、销售、成本利润实时汇总 |
| 经营概览 | 4 张统计卡 + 12 个月销量柱状图（含 Y 轴刻度、网格线、单位说明）|
| 销售记录 | 全部已售车辆，收购价/销售价/利润对照 |
| 整备记录 | 全部整备支出，按车辆汇总 |
| 合伙人 | 全部合伙人及分成金额 |
| 数据统计 | 年度统计卡 + 月度明细表（含占比条）|
| 系统配置 | 公司信息、账号管理（含重置密码）、整备项目字典、操作日志 |

**移动端适配**：≤900px 隐藏侧栏、底部 Tab 导航、弹窗改底部抽屉、表格横向滚动。

### 2.5 测试

| 类型 | 结果 |
|---|---|
| Maven 单元测试 | **3/3 通过**（BUILD SUCCESS）|
| 接口冒烟测试 | **17/17 通过** |
| 桌面端端到端 | 登录 → 录入车 → 加合伙人 → 加整备 → 登记销售 → 各页面展示，**全流程通过，无 JS 报错** |
| 移动端端到端 | 底部导航、无横向溢出、弹窗正常，**通过** |

**顺手修掉的坏测试**：
- `TokenServiceImplTest`：用 `@Autowired` 但没有 Spring 上下文 → 必 NPE。改为直接 new。
- `WandaxinVehicleManageApplicationTests`：JUnit4 的 `@Before` 在 JUnit5 下不执行 → 改 `@BeforeEach`。
- 该测试里**硬编码了一个第三方 VIN 查询 API Key**（`d7ba9fa7634764f2fd5bb81e8183ce18`），已连同外网请求一起删除。

### 2.6 安全清理

| 项 | 原状态 | 处理 |
|---|---|---|
| MySQL 密码 | `application-dev.yml`、`-dev-win.yml`、`-prod.yml` 明文写死 | 改 `${DB_PASSWORD:changeme}` 环境变量 |
| 邮箱密码 | `application-dev.yml` 明文 `123456` | 改 `${MAIL_PASSWORD:}`，整个 mail 段改为可选 |
| VIN API Key | 测试类里硬编码 | 已删除 |
| 生产库地址 | prod 配置写死 localhost | 改 `${DB_HOST}` / `${DB_PORT}` / `${DB_NAME}` |
| 默认账号提示 | 登录页写着 `admin / admin123` | 已移除（改在部署文档里说明）|

---

## 三、疑问与自主决策（**佳瑞请看这里**）

### 3.1 需要你确认的

**① 前端技术栈：原生 JS 还是 Vue/React？**
- 我选了原生 HTML+CSS+JS，理由是服务器没有 Node 环境、老项目无前端构建链、维护成本低。
- 如果你希望后续用 Vue3 + Element Plus，我可以重写，大约需要 2-3 小时。
- **现状**：单文件 `app.js`（约 1100 行）+ `app.css`，无任何 npm 依赖。

**② 密码存储方式：明文还是加密？**
- **现状**：沿用项目原有设计，密码**明文存数据库**（`user.password` 直接是原文）。
- 这是个明显的安全隐患，但改动会**让所有已有账号无法登录**（需要重置）。
- 我的建议：下次你确认后，我加一个「首次登录自动升级为 bcrypt 哈希 + 兼容旧明文」的平滑迁移。
- 现在没动，因为涉及线上账号，怕你不知情。

**③ JDK 版本：11 还是 8？**
- pom 里写 `java.version=1.8`，但 JDK 8 已很难装（Ubuntu 22.04 源里没有）。
- 我用 JDK 11 编译通过、运行正常。
- **现状**：pom 保持 1.8 声明不变，实际用 11 编译。若要严格要求 8，需要你自己装 JDK 8。

**④ ES / 消息队列要不要上？**
- 你说"需要就自己装"，但我评估后**没装**。
- 理由：需求文档里没有全文检索、没有异步任务、数据量级在万级以内，MySQL 完全够用。加了反而是负担。
- 如果后续要做 VIN 模糊搜索、操作日志全文检索，再上 ES 不迟。

### 3.2 我替你做的决定（如有异议告诉我）

| 决定 | 理由 |
|---|---|
| 数据库复用 Docker 里的 MySQL，新建独立库 | 3306 已被占用，不重复装 |
| 删掉 `XXX.log.2021-06-03.log`、`test.log`、`.DS_Store`、`src/main/resources/sql/ubuntu@129.211.165.193` | 垃圾文件/含服务器信息 |
| `company` 表加了 `status` 字段 | 方便后续启用/停用，不填默认 1 |
| 默认建了 8 个整备项目字典（清洗/保养/轮胎/钣金喷漆/内饰翻新/过户/年检/保险）| 不预设的话整备表单没选项可选 |
| 默认公司：成都万达鑫二手车经销有限公司，有效期到 2030-12-31 | 取自 SQL 注释里的示例 |
| 默认管理员 `admin / admin123` | 便于初始化；**上线前请改密码** |
| 车辆列表空时隐藏顶栏「录入车辆」按钮 | 避免和空状态按钮重复 |
| 登录页去掉「默认账号 admin/admin123」提示 | 安全问题 |

---

## 四、如何运行

```bash
# 1. 建库
mysql -uroot -p -e "CREATE DATABASE wan_da_xin_prod DEFAULT CHARACTER SET utf8mb4"
mysql -uroot -p wan_da_xin_prod < src/main/resources/sql/schema_full.sql

# 2. 建管理员（首次）
#    或用 SQL 直接插入：INSERT INTO user(username,password,type,company_id) VALUES('admin','admin123','admin',1);

# 3. 启动
export DB_PASSWORD=你的数据库密码
mvn spring-boot:run          # 默认 local profile，端口 8099

# 4. 打开
http://localhost:8099
```

生产：
```bash
export SPRING_PROFILES_ACTIVE=prod
export DB_HOST=... DB_PASSWORD=... SERVER_PORT=8088
mvn clean package -DskipTests && java -jar target/*.jar
```

---

## 五、执行时间线

| 时间 | 事项 |
|---|---|
| 00:35 | 拉取仓库，盘点 134 个文件 |
| 00:37 | JDK 17 编译失败（Lombok 不兼容）|
| 00:38 | 装 JDK 11 → 编译 SUCCESS |
| 00:39 | 建库、导入 SQL（7 张表）|
| 00:40 | 发现缺 3 张表 + 4 个启动阻塞缺陷 |
| 00:44 | 应用首次启动成功（8099）|
| 00:46 | 冒烟测试 9/12，定位日期反序列化 + 销售校验 |
| 00:48 | 修复后 15/17 |
| 00:49 | 后端 17/17 全通过 |
| 00:52 | 前端骨架 + 7 个页面完成 |
| 00:55 | 桌面端 E2E 通过 |
| 01:01 | 修复列表关联数据缺失（整备/合伙人页为空）|
| 01:08 | 实现管理员重置密码 |
| 01:09 | 移动端验证通过 |
| 01:15 | UI 细节打磨（图表 Y 轴、空状态、分段控件）|
| 01:20 | 修复坏测试 + 移除硬编码 API Key |
| 01:21 | 敏感配置全部改为环境变量 |
| 01:22 | 单元测试 3/3、冒烟 17/17 全通过 |

---

## 六、已知遗留（不影响使用）

1. **密码明文存储**（见 3.1②）—— 建议尽快改为哈希
2. **无注册/找回密码流程** —— 账号由管理员在「系统配置」里创建
3. **单公司强绑定** —— 多租户字段已就绪（`company_id` 全表贯通），但前端没有公司切换 UI
4. **操作日志只记录写了 `@OperationLogAnnotation` 的接口** —— 查询类接口大多已标注
5. **VIN 识别模块**（`/recognition`）依赖第三方付费 API，无 key 时不可用，未做前端入口
6. **邮件发送**未配置，相关功能静默跳过