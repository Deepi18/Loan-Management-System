-- Database creation
CREATE DATABASE IF NOT EXISTS `los_db`;
USE `los_db`;

-- Users Table
CREATE TABLE IF NOT EXISTS `users` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `role` VARCHAR(20) NOT NULL, -- 'CUSTOMER', 'ADMIN'
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Loan Applications Table
CREATE TABLE IF NOT EXISTS `loan_applications` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `customer_id` BIGINT NOT NULL,
  `loan_type` VARCHAR(50) NOT NULL, -- 'PERSONAL', 'HOME', 'CAR', 'EDUCATION'
  `amount` DECIMAL(15, 2) NOT NULL,
  `interest_rate` DECIMAL(5, 2) NOT NULL,
  `duration_months` INT NOT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'APPROVED', 'REJECTED'
  `remarks` TEXT,
  `applied_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_loan_customer` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Documents Table
CREATE TABLE IF NOT EXISTS `documents` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `loan_application_id` BIGINT NOT NULL,
  `document_name` VARCHAR(255) NOT NULL,
  `document_type` VARCHAR(100) NOT NULL, -- e.g., 'ID_PROOF', 'INCOME_STATEMENT', 'ADDRESS_PROOF'
  `file_path` VARCHAR(512) NOT NULL,
  `uploaded_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_document_loan` FOREIGN KEY (`loan_application_id`) REFERENCES `loan_applications` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
