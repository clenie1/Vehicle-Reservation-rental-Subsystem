-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jun 05, 2026 at 05:21 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `vrs`
--

-- --------------------------------------------------------

--
-- Table structure for table `customer`
--

CREATE TABLE `customer` (
  `national_id` varchar(50) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `address` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `customer`
--

INSERT INTO `customer` (`national_id`, `full_name`, `phone`, `email`, `address`) VALUES
('11197222349950378', 'clenie', '+250793741845', 'sodl52026@gmail.com', 'kigali');

-- --------------------------------------------------------

--
-- Table structure for table `reservation_rental`
--

CREATE TABLE `reservation_rental` (
  `reservation_rental_id` bigint(20) UNSIGNED NOT NULL,
  `customer_id` varchar(50) NOT NULL,
  `vehicle_plate` varchar(20) NOT NULL,
  `user_name` varchar(50) NOT NULL,
  `reservation_date` date DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `reservation_status` varchar(30) DEFAULT NULL,
  `rental_date` date DEFAULT NULL,
  `return_date` date DEFAULT NULL,
  `rental_fee` decimal(10,2) DEFAULT NULL,
  `rental_status` varchar(30) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `reservation_rental`
--

INSERT INTO `reservation_rental` (`reservation_rental_id`, `customer_id`, `vehicle_plate`, `user_name`, `reservation_date`, `start_date`, `end_date`, `reservation_status`, `rental_date`, `return_date`, `rental_fee`, `rental_status`) VALUES
(5, '11197222349950378', 'a12', 'admin', '2026-06-04', '2026-06-04', '2026-06-04', 'Confirmed', NULL, NULL, 100000.00, 'Completed');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_name` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_name`, `password`, `role`) VALUES
('admin', '$2a$10$rQqgjLkKJ9xZqZqZqZqZuO', 'admin'),
('clenie', '$2b$10$DGI043C.HQhF/AgvykSgnO1YjdIhp5ICmry/qVcwzygfyqSTPcAe.', 'staff'),
('teacher', '$2b$10$mZJslzJCLfBSuLOqbVcjSOcJEYOvKxSArnv97nzIHgRzllUt2X5ru', 'staff');

-- --------------------------------------------------------

--
-- Table structure for table `vehicles`
--

CREATE TABLE `vehicles` (
  `plate_number` varchar(20) NOT NULL,
  `brand` varchar(50) NOT NULL,
  `model` varchar(50) NOT NULL,
  `year` int(11) DEFAULT NULL,
  `vehicle_type` varchar(50) DEFAULT NULL,
  `purchase_price_status` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `vehicles`
--

INSERT INTO `vehicles` (`plate_number`, `brand`, `model`, `year`, `vehicle_type`, `purchase_price_status`) VALUES
('a12', 'toyota', 'carmy', 1999, 'Sedan', 'Paid');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `customer`
--
ALTER TABLE `customer`
  ADD PRIMARY KEY (`national_id`);

--
-- Indexes for table `reservation_rental`
--
ALTER TABLE `reservation_rental`
  ADD PRIMARY KEY (`reservation_rental_id`),
  ADD KEY `idx_customer_id` (`customer_id`),
  ADD KEY `idx_vehicle_plate` (`vehicle_plate`),
  ADD KEY `idx_user_username` (`user_name`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_name`);

--
-- Indexes for table `vehicles`
--
ALTER TABLE `vehicles`
  ADD PRIMARY KEY (`plate_number`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `reservation_rental`
--
ALTER TABLE `reservation_rental`
  MODIFY `reservation_rental_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `reservation_rental`
--
ALTER TABLE `reservation_rental`
  ADD CONSTRAINT `reservation_rental_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customer` (`national_id`),
  ADD CONSTRAINT `reservation_rental_ibfk_2` FOREIGN KEY (`vehicle_plate`) REFERENCES `vehicles` (`plate_number`),
  ADD CONSTRAINT `reservation_rental_ibfk_3` FOREIGN KEY (`user_name`) REFERENCES `users` (`user_name`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
