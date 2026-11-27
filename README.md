# 🚀 UserPulse - Enterprise User Management System

A full-stack, enterprise-grade User Management System built with **Java**, **Spring Boot 3**, **Spring Data JPA**, **Hibernate**, **MySQL 8.0**, and a **Vanilla JavaScript** frontend dashboard.

Designed following clean software architecture principles for technical interview evaluation.

---

## 📋 Table of Contents
1. [Project Overview](#-project-overview)
2. [Technology Stack](#-technology-stack)
3. [Key Features](#-key-features)
4. [Architecture & Project Structure](#-architecture--project-structure)
5. [Prerequisites](#-prerequisites)
6. [Database Setup](#-database-setup)
7. [Configuration](#-configuration)
8. [Build & Execution Guide](#-build--execution-guide)
9. [REST API Documentation](#-rest-api-documentation)
10. [Validation Rules](#-validation-rules)
11. [Testing & Verification](#-testing--verification)
12. [Interview Presentation Highlights](#-interview-presentation-highlights)

---

## 🌟 Project Overview

UserPulse delivers end-to-end user lifecycle management (Create, Read, Update, Delete) with:
- **Clean Architecture**: Controller-Service-Repository separation of concerns.
- **Data Transfer Objects (DTOs)**: Decoupled API contracts with Bean Validation annotations.
- **Robust Exception Handling**: Centralized `@RestControllerAdvice` mapping domain exceptions to RFC 7807 compliant JSON error structures.
- **Relational Integrity**: MySQL database schema auto-generated and updated via Hibernate ORM.
- **Modern UI/UX**: Lightweight vanilla JavaScript dashboard utilizing asynchronous `fetch()` API calls, real-time input validation, responsive grid layouts, and custom confirmation modals.

---

## 🛠️ Technology Stack

### Backend
- **Java 21 / 24**
- **Spring Boot 3.3.5**
  - `spring-boot-starter-web` (RESTful APIs, Jackson JSON serialization, embedded Tomcat)
  - `spring-boot-starter-data-jpa` (Hibernate ORM, Spring Data repositories)
  - `spring-boot-starter-validation` (Jakarta Bean Validation API)
  - `mysql-connector-j` (MySQL JDBC Driver)
- **Apache Maven 3.9+** (Dependency management & packaging)

### Database
- **MySQL 8.0+**
  - Database name: `user_management_db`
  - Table: `users` (managed via Hibernate `spring.jpa.hibernate.ddl-auto=update`)

### Frontend
- **HTML5** (Semantic layout, responsive viewports)
- **CSS3** (Modern CSS variables, Flexbox & CSS Grid, responsive design, sleek cards, toast animations)
- **Vanilla JavaScript (ES6+)** (Async/Await `fetch()` API, client-side validation, instant search filtering, zero external runtime JS libraries)

---

## ✨ Key Features

- **Create User**: Register user with name, unique email address, and 10-digit phone number.
- **Read Users**: Real-time directory table displaying user ID badges, initials avatar, name, email, phone number, and action buttons.
- **Update User**: Select any user to populate form fields into "Edit Mode", modify details with email collision prevention, and commit changes.
- **Delete User**: Secure deletion with modal confirmation dialog to prevent accidental data loss.
- **Live Search & Filter**: Real-time client-side search across names, emails, phone numbers, and IDs.
- **Top Metric Cards**: Summary metrics showing total user counts and database engine status.
- **Dual-Layer Validation**:
  - *Client-side*: Real-time form checks before dispatching HTTP requests.
  - *Server-side*: Jakarta Bean Validation annotations (`@NotBlank`, `@Email`, `@Pattern`) and Spring Data unique index constraints.
- **Toast Notifications**: Interactive feedback toasts for successful creations, updates, deletions, and error warnings.

---

## 🏛️ Architecture & Project Structure

```
user-management-system/
│
├── src/main/java/com/example/usermanagement/
│   │
│   ├── controller/
│   │   └── UserController.java          # REST API endpoints & HTTP request handling
│   │
│   ├── service/
│   │   ├── UserService.java             # Service interface defining business operations
│   │   └── impl/
│   │       └── UserServiceImpl.java     # Business logic & transactional boundaries
│   │
│   ├── repository/
│   │   └── UserRepository.java          # Spring Data JPA interface for MySQL queries
│   │
│   ├── entity/
│   │   └── User.java                    # JPA Entity mapping to MySQL table 'users'
│   │
│   ├── dto/
│   │   └── UserDTO.java                 # API contract with Jakarta Validation constraints
│   │
│   ├── exception/
│   │   ├── ResourceNotFoundException.java      # Thrown when user ID is not found (404)
│   │   ├── EmailAlreadyExistsException.java    # Thrown when duplicate email is registered (409)
│   │   ├── ErrorResponse.java                  # Structured JSON response payload
│   │   └── GlobalExceptionHandler.java         # Centralized @RestControllerAdvice
│   │
│   └── UserManagementApplication.java   # Spring Boot entry point
│
├── src/main/resources/
│   ├── static/                          # Frontend Dashboard
│   │   ├── index.html                   # Dashboard UI structure
│   │   ├── style.css                    # Modern CSS design system
│   │   └── script.js                    # Fetch API integration & DOM logic
│   └── application.properties           # Server, MySQL datasource & Hibernate configs
│
├── pom.xml                              # Maven build specifications & dependencies
└── README.md                            # Comprehensive documentation
```

---

## ⚙️ Prerequisites

Ensure the following tools are installed on your machine:
- **JDK 17, 21, or 24** (`java -version`)
- **Apache Maven 3.9+** (`mvn -v`)
- **MySQL Server 8.0+** (`mysql -u root -p`)

---

## 🗄️ Database Setup

1. Open your MySQL command-line client or MySQL Workbench:
   ```bash
   mysql -u root -p
   ```

2. Create the project database:
   ```sql
   CREATE DATABASE IF NOT EXISTS user_management_db;
   ```

3. (Optional) Verify that the database was created:
   ```sql
   SHOW DATABASES;
   ```

> **Note**: You do **not** need to create the `users` table manually. Hibernate ORM will automatically create or update the table schema when the application boots up.

### Database Table Schema
```sql
CREATE TABLE users (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(15) NOT NULL,
    PRIMARY KEY (id)
);
```

---

## 🔧 Configuration

Review or adjust database credentials in `src/main/resources/application.properties`:

```properties
# Server Configuration
server.port=8080

# MySQL Database Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/user_management_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=vaish
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# Spring Data JPA & Hibernate Configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect

# Spring MVC static resources
spring.web.resources.static-locations=classpath:/static/
```

*Change `spring.datasource.password` to match your local MySQL root password if different.*

---

## 🚀 Build & Execution Guide

### Option 1: Run via Maven Command Line
Navigate to the root directory of the project:
```bash
cd user-management-system
mvn spring-boot:run
```

### Option 2: Package as Executable JAR and Run
```bash
# 1. Compile and package
mvn clean package -DskipTests

# 2. Run the generated JAR
java -jar target/user-management-system-1.0.0.jar
```

### Option 3: Run from IDE (IntelliJ IDEA / Eclipse / VS Code)
1. Open the project folder `user-management-system` as an existing Maven project.
2. Allow Maven to import all dependencies.
3. Locate `src/main/java/com/example/usermanagement/UserManagementApplication.java`.
4. Right-click and choose **Run 'UserManagementApplication.main()'**.

### Accessing the Application
Once the application starts:
- **Frontend Dashboard**: Open your browser at [http://localhost:8080](http://localhost:8080)
- **REST API Base URL**: `http://localhost:8080/api/users`

---

## 📡 REST API Documentation

### Summary Table

| Method | Endpoint | Description | Success Code | Error Codes |
|---|---|---|---|---|
| `POST` | `/api/users` | Create a new user | `201 Created` | `400 Bad Request`, `409 Conflict` |
| `GET` | `/api/users` | Retrieve all users | `200 OK` | `500 Internal Error` |
| `GET` | `/api/users/{id}` | Retrieve user by ID | `200 OK` | `404 Not Found` |
| `PUT` | `/api/users/{id}` | Update existing user | `200 OK` | `400 Bad Request`, `404 Not Found`, `409 Conflict` |
| `DELETE` | `/api/users/{id}` | Delete user by ID | `200 OK` | `404 Not Found` |

---

### Detailed Endpoints

#### 1. Create User
- **Method**: `POST`
- **Endpoint**: `/api/users`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "name": "Aditi Sharma",
    "email": "aditi.sharma@example.com",
    "phone": "9876543210"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "id": 1,
    "name": "Aditi Sharma",
    "email": "aditi.sharma@example.com",
    "phone": "9876543210"
  }
  ```

#### 2. Get All Users
- **Method**: `GET`
- **Endpoint**: `/api/users`
- **Response (200 OK)**:
  ```json
  [
    {
      "id": 1,
      "name": "Aditi Sharma",
      "email": "aditi.sharma@example.com",
      "phone": "9876543210"
    }
  ]
  ```

#### 3. Get User By ID
- **Method**: `GET`
- **Endpoint**: `/api/users/1`
- **Response (200 OK)**:
  ```json
  {
    "id": 1,
    "name": "Aditi Sharma",
    "email": "aditi.sharma@example.com",
    "phone": "9876543210"
  }
  ```
- **Response (404 Not Found)**:
  ```json
  {
    "timestamp": "2026-11-27T23:09:16.968",
    "status": 404,
    "error": "Not Found",
    "message": "User not found with id : '99'",
    "path": "/api/users/99"
  }
  ```

#### 4. Update User
- **Method**: `PUT`
- **Endpoint**: `/api/users/1`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "name": "Aditi Sharma Kapoor",
    "email": "aditi.sharma@example.com",
    "phone": "9876543210"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "id": 1,
    "name": "Aditi Sharma Kapoor",
    "email": "aditi.sharma@example.com",
    "phone": "9876543210"
  }
  ```

#### 5. Delete User
- **Method**: `DELETE`
- **Endpoint**: `/api/users/1`
- **Response (200 OK)**:
  ```json
  {
    "message": "User with ID 1 has been successfully deleted"
  }
  ```

#### 6. Duplicate Email Conflict Response
- **Response (409 Conflict)**:
  ```json
  {
    "timestamp": "2026-11-27T23:09:16.968",
    "status": 409,
    "error": "Conflict",
    "message": "Email 'aditi.sharma@example.com' is already registered",
    "path": "/api/users"
  }
  ```

#### 7. Validation Error Response
- **Response (400 Bad Request)**:
  ```json
  {
    "timestamp": "2026-11-27T23:09:17.005",
    "status": 400,
    "error": "Bad Request",
    "message": "Validation failed for one or more fields",
    "path": "/api/users",
    "validationErrors": {
      "phone": "Phone number must contain exactly 10 digits",
      "email": "Email must have a valid email format (e.g. user@example.com)"
    }
  }
  ```

---

## 🛡️ Validation Rules

| Field | Rule | Error Message |
|---|---|---|
| **Name** | Non-empty, 2-100 characters | `"Name cannot be empty"` / `"Name must be between 2 and 100 characters"` |
| **Email** | Non-empty, valid email syntax | `"Email cannot be empty"` / `"Email must have a valid email format"` |
| **Email** | Unique in system | `"Email '<email>' is already registered"` |
| **Phone** | Exactly 10 digits (`^[0-9]{10}$`) | `"Phone number must contain exactly 10 digits"` |

---

## 🧪 Testing & Verification

The project includes verified automated test coverage:
1. **Compilation**: Clean Maven build with all dependencies resolved.
2. **Schema Creation**: Auto-DDL validation against MySQL 8.0.
3. **CRUD API Suite**:
   - `POST` user creation verified.
   - `GET` all users and by-ID verified.
   - `PUT` user modification verified.
   - `DELETE` user removal verified.
   - Duplicate email 409 conflict verified.
   - Invalid phone number 400 bad request verified.
4. **End-to-End Frontend Flow**: Tested live on browser webview with instant DOM updates and toast alerts.

---

## 🎤 Interview Presentation Highlights

When demonstrating this project in your technical interview:

1. **Layered Architecture**: Explain how `UserController` only handles HTTP serialization and status codes, delegating all domain logic to `UserServiceImpl`, which interacts with the database through `UserRepository`.
2. **DTO Pattern**: Explain that entities should not be directly exposed over REST APIs to avoid leaking internal database structures or allowing mass assignment attacks.
3. **Transaction Management**: Point out `@Transactional` on the service layer, ensuring atomic rollbacks if an operation fails.
4. **Exception Handling**: Emphasize how `GlobalExceptionHandler` converts business exceptions (`ResourceNotFoundException`, `EmailAlreadyExistsException`) and validation errors into consistent, client-friendly JSON error objects without exposing internal stack traces.
5. **Modern Vanilla JavaScript**: Emphasize that the frontend is built cleanly without heavyweight framework overhead, using the standard Fetch API, async/await, and event-driven DOM manipulation.
