# Employee Management System

A web-based Employee Management System developed using Spring Boot, MySQL, HTML, CSS, Bootstrap, and JavaScript. The application provides employee record management, validation, dashboard statistics, and employee reports.

## Project Overview

The Employee Management System helps an organization maintain employee details digitally. Users can add new employees, view employee records, update information, delete records, and generate reports.

## Technologies Used

- **Backend:** Java 17, Spring Boot
- **Frontend:** HTML5, CSS3, Bootstrap 5, JavaScript
- **Database:** MySQL 8
- **ORM:** Spring Data JPA / Hibernate
- **API:** REST API
- **Tools:** Spring Tool Suite (STS), MySQL Workbench, Postman

## Features

- Add new employee records
- View all employees
- Update employee details
- Delete employee records
- Automatic employee ID generation
- Input validation
- Dashboard statistics for total, male, and female employees
- Search employees by name prefix
- Employee experience report
- Salary-based report
- Responsive interface for desktop and mobile
- Persistent storage using MySQL

## Employee Details

| Field | Description |
|---|---|
| Employee Number | Auto-generated unique ID |
| Employee Name | Employee's full name |
| Date of Joining | Employee joining date |
| Gender | Male, Female, or Other |
| Basic Salary | Employee's basic salary |

## Project Architecture

The application follows a layered architecture:

1. **Controller Layer** – Handles HTTP requests and responses.
2. **Service Layer** – Contains business logic.
3. **Repository Layer** – Communicates with the database using Spring Data JPA.
4. **Entity Layer** – Represents employee data in the database.
5. **Frontend Layer** – HTML, CSS, Bootstrap, and JavaScript.

## REST API Endpoints

Base URL:

`http://localhost:8080/api/v1/employees`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/employees` | Add employee |
| GET | `/api/v1/employees` | Get all employees |
| GET | `/api/v1/employees/{empNo}` | Get employee by ID |
| PUT | `/api/v1/employees/{empNo}` | Update employee |
| DELETE | `/api/v1/employees/{empNo}` | Delete employee |
| GET | `/api/v1/employees/reports/prefix?letter=S` | Search by name prefix |
| GET | `/api/v1/employees/reports/experience?years=1` | Experience report |
| GET | `/api/v1/employees/reports/salary?minSalary=25000` | Salary report |

## Database Configuration

Database name:

`employee_db`

Create the database in MySQL:

```sql
CREATE DATABASE employee_db;
```

The application database configuration is stored in:

`src/main/resources/application.properties`

Configure your MySQL username and password according to your local installation.

## How to Run the Project

1. Install Java 17 or later compatible with the project configuration.
2. Install MySQL and start the MySQL server.
3. Create the database `employee_db`.
4. Open the project in Spring Tool Suite.
5. Configure the database credentials in `application.properties`.
6. Run the project as a Spring Boot application.
7. Open the browser and visit:

   `http://localhost:8080`

## Validation

- Employee name must not be empty.
- Employee name accepts letters and spaces only in the UI.
- Date of joining cannot be a future date.
- Gender must be selected.
- Salary must be greater than zero.
- Experience report accepts non-negative whole numbers.
- Prefix report accepts letters only.
- Salary report accepts non-negative numeric values.

## Frontend

The frontend is located in:

`src/main/resources/static/`

Files:

- `index.html` – Main web page
- `style.css` – UI styling and responsive design
- `script.js` – Frontend logic and API integration

## Future Enhancements

- Admin login and authentication
- Role-based access control
- Pagination and sorting
- Export reports to Excel or PDF
- Employee profile photos
- Advanced search and filtering

## Author

Developed as an academic project to demonstrate Java, Spring Boot, REST API development, MySQL database integration, and frontend web development.