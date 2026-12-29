# Student Management System

A full-stack Student Management System built using Java, Spring Boot, MySQL, HTML, CSS and JavaScript.

## Project Overview

This application helps manage student records through a responsive dashboard and REST API.

## Features

- Add new student records
- View all student records
- Update existing student information
- Delete student records
- Dashboard with student statistics
- Responsive user interface
- MySQL database integration
- REST API-based backend

## Technologies Used

| Technology | Purpose |
|---|---|
| Java | Backend programming |
| Spring Boot | Backend framework |
| Spring Data JPA | Database operations |
| MySQL | Database |
| HTML | Page structure |
| CSS | UI design |
| JavaScript | Frontend functionality |
| Maven | Build management |

## Project Structure

- `src/main/java` - Java backend source code
- `src/main/resources/static` - Frontend files
- `src/main/resources/application.properties` - Application configuration
- `pom.xml` - Maven dependencies

## Run Locally

1. Install Java and MySQL.
2. Create a database named `student_management`.
3. Configure your database environment variables:
   - `DB_URL`
   - `DB_USERNAME`
   - `DB_PASSWORD`
4. Run the application from the project directory:

```cmd
.\mvnw.cmd spring-boot:run
