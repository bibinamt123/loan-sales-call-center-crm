-- MySQL dump 10.13  Distrib 26.10.0, for Win64 (x86_64)
--
-- Host: localhost    Database: loan_crm
-- ------------------------------------------------------
-- Server version	26.10.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ 'a23e2676-efea-11f1-b34d-104c4b950b78:1-42';

--
-- Table structure for table `banks`
--

DROP TABLE IF EXISTS `banks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `banks` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bank_name` varchar(150) NOT NULL,
  `branch_name` varchar(150) DEFAULT NULL,
  `contact_person` varchar(100) DEFAULT NULL,
  `phone` varchar(15) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `address` text,
  `status` enum('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `banks`
--

LOCK TABLES `banks` WRITE;
/*!40000 ALTER TABLE `banks` DISABLE KEYS */;
INSERT INTO `banks` VALUES (1,'State Bank of India','Kozhikode Main Branch','Rajesh Kumar','9876543210','sbi@example.com','Kozhikode, Kerala','ACTIVE','2026-12-04 05:13:15');
/*!40000 ALTER TABLE `banks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `call_logs`
--

DROP TABLE IF EXISTS `call_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `call_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `lead_id` int NOT NULL,
  `employee_id` int NOT NULL,
  `call_status` varchar(50) DEFAULT NULL,
  `remarks` text,
  `call_date` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `lead_id` (`lead_id`),
  KEY `employee_id` (`employee_id`),
  CONSTRAINT `call_logs_ibfk_1` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`),
  CONSTRAINT `call_logs_ibfk_2` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `call_logs`
--

LOCK TABLES `call_logs` WRITE;
/*!40000 ALTER TABLE `call_logs` DISABLE KEYS */;
INSERT INTO `call_logs` VALUES (1,1,1,'INTERESTED','Customer is interested in a personal loan.','2026-12-04 14:47:25'),(2,1,1,'INTERESTED','Customer is interested in a personal loan.','2026-12-04 21:04:05'),(3,5,3,'INTERESTED',NULL,'2026-12-05 00:40:59');
/*!40000 ALTER TABLE `call_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customer_documents`
--

DROP TABLE IF EXISTS `customer_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customer_documents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `lead_id` int NOT NULL,
  `employee_id` int NOT NULL,
  `document_type` enum('ID_PROOF','ADDRESS_PROOF','INCOME_PROOF','BANK_STATEMENT','OTHER') NOT NULL,
  `original_name` varchar(255) NOT NULL,
  `stored_name` varchar(255) NOT NULL,
  `file_path` varchar(500) NOT NULL,
  `mime_type` varchar(100) NOT NULL,
  `file_size` int NOT NULL,
  `status` enum('PENDING','VERIFIED','REJECTED') DEFAULT 'PENDING',
  `verification_remarks` text,
  `verified_by` int DEFAULT NULL,
  `uploaded_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `verified_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `lead_id` (`lead_id`),
  KEY `employee_id` (`employee_id`),
  KEY `verified_by` (`verified_by`),
  CONSTRAINT `customer_documents_ibfk_1` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`),
  CONSTRAINT `customer_documents_ibfk_2` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`),
  CONSTRAINT `customer_documents_ibfk_3` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customer_documents`
--

LOCK TABLES `customer_documents` WRITE;
/*!40000 ALTER TABLE `customer_documents` DISABLE KEYS */;
INSERT INTO `customer_documents` VALUES (1,1,1,'ID_PROOF','jsudemyceryificate.pdf','d7a3aa7c-a8f1-46da-bd90-be3eb747f315.pdf','C:/Users/bibin/Desktop/loan-crm/backend/uploads/documents/d7a3aa7c-a8f1-46da-bd90-be3eb747f315.pdf','application/pdf',216608,'VERIFIED','Document checked and approved successfully.',1,'2026-12-04 04:37:03','2026-12-04 15:45:38'),(2,1,1,'ADDRESS_PROOF','Git Commands.pdf','319537c3-3fec-45a4-adc6-0e10970eeefb.pdf','C:/Users/bibin/Desktop/loan-crm/backend/uploads/documents/319537c3-3fec-45a4-adc6-0e10970eeefb.pdf','application/pdf',40421,'REJECTED','Document is unclear. Please upload a readable copy.',1,'2026-12-04 04:51:54','2026-12-04 15:53:17'),(3,5,3,'ADDRESS_PROOF','Screenshot 2026-12-05 004336.png','f5e9ea3a-7ef7-4726-83c0-8e05ef21c69e.png','C:\\Users\\sumit\\Desktop\\Bibina\\loan-crm-20261204T132228Z-1-001\\loan-crm\\backend\\uploads\\documents\\f5e9ea3a-7ef7-4726-83c0-8e05ef21c69e.png','image/png',131544,'VERIFIED',NULL,1,'2026-12-04 19:13:57','2026-12-05 00:45:24');
/*!40000 ALTER TABLE `customer_documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customers`
--

DROP TABLE IF EXISTS `customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `phone` varchar(15) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `address` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customers`
--

LOCK TABLES `customers` WRITE;
/*!40000 ALTER TABLE `customers` DISABLE KEYS */;
INSERT INTO `customers` VALUES (1,'Rahul Kumar','9876543210','rahul@gmail.com','Kozhikode, Kerala','2026-12-04 03:17:01'),(2,'Arun Kumar','9876543212','arun@gmail.com','Kozhikode','2026-12-04 06:26:03'),(3,'Meera Nair','9876543213','meera@gmail.com','Kochi','2026-12-04 06:26:03'),(4,'Rahul Das','9876543214','rahul@gmail.com','Calicut','2026-12-04 06:26:03'),(5,'Arun Kumar','9876543210','arun@gmail.com',NULL,'2026-12-04 19:04:30'),(6,'Anjali P','9876543211','anjali@gmail.com',NULL,'2026-12-04 19:04:30'),(7,'Rahul M','9876543212','rahul@gmail.com',NULL,'2026-12-04 19:04:30');
/*!40000 ALTER TABLE `customers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employees`
--

DROP TABLE IF EXISTS `employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employees` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `phone` varchar(15) DEFAULT NULL,
  `joining_date` date DEFAULT NULL,
  `daily_call_target` int NOT NULL DEFAULT '100',
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  CONSTRAINT `employees_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employees`
--

LOCK TABLES `employees` WRITE;
/*!40000 ALTER TABLE `employees` DISABLE KEYS */;
INSERT INTO `employees` VALUES (1,2,'9876543210','2026-12-04',100),(2,3,'9876543212','2026-12-04',100),(3,5,'9876543210','2026-12-05',100);
/*!40000 ALTER TABLE `employees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `follow_ups`
--

DROP TABLE IF EXISTS `follow_ups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `follow_ups` (
  `id` int NOT NULL AUTO_INCREMENT,
  `lead_id` int NOT NULL,
  `employee_id` int NOT NULL,
  `follow_up_date` datetime NOT NULL,
  `notes` text,
  `status` varchar(50) DEFAULT 'PENDING',
  PRIMARY KEY (`id`),
  KEY `lead_id` (`lead_id`),
  KEY `employee_id` (`employee_id`),
  CONSTRAINT `follow_ups_ibfk_1` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`),
  CONSTRAINT `follow_ups_ibfk_2` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `follow_ups`
--

LOCK TABLES `follow_ups` WRITE;
/*!40000 ALTER TABLE `follow_ups` DISABLE KEYS */;
INSERT INTO `follow_ups` VALUES (1,1,1,'2026-12-05 10:30:00','Call customer tomorrow to discuss loan interest rates.','COMPLETED'),(2,5,3,'2026-12-14 02:45:00','Call customer regarding personal loan documents','COMPLETED');
/*!40000 ALTER TABLE `follow_ups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lead_assignments`
--

DROP TABLE IF EXISTS `lead_assignments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lead_assignments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `lead_id` int NOT NULL,
  `employee_id` int NOT NULL,
  `assigned_by` int NOT NULL,
  `assigned_date` date NOT NULL,
  PRIMARY KEY (`id`),
  KEY `lead_id` (`lead_id`),
  KEY `employee_id` (`employee_id`),
  KEY `assigned_by` (`assigned_by`),
  CONSTRAINT `lead_assignments_ibfk_1` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`),
  CONSTRAINT `lead_assignments_ibfk_2` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`),
  CONSTRAINT `lead_assignments_ibfk_3` FOREIGN KEY (`assigned_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lead_assignments`
--

LOCK TABLES `lead_assignments` WRITE;
/*!40000 ALTER TABLE `lead_assignments` DISABLE KEYS */;
INSERT INTO `lead_assignments` VALUES (1,1,1,1,'2026-12-04'),(2,5,3,1,'2026-12-05');
/*!40000 ALTER TABLE `lead_assignments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leads`
--

DROP TABLE IF EXISTS `leads`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leads` (
  `id` int NOT NULL AUTO_INCREMENT,
  `customer_id` int NOT NULL,
  `source` varchar(100) DEFAULT NULL,
  `loan_type` varchar(100) DEFAULT NULL,
  `loan_amount` decimal(12,2) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'NEW',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `customer_id` (`customer_id`),
  CONSTRAINT `leads_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leads`
--

LOCK TABLES `leads` WRITE;
/*!40000 ALTER TABLE `leads` DISABLE KEYS */;
INSERT INTO `leads` VALUES (1,1,'Website','Personal Loan',500000.00,'INTERESTED','2026-12-04 03:18:50'),(2,2,'Website','PERSONAL',300000.00,'NEW','2026-12-04 06:26:03'),(3,3,'Facebook','HOME',1500000.00,'NEW','2026-12-04 06:26:03'),(4,4,'Referral','BUSINESS',800000.00,'NEW','2026-12-04 06:26:03'),(5,5,'CSV Upload','PERSONAL',200000.00,'INTERESTED','2026-12-04 19:04:30'),(6,6,'CSV Upload','HOME',1500000.00,'NEW','2026-12-04 19:04:30'),(7,7,'CSV Upload','BUSINESS',500000.00,'NEW','2026-12-04 19:04:30');
/*!40000 ALTER TABLE `leads` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loan_applications`
--

DROP TABLE IF EXISTS `loan_applications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `loan_applications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `lead_id` int NOT NULL,
  `scheme_id` int NOT NULL,
  `employee_id` int NOT NULL,
  `application_number` varchar(50) NOT NULL,
  `requested_amount` decimal(12,2) NOT NULL,
  `tenure_months` int NOT NULL,
  `status` enum('SUBMITTED','UNDER_REVIEW','DOCUMENTS_PENDING','APPROVED','REJECTED','DISBURSED','CLOSED') DEFAULT 'SUBMITTED',
  `bank_reference_number` varchar(100) DEFAULT NULL,
  `remarks` text,
  `submitted_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `approved_at` datetime DEFAULT NULL,
  `disbursed_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `application_number` (`application_number`),
  KEY `lead_id` (`lead_id`),
  KEY `scheme_id` (`scheme_id`),
  KEY `employee_id` (`employee_id`),
  CONSTRAINT `loan_applications_ibfk_1` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`),
  CONSTRAINT `loan_applications_ibfk_2` FOREIGN KEY (`scheme_id`) REFERENCES `loan_schemes` (`id`),
  CONSTRAINT `loan_applications_ibfk_3` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loan_applications`
--

LOCK TABLES `loan_applications` WRITE;
/*!40000 ALTER TABLE `loan_applications` DISABLE KEYS */;
INSERT INTO `loan_applications` VALUES (1,1,1,1,'LAPP-1796381848699-C7EC55',500000.00,36,'CLOSED','SBI-LOAN-2026-001','Loan amount successfully disbursed by the bank.','2026-12-04 05:27:28','2026-12-04 17:57:32','2026-12-04 16:57:27','2026-12-04 16:57:58'),(2,5,1,3,'LAPP-1796411870660-E3D760',50000.00,13,'DISBURSED',NULL,NULL,'2026-12-04 19:17:50','2026-12-04 19:20:20','2026-12-05 00:50:00','2026-12-05 00:50:20');
/*!40000 ALTER TABLE `loan_applications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loan_schemes`
--

DROP TABLE IF EXISTS `loan_schemes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `loan_schemes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bank_id` int NOT NULL,
  `scheme_name` varchar(150) NOT NULL,
  `loan_type` enum('PERSONAL','HOME','BUSINESS','VEHICLE','EDUCATION','GOLD','OTHER') NOT NULL,
  `min_loan_amount` decimal(12,2) NOT NULL,
  `max_loan_amount` decimal(12,2) NOT NULL,
  `interest_rate` decimal(5,2) NOT NULL,
  `min_tenure_months` int DEFAULT NULL,
  `max_tenure_months` int DEFAULT NULL,
  `processing_fee` decimal(10,2) DEFAULT '0.00',
  `description` text,
  `status` enum('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `bank_id` (`bank_id`),
  CONSTRAINT `loan_schemes_ibfk_1` FOREIGN KEY (`bank_id`) REFERENCES `banks` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loan_schemes`
--

LOCK TABLES `loan_schemes` WRITE;
/*!40000 ALTER TABLE `loan_schemes` DISABLE KEYS */;
INSERT INTO `loan_schemes` VALUES (1,1,'SBI Personal Loan Scheme','PERSONAL',50000.00,1000000.00,10.50,12,60,2000.00,'Personal loan for eligible salaried customers.','ACTIVE','2026-12-04 05:19:57');
/*!40000 ALTER TABLE `loan_schemes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('ADMIN','STAFF') NOT NULL,
  `status` enum('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'CRM Admin','admin@loancrm.com','$2b$10$Ivoj6mHFRPsX1nF3nJT4f.NtEe47p/W3z.QC0E7s.DOviVjRE9oWa','ADMIN','ACTIVE','2026-12-04 02:46:11'),(2,'CRM Staff','staff@loancrm.com','$2b$10$bH5jWOuudomAHrEzjyw8/OkY8QCJgLH6YWAqaIx.nkoV2dw8dYnBi','STAFF','ACTIVE','2026-12-04 02:53:43'),(3,'Anjali Nair','anjali@loancrm.com','$2b$10$INvJl1Snj90rzp3ZHlVJDurzqfVP31xZuNZh9gB9UPD1HWIex308O','STAFF','ACTIVE','2026-12-04 06:11:28'),(4,'New Admin','newadmin@loancrm.com','$2b$10$kXcK4fg6GXBP0go1w2jxy.EfSmR0UM347yGInHqA/SbQ03d0KkRVe','ADMIN','ACTIVE','2026-12-04 18:35:34'),(5,'Rahul Menon','rahul.menon@loancrm.com','$2b$10$lnnV4a4iopxNP9z.Xi2Q.OFZDHepn6IB0aFuenU2lfZUo8If9vrdm','STAFF','ACTIVE','2026-12-04 18:39:43'),(6,'Arjun Nair','arjun.nair@loancrm.com','$2b$10$TkeSFwROWyqAzCKzsW3t4.s.swJDHo2Z/ZoR96p.CKphvV5xn0nv.','ADMIN','ACTIVE','2026-12-04 18:40:35');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-05  1:09:02
