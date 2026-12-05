
// ==========================================
// EMPLOYEE MANAGEMENT SYSTEM
// ==========================================

// Backend API URL
const API_URL = "/api/v1/employees";

// Store all employees for dashboard filtering
let allEmployees = [];


// ==========================================
// PAGE INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    loadEmployees();

    // Prevent selecting a future date
    const today = new Date();

    const localDate = today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    document.getElementById("doj").setAttribute("max", localDate);

});


// ==========================================
// EMPLOYEE NAME VALIDATION
// Allow only small and capital English letters
// and spaces. Block invalid characters immediately.
// ==========================================

const nameInput = document.getElementById("empName");

// Block numbers and special characters while typing
nameInput.addEventListener("keydown", function (event) {

    // Allow Backspace, Delete, Tab, Enter, arrows, etc.
    if (event.key.length !== 1) {
        return;
    }

    // Allow keyboard shortcuts such as Ctrl+A and Ctrl+V
    if (event.ctrlKey || event.metaKey) {
        return;
    }

    // Allow only A-Z, a-z and spaces
    if (!/^[a-zA-Z ]$/.test(event.key)) {
        event.preventDefault();
    }

});

// Prevent pasting invalid characters
nameInput.addEventListener("paste", function (event) {

    const pastedText = event.clipboardData.getData("text");

    if (!/^[a-zA-Z ]*$/.test(pastedText)) {

        event.preventDefault();

        alert("Employee name can contain only letters and spaces.");

    }

});

// Extra validation for mobile keyboards and other input methods
nameInput.addEventListener("input", function () {

    this.value = this.value.replace(/[^a-zA-Z ]/g, "");

});


// ==========================================
// FETCH ALL EMPLOYEES
// ==========================================

async function loadEmployees() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load employees");
        }

        const employees = await response.json();

        // Store complete employee list
        allEmployees = employees;

        // Display all employees
        displayEmployees(allEmployees);

    } catch (error) {

        console.error("Error:", error);

        alert("Unable to load employee records. Please check the server.");

    }

}


// ==========================================
// DISPLAY EMPLOYEES IN TABLE
// ==========================================

function displayEmployees(employees) {

    const tableBody = document.getElementById("employeeTableBody");

    tableBody.innerHTML = "";

    if (employees.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">
                    No employee records found.
                </td>
            </tr>
        `;

    }

    employees.forEach(function (employee) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${employee.empNo}</td>
            <td>${employee.empName}</td>
            <td>${employee.doj}</td>
            <td>${employee.gender}</td>
            <td>₹${Number(employee.bsalary).toLocaleString("en-IN")}</td>
            <td>
                <button type="button"
                        class="btn btn-sm btn-warning"
                        onclick="editEmployee(${employee.empNo})">
                    Edit
                </button>

                <button type="button"
                        class="btn btn-sm btn-danger"
                        onclick="deleteEmployee(${employee.empNo})">
                    Delete
                </button>
            </td>
        `;

        tableBody.appendChild(row);

    });


    // Update dashboard statistics using complete employee list

    let totalMale = 0;
    let totalFemale = 0;

    allEmployees.forEach(function (employee) {

        if (employee.gender === "Male") {
            totalMale++;
        }

        if (employee.gender === "Female") {
            totalFemale++;
        }

    });

    document.getElementById("totalEmployees").textContent = allEmployees.length;

    document.getElementById("maleEmployees").textContent = totalMale;

    document.getElementById("femaleEmployees").textContent = totalFemale;

}


// ==========================================
// DASHBOARD CARD FILTERING
// ==========================================

function filterEmployees(filter) {

    let filteredEmployees;

    if (filter === "all") {

        filteredEmployees = allEmployees;

    } else {

        filteredEmployees = allEmployees.filter(function (employee) {
            return employee.gender === filter;
        });

    }

    // Display selected category
    displayEmployees(filteredEmployees);

    // Highlight selected dashboard card
    document.querySelectorAll(".dashboard-card").forEach(function (card) {
        card.classList.remove("active-filter");
    });

    const selectedCard = document.querySelector(
        `[data-filter="${filter}"]`
    );

    if (selectedCard) {
        selectedCard.classList.add("active-filter");
    }

    // Scroll to employee table
    document.getElementById("employeeTableBody").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// Total Employees card
document.getElementById("totalEmployeesCard").addEventListener("click", function () {

    filterEmployees("all");

});


// Male Employees card
document.getElementById("maleEmployeesCard").addEventListener("click", function () {

    filterEmployees("Male");

});


// Female Employees card
document.getElementById("femaleEmployeesCard").addEventListener("click", function () {

    filterEmployees("Female");

});


// Support keyboard interaction
document.querySelectorAll(".dashboard-card").forEach(function (card) {

    card.addEventListener("keydown", function (event) {

        if (event.key === "Enter" || event.key === " ") {

            event.preventDefault();

            filterEmployees(card.dataset.filter);

        }

    });

});


// ==========================================
// OPEN ADD EMPLOYEE FORM
// ==========================================

document.getElementById("addEmployeeBtn").addEventListener("click", function () {

    document.getElementById("employeeForm").reset();

    document.getElementById("empNo").value = "";

    // Clear gender radio selection
    document.querySelectorAll('input[name="gender"]').forEach(function (radio) {
        radio.checked = false;
    });

    document.getElementById("employeeModalTitle").textContent = "Add Employee";

    document.getElementById("employeeSubmitBtn").textContent = "Save Employee";

    const modal = new bootstrap.Modal(
        document.getElementById("employeeModal")
    );

    modal.show();

});


// ==========================================
// SAVE OR UPDATE EMPLOYEE
// ==========================================

document.getElementById("employeeForm").addEventListener("submit", async function (event) {

    event.preventDefault();

    const empNo = document.getElementById("empNo").value;

    const empName = document.getElementById("empName").value.trim();


    // Check if name is empty
    if (empName === "") {

        alert("Employee name cannot be empty.");

        return;

    }


    // Validate name: only English letters and spaces
    if (!/^[a-zA-Z ]+$/.test(empName)) {

        alert("Employee name must contain only small letters, capital letters and spaces.");

        return;

    }


    // Get selected gender radio button
    const selectedGender = document.querySelector(
        'input[name="gender"]:checked'
    );

    if (!selectedGender) {

        alert("Please select employee gender.");

        return;

    }


    // Create employee object
    const employee = {

        empName: empName,

        doj: document.getElementById("doj").value,

        gender: selectedGender.value,

        bsalary: Number(document.getElementById("bsalary").value)

    };


    const method = empNo ? "PUT" : "POST";

    const url = empNo ? `${API_URL}/${empNo}` : API_URL;


    try {

        const response = await fetch(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(employee)

        });


        if (!response.ok) {

            let errorMessage = "Unable to save employee";

            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorMessage;
            } catch (error) {
                // Keep default error message
            }

            throw new Error(errorMessage);

        }


        alert(empNo
            ? "Employee updated successfully!"
            : "Employee added successfully!"
        );


        // Close modal
        const modalElement = document.getElementById("employeeModal");

        const modal = bootstrap.Modal.getInstance(modalElement);

        if (modal) {
            modal.hide();
        }


        // Reload employee records
        await loadEmployees();

    } catch (error) {

        alert(error.message);

    }

});


// ==========================================
// EDIT EMPLOYEE
// ==========================================

async function editEmployee(empNo) {

    try {

        const response = await fetch(`${API_URL}/${empNo}`);

        if (!response.ok) {

            throw new Error("Unable to fetch employee details");

        }

        const employee = await response.json();


        // Fill form with existing employee details
        document.getElementById("empNo").value = employee.empNo;

        document.getElementById("empName").value = employee.empName;

        document.getElementById("doj").value = employee.doj;


        // Select existing gender radio button
        document.querySelectorAll('input[name="gender"]').forEach(function (radio) {

            radio.checked = radio.value === employee.gender;

        });


        document.getElementById("bsalary").value = employee.bsalary;


        // Change modal title and button
        document.getElementById("employeeModalTitle").textContent = "Edit Employee";

        document.getElementById("employeeSubmitBtn").textContent = "Update Employee";


        // Open modal
        const modal = new bootstrap.Modal(
            document.getElementById("employeeModal")
        );

        modal.show();

    } catch (error) {

        alert(error.message);

    }

}


// ==========================================
// DELETE EMPLOYEE
// ==========================================

async function deleteEmployee(empNo) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this employee?"
    );

    if (!confirmDelete) {
        return;
    }

    try {

        const response = await fetch(`${API_URL}/${empNo}`, {
            method: "DELETE"
        });

        if (!response.ok) {

            throw new Error("Unable to delete employee");

        }

        alert("Employee deleted successfully!");

        // Reload employee records
        await loadEmployees();

    } catch (error) {

        alert(error.message);

    }

}


// ==========================================
// NAME PREFIX INPUT VALIDATION
// ==========================================

document.getElementById("prefixInput").addEventListener("input", function () {

    // Allow only English letters
    this.value = this.value.replace(/[^a-zA-Z]/g, "");

});


// ==========================================
// NAME PREFIX REPORT
// ==========================================

document.getElementById("prefixReportBtn").addEventListener("click", async function () {

    const letter = document.getElementById("prefixInput").value.trim();

    // Check empty input
    if (letter === "") {

        alert("Please enter a starting letter.");

        return;

    }

    // Allow only letters
    if (!/^[a-zA-Z]+$/.test(letter)) {

        alert("Please enter only letters.");

        return;

    }

    try {

        const response = await fetch(
            `${API_URL}/reports/prefix?letter=${encodeURIComponent(letter)}`
        );

        if (!response.ok) {

            throw new Error("Unable to fetch prefix report");

        }

        const employees = await response.json();

        displayEmployees(employees);

        if (employees.length === 0) {

            alert("No employees found with this starting letter.");

        }

    } catch (error) {

        alert(error.message);

    }

});


// ==========================================
// EXPERIENCE REPORT
// ==========================================

document.getElementById("experienceReportBtn").addEventListener("click", async function () {

    const years = document.getElementById("experienceInput").value.trim();

    // Check empty input
    if (years === "") {

        alert("Please enter years of experience.");

        return;

    }

    // Check valid whole number
    if (!Number.isInteger(Number(years)) || Number(years) < 0) {

        alert("Experience must be a whole number greater than or equal to 0.");

        return;

    }

    try {

        const response = await fetch(
            `${API_URL}/reports/experience?years=${encodeURIComponent(years)}`
        );

        if (!response.ok) {

            throw new Error("Unable to fetch experience report");

        }

        const employees = await response.json();

        displayEmployees(employees);

        if (employees.length === 0) {

            alert("No employees found for this experience.");

        }

    } catch (error) {

        alert(error.message);

    }

});


// ==========================================
// SALARY REPORT
// ==========================================

document.getElementById("salaryReportBtn").addEventListener("click", async function () {

    const minSalary = document.getElementById("salaryInput").value.trim();

    // Check empty input
    if (minSalary === "") {

        alert("Please enter a minimum salary.");

        return;

    }

    // Check valid salary
    if (!Number.isFinite(Number(minSalary)) || Number(minSalary) < 0) {

        alert("Salary must be a valid number greater than or equal to 0.");

        return;

    }

    try {

        const response = await fetch(
            `${API_URL}/reports/salary?minSalary=${encodeURIComponent(minSalary)}`
        );

        if (!response.ok) {

            throw new Error("Unable to fetch salary report");

        }

        const employees = await response.json();

        displayEmployees(employees);

        if (employees.length === 0) {

            alert("No employees found with this salary.");

        }

    } catch (error) {

        alert(error.message);

    }

});


// ==========================================
// SHOW ALL EMPLOYEES
// ==========================================

document.getElementById("showAllBtn").addEventListener("click", function () {

    loadEmployees();

});
