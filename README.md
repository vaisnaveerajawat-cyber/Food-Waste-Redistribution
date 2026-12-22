# FoodShare – Food Waste Redistribution Platform

FoodShare is a role-based food waste redistribution platform designed to reduce food wastage by connecting food donors, NGOs, and delivery agents.

The platform allows restaurants, hostels, and other food providers to share surplus food with NGOs that can distribute it to people in need.

## Features

- **Role-Based Authentication:** Separate access for Donors, NGOs, and Delivery Agents.
- **Food Donation Management:** Donors can add and manage surplus food donations.
- **Food Request Management:** NGOs can browse available food and request the required quantity.
- **Flexible Food Collection:** NGOs can choose self-pickup or request a delivery agent.
- **Delivery Management:** Delivery agents can accept and manage assigned deliveries.
- **OTP-Based Verification:** OTP verification helps confirm food handover and delivery.
- **Food Expiry Management:** Food availability and priority are managed based on expiry information.
- **Food Reporting:** NGOs can report food-related issues.
- **Notification System:** Users receive notifications about important activities.

## User Roles

### 1. Donor
- Register and log in.
- Add surplus food donations.
- Manage incoming food requests.
- Accept or reject requests.
- Verify food handover using OTP.

### 2. NGO
- Browse available food donations.
- Request the required food quantity.
- Choose self-pickup or delivery assistance.
- Track food requests.
- Verify food receipt using OTP.
- Report food-related issues.

### 3. Delivery Agent
- View available delivery assignments.
- Accept delivery assignments.
- Verify food collection using OTP.
- Complete delivery through OTP verification.

## Technology Stack

### Backend
- Java
- Spring Boot
- Spring Security
- Spring Data JPA
- JWT Authentication
- Maven

### Database
- MySQL

### Frontend
- HTML
- CSS
- JavaScript

### Development Tools
- IntelliJ IDEA
- Visual Studio Code
- MySQL Workbench
- Git and GitHub

## Application Architecture

The application follows a layered backend architecture:

- Controller Layer – Handles HTTP requests and API endpoints.
- Service Layer – Contains application business logic.
- Repository Layer – Handles database operations.
- Entity Layer – Represents database entities.

JWT-based authentication is used to secure API access.

## Installation and Setup

### Prerequisites
- Java 25
- MySQL 8
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/vaisnaveerajawat-cyber/Food-Waste-Redistribution.git
```

### 2. Open the Backend Project

```bash
cd Food-Waste-Redistribution
```

### 3. Configure Database

Create a MySQL database:

```sql
CREATE DATABASE foodshare_db;
```

Configure the following environment variables:

```text
DB_URL=jdbc:mysql://localhost:3306/foodshare_db
DB_USERNAME=root
DB_PASSWORD=your_mysql_password
JWT_SECRET=your_secure_secret_key
```

Keep your actual database password and JWT secret private.

### 4. Run the Backend

For Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs on:

```text
http://localhost:8080
```

## Project Objective

The main objective of FoodShare is to create a digital platform that helps reduce food waste by making surplus food accessible to organizations that can redistribute it to people in need.

## Future Enhancements

- Real-time notifications.
- Email and SMS notifications.
- Location-based food matching.
- Improved delivery tracking.
- Analytics dashboard for food redistribution.
## Application Screenshots

### Donor Dashboard
![Donor Dashboard](frontend/screenshots/donor-dashboard.png)

### NGO Dashboard
![NGO Dashboard](frontend/screenshots/ngo-dashboard.png)

### Delivery Agent Dashboard
![Delivery Agent Dashboard](frontend/screenshots/delivery-dashboard.png)