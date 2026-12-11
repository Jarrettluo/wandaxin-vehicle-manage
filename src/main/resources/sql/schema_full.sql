-- ============================================================
-- 车管家 · 二手车管理平台 · 完整数据库结构
-- 与代码中的 MyBatis 注解/DTO 字段一一对应
-- MySQL 8.0
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
-- 公司（多租户）
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `company` (
  `id` int NOT NULL AUTO_INCREMENT,
  `company_name` varchar(100) NOT NULL COMMENT '公司名称',
  `abbreviation` varchar(40) NOT NULL COMMENT '简称',
  `valid_account` int unsigned DEFAULT 1 COMMENT '可用账号数',
  `expiration_time` datetime NOT NULL COMMENT '到期时间',
  `status` tinyint NOT NULL DEFAULT 1 COMMENT '1=启用 0=停用',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `modify_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_company_name` (`company_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='公司';

-- ------------------------------------------------------------
-- 用户
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `user` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(255) NOT NULL COMMENT '登录名',
  `password` varchar(255) NOT NULL COMMENT '密码（SHA-256 加盐）',
  `type` varchar(16) NOT NULL DEFAULT 'admin' COMMENT 'admin/employee',
  `company_id` int DEFAULT NULL COMMENT '所属公司',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  KEY `idx_company` (`company_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户';

-- ------------------------------------------------------------
-- 车辆
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `vehicle_information` (
  `id` int NOT NULL AUTO_INCREMENT,
  `company_id` int DEFAULT NULL COMMENT '所属公司',
  `vehicle_plate` varchar(45) NOT NULL COMMENT '车牌',
  `vehicle_brand` varchar(45) DEFAULT NULL COMMENT '品牌',
  `registration_date` datetime DEFAULT NULL COMMENT '登记日期',
  `vehicle_color` varchar(45) DEFAULT NULL COMMENT '颜色',
  `purchase_date` datetime DEFAULT NULL COMMENT '收购日期',
  `purchase_price` int NOT NULL DEFAULT 0 COMMENT '收购价',
  `vehicle_note` varchar(255) DEFAULT NULL COMMENT '备注',
  `saleitem_id` int DEFAULT NULL COMMENT '销售单 id',
  `sell_state` varchar(16) NOT NULL DEFAULT 'unsale' COMMENT 'unsale/sold',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `modify_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_company` (`company_id`),
  KEY `idx_plate` (`vehicle_plate`),
  KEY `idx_sell_state` (`sell_state`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='车辆信息';

-- ------------------------------------------------------------
-- 合伙人（车辆相关支出方）
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `partner` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(45) NOT NULL COMMENT '合伙人姓名',
  `price` int NOT NULL COMMENT '分成/投入金额',
  `vehicle_id` int NOT NULL COMMENT '所属车辆',
  PRIMARY KEY (`id`),
  KEY `idx_vehicle` (`vehicle_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='合伙人';

-- ------------------------------------------------------------
-- 整备记录（车辆整备支出）
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `preparedness` (
  `id` int NOT NULL AUTO_INCREMENT,
  `repair_item` varchar(45) NOT NULL COMMENT '整备项目',
  `repair_price` int NOT NULL COMMENT '整备金额',
  `handler_name` varchar(45) DEFAULT NULL COMMENT '经办人',
  `handle_date` datetime DEFAULT NULL COMMENT '经办日期',
  `vehicle_id` int NOT NULL COMMENT '所属车辆',
  PRIMARY KEY (`id`),
  KEY `idx_vehicle` (`vehicle_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='整备记录';

-- ------------------------------------------------------------
-- 整备项目字典
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `preparatory_item` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(45) NOT NULL COMMENT '项目名称',
  `company_id` int DEFAULT NULL COMMENT '所属公司（default 类型为 NULL）',
  `type` varchar(16) NOT NULL DEFAULT 'user' COMMENT 'default/user',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_name_company_type` (`name`, `company_id`, `type`),
  KEY `idx_company` (`company_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='整备项目字典';

-- ------------------------------------------------------------
-- 销售单
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sale_item` (
  `id` int NOT NULL AUTO_INCREMENT,
  `company_id` int DEFAULT NULL COMMENT '所属公司',
  `vehicle_id` int NOT NULL COMMENT '所属车辆',
  `sale_price` int NOT NULL DEFAULT 0 COMMENT '销售价',
  `commission_rate` double DEFAULT 6 COMMENT '佣金比例(%)',
  `commission_price` double DEFAULT NULL COMMENT '佣金金额',
  `repair_price` int DEFAULT NULL COMMENT '整备成本合计',
  `partner_price` int DEFAULT NULL COMMENT '合伙人分成合计',
  `partner_profit` float DEFAULT NULL COMMENT '合伙人利润',
  `self_profit` float NOT NULL DEFAULT 0 COMMENT '自留利润',
  `mortgage_rebate` float DEFAULT 0 COMMENT '贷款返佣',
  `insurance_refund` float DEFAULT 0 COMMENT '保险退费',
  `sale_date` datetime DEFAULT NULL COMMENT '销售日期',
  `clear_state` tinyint DEFAULT 0 COMMENT '0=未清 1=已清',
  `created_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_vehicle` (`vehicle_id`),
  KEY `idx_company` (`company_id`),
  KEY `idx_sale_date` (`sale_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='销售单';

-- ------------------------------------------------------------
-- 操作日志
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `operation_log` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_code` varchar(20) DEFAULT NULL COMMENT '操作人',
  `ip` varchar(255) DEFAULT NULL COMMENT '来源 IP',
  `type` varchar(255) DEFAULT NULL COMMENT '操作类型',
  `description` varchar(255) DEFAULT NULL COMMENT '描述',
  `model` varchar(255) DEFAULT NULL COMMENT '模块',
  `operation_time` datetime DEFAULT NULL COMMENT '操作时间',
  `result` varchar(255) DEFAULT NULL COMMENT '结果',
  `params` varchar(512) DEFAULT NULL COMMENT '请求参数',
  `company_id` int DEFAULT NULL COMMENT '所属公司',
  PRIMARY KEY (`id`),
  KEY `idx_time` (`operation_time`),
  KEY `idx_company` (`company_id`),
  KEY `idx_user` (`user_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='操作日志';

-- ------------------------------------------------------------
-- 车辆描述（VIN 等扩展信息）
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `vehicle_description` (
  `id` int NOT NULL AUTO_INCREMENT,
  `vehicle_id` int NOT NULL,
  `vin_code` varchar(32) DEFAULT NULL COMMENT '车架号',
  `description` text COMMENT '车辆描述',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_vehicle` (`vehicle_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='车辆扩展描述';

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 初始数据
-- ============================================================

-- 默认公司
INSERT INTO `company` (`company_name`, `abbreviation`, `valid_account`, `expiration_time`, `status`)
VALUES ('成都万达鑫二手车经销有限公司', '万达鑫', 10, '2030-12-31 23:59:59', 1)
ON DUPLICATE KEY UPDATE `abbreviation` = VALUES(`abbreviation`);

-- 默认管理员：admin / admin123
-- 密码存储格式：sha256(salt + password) 的 hex，salt 存在 password 字段前 32 位
-- 实际由应用启动时自动初始化（见 DataInitializer），这里不硬编码
-- 默认整备项目字典
INSERT INTO `preparatory_item` (`name`, `company_id`, `type`) VALUES
  ('清洗', NULL, 'default'),
  ('保养', NULL, 'default'),
  ('轮胎', NULL, 'default'),
  ('钣金喷漆', NULL, 'default'),
  ('内饰翻新', NULL, 'default'),
  ('过户', NULL, 'default'),
  ('年检', NULL, 'default'),
  ('保险', NULL, 'default')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);