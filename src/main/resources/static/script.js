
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

    // Load employees when page opens
    loadEmployees();

    // Set today's date as maximum joining date
    const dojInput = document.getElementById("doj");

    if (dojInput) {
        const today = new Date();

        const localDate =
            today.getFullYear() + "-" +
            String(today.getMonth() + 1).padStart(2, "0") + "-" +
            String(today.getDate()).padStart(2, "0");

        dojInput.setAttribute("max", localDate);
    }

    // Initialize all event listeners
    initializeNameValidation();
    initializeDashboardFilters();
    initializeEmployeeForm();
    initializeReports();

});

// ==========================================
// EMPLOYEE NAME VALIDATION
// Only English letters and spaces
// ==========================================

function initializeNameValidation() {

    const nameInput = document.getElementById("empName");

    if (!nameInput) return;

    // Block numbers and special characters while typing
    nameInput.addEventListener("keydown", function (event) {

        // Allow Backspace, Delete, Tab, Enter, arrows, etc.
        if (event.key.length !== 1) {
            return;
        }

        // Allow keyboard shortcuts
        if (event.ctrlKey || event.metaKey) {
            return;
        }

        // Allow only English letters and spaces
        if (!/^[a-zA-Z ]$/.test(event.key)) {
            event.preventDefault();
        }

    });

    // Prevent pasting invalid characters
    nameInput.addEventListener("paste", function (event) {

        const pastedText = event.clipboardData.getData("text");

        if (!/^[a-zA-Z ]*$/.test(pastedText)) {

            event.preventDefault();

            alert("Employee name can contain only English letters and spaces.");

        }

    });

    // Extra validation for mobile keyboards and other input methods
    nameInput.addEventListener("input", function () {

        this.value = this.value.replace(/[^a-zA-Z ]/g, "");

    });

}

// ==========================================
// FETCH ALL EMPLOYEES
// ==========================================

async function loadEmployees() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load employees. Server returned " + response.status);
        }

        const employees = await response.json();

        allEmployees = employees;

        displayEmployees(allEmployees);

    } catch (error) {

        console.error("Error loading employees:", error);

        alert("Unable to load employee records. Please check the deployed server.");

    }

}

// ==========================================
// DISPLAY EMPLOYEES IN TABLE
// ==========================================

function displayEmployees(employees) {

    const tableBody = document.getElementById("employeeTableBody");

    if (!tableBody) {
        console.error("Employee table body was not found.");
        return;
    }

    tableBody.innerHTML = "";

    if (!employees || employees.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">
                    No employee records found.
                </td>
            </tr>
        `;

    } else {

        employees.forEach(function (employee) {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${employee.empNo}</td>
                <td>${escapeHTML(employee.empName)}</td>
                <td>${escapeHTML(employee.doj)}</td>
                <td>${escapeHTML(employee.gender)}</td>
                <td>₹${Number(employee.bsalary).toLocaleString("en-IN")}</td>
                <td>
                    <button type="button"
                            class="btn btn-sm btn-warning"
                            onclick="editEmployee(${Number(employee.empNo)})">
                        Edit
                    </button>

                    <button type="button"
                            class="btn btn-sm btn-danger"
                            onclick="deleteEmployee(${Number(employee.empNo)})">
                        Delete
                    </button>
                </td>
            `;

            tableBody.appendChild(row);

        });

    }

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

    const totalElement = document.getElementById("totalEmployees");
    const maleElement = document.getElementById("maleEmployees");
    const femaleElement = document.getElementById("femaleEmployees");

    if (totalElement) totalElement.textContent = allEmployees.length;
    if (maleElement) maleElement.textContent = totalMale;
    if (femaleElement) femaleElement.textContent = totalFemale;

}

// Safely display text inside the employee table
function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function (character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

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
    const tableBody = document.getElementById("employeeTableBody");

    if (tableBody) {
        tableBody.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }

}

// ==========================================
// DASHBOARD EVENT LISTENERS
// ==========================================

function initializeDashboardFilters() {

    const totalCard = document.getElementById("totalEmployeesCard");
    const maleCard = document.getElementById("maleEmployeesCard");
    const femaleCard = document.getElementById("femaleEmployeesCard");

    if (totalCard) {
        totalCard.addEventListener("click", function () {
            filterEmployees("all");
        });
    }

    if (maleCard) {
        maleCard.addEventListener("click", function () {
            filterEmployees("Male");
        });
    }

    if (femaleCard) {
        femaleCard.addEventListener("click", function () {
            filterEmployees("Female");
        });
    }

    // Support keyboard interaction
    document.querySelectorAll(".dashboard-card").forEach(function (card) {

        card.addEventListener("keydown", function (event) {

            if (event.key === "Enter" || event.key === " ") {

                event.preventDefault();

                filterEmployees(card.dataset.filter);

            }

        });

    });

}

// ==========================================
// OPEN ADD EMPLOYEE FORM
// ==========================================

function initializeEmployeeForm() {

    const addButton = document.getElementById("addEmployeeBtn");
    const employeeForm = document.getElementById("employeeForm");

    if (addButton && employeeForm) {

        addButton.addEventListener("click", function () {

            employeeForm.reset();

            document.getElementById("empNo").value = "";

            // Clear gender radio selection
            document.querySelectorAll('input[name="gender"]').forEach(function (radio) {
                radio.checked = false;
            });

            document.getElementById("employeeModalTitle").textContent = "Add Employee";

            document.getElementById("employeeSubmitBtn").textContent = "Save Employee";

            const modalElement = document.getElementById("employeeModal");

            const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

            modal.show();

        });

    }

    // ==========================================
    // SAVE OR UPDATE EMPLOYEE
    // ==========================================

    if (employeeForm) {

        employeeForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const empNo = document.getElementById("empNo").value;

            const empName = document.getElementById("empName").value.trim();

            const doj = document.getElementById("doj").value;

            const salaryValue = document.getElementById("bsalary").value;

            // Validate employee name
            if (empName === "") {

                alert("Employee name cannot be empty.");
                return;

            }

            if (!/^[a-zA-Z ]+$/.test(empName)) {

                alert("Employee name must contain only English letters and spaces.");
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

            // Validate date of joining
            if (!doj) {

                alert("Please select date of joining.");
                return;

            }

            // Validate salary
            if (salaryValue === "" ||
                !Number.isFinite(Number(salaryValue)) ||
                Number(salaryValue) < 0) {

                alert("Please enter a valid basic salary.");
                return;

            }

            // Create employee object
            const employee = {

                empName: empName,

                doj: doj,

                gender: selectedGender.value,

                bsalary: Number(salaryValue)

            };

            // Choose POST for adding and PUT for updating
            const method = empNo ? "PUT" : "POST";

            const url = empNo ? `${API_URL}/${empNo}` : API_URL;

            const submitButton = document.getElementById("employeeSubmitBtn");

            try {

                submitButton.disabled = true;

                submitButton.textContent = empNo ? "Updating..." : "Saving...";

                const response = await fetch(url, {

                    method: method,

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(employee)

                });

                if (!response.ok) {

                    let errorMessage = "Unable to save employee.";

                    try {

                        const errorData = await response.json();

                        errorMessage = errorData.message || errorMessage;

                    } catch (error) {
                        // Response may not contain JSON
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

                console.error("Save employee error:", error);

                alert(error.message);

            } finally {

                submitButton.disabled = false;

                submitButton.textContent = empNo ? "Update Employee" : "Save Employee";

            }

        });

    }

}

// ==========================================
// EDIT EMPLOYEE
// ==========================================

async function editEmployee(empNo) {

    try {

        const response = await fetch(`${API_URL}/${empNo}`);

        if (!response.ok) {
            throw new Error("Unable to fetch employee details.");
        }

        const employee = await response.json();

        // Fill employee details
        document.getElementById("empNo").value = employee.empNo;

        document.getElementById("empName").value = employee.empName;

        document.getElementById("doj").value = employee.doj;

        document.getElementById("bsalary").value = employee.bsalary;

        // Select existing gender radio button
        let genderFound = false;

        document.querySelectorAll('input[name="gender"]').forEach(function (radio) {

            radio.checked = radio.value === employee.gender;

            if (radio.checked) {
                genderFound = true;
            }

        });

        if (!genderFound) {
            console.warn("No matching gender radio button found for:", employee.gender);
        }

        // Change modal title and button
        document.getElementById("employeeModalTitle").textContent = "Edit Employee";

        document.getElementById("employeeSubmitBtn").textContent = "Update Employee";

        // Open modal
        const modalElement = document.getElementById("employeeModal");

        const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

        modal.show();

    } catch (error) {

        console.error("Edit employee error:", error);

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
            throw new Error("Unable to delete employee.");
        }

        alert("Employee deleted successfully!");

        await loadEmployees();

    } catch (error) {

        console.error("Delete employee error:", error);

        alert(error.message);

    }

}

// ==========================================
// NAME PREFIX INPUT VALIDATION
// ==========================================

function initializeReports() {

    const prefixInput = document.getElementById("prefixInput");
    const prefixButton = document.getElementById("prefixReportBtn");
    const experienceButton = document.getElementById("experienceReportBtn");
    const salaryButton = document.getElementById("salaryReportBtn");
    const showAllButton = document.getElementById("showAllBtn");

    if (prefixInput) {

        prefixInput.addEventListener("input", function () {

            this.value = this.value.replace(/[^a-zA-Z]/g, "");

        });

    }

    // ==========================================
    // NAME PREFIX REPORT
    // ==========================================

    if (prefixButton) {

        prefixButton.addEventListener("click", async function () {

            const letter = prefixInput.value.trim();

            if (letter === "") {

                alert("Please enter a starting letter.");
                return;

            }

            if (!/^[a-zA-Z]+$/.test(letter)) {

                alert("Please enter only letters.");
                return;

            }

            try {

                const response = await fetch(
                    `${API_URL}/reports/prefix?letter=${encodeURIComponent(letter)}`
                );

                if (!response.ok) {
                    throw new Error("Unable to fetch prefix report.");
                }

                const employees = await response.json();

                displayEmployees(employees);

                if (employees.length === 0) {
                    alert("No employees found with this starting letter.");
                }

            } catch (error) {

                console.error("Prefix report error:", error);

                alert(error.message);

            }

        });

    }

    // ==========================================
    // EXPERIENCE REPORT
    // ==========================================

    if (experienceButton) {

        experienceButton.addEventListener("click", async function () {

            const years = document.getElementById("experienceInput").value.trim();

            if (years === "") {

                alert("Please enter years of experience.");
                return;

            }

            if (!Number.isInteger(Number(years)) || Number(years) < 0) {

                alert("Experience must be a whole number greater than or equal to 0.");
                return;

            }

            try {

                const response = await fetch(
                    `${API_URL}/reports/experience?years=${encodeURIComponent(years)}`
                );

                if (!response.ok) {
                    throw new Error("Unable to fetch experience report.");
                }

                const employees = await response.json();

                displayEmployees(employees);

                if (employees.length === 0) {
                    alert("No employees found for this experience.");
                }

            } catch (error) {

                console.error("Experience report error:", error);

                alert(error.message);

            }

        });

    }

    // ==========================================
    // SALARY REPORT
    // ==========================================

    if (salaryButton) {

        salaryButton.addEventListener("click", async function () {

            const minSalary = document.getElementById("salaryInput").value.trim();

            if (minSalary === "") {

                alert("Please enter a minimum salary.");
                return;

            }

            if (!Number.isFinite(Number(minSalary)) || Number(minSalary) < 0) {

                alert("Salary must be a valid number greater than or equal to 0.");
                return;

            }

            try {

                const response = await fetch(
                    `${API_URL}/reports/salary?minSalary=${encodeURIComponent(minSalary)}`
                );

                if (!response.ok) {
                    throw new Error("Unable to fetch salary report.");
                }

                const employees = await response.json();

                displayEmployees(employees);

                if (employees.length === 0) {
                    alert("No employees found with this salary.");
                }

            } catch (error) {

                console.error("Salary report error:", error);

                alert(error.message);

            }

        });

    }

    // ==========================================
    // SHOW ALL EMPLOYEES
    // ==========================================

    if (showAllButton) {

        showAllButton.addEventListener("click", function () {

            loadEmployees();

        });

    }

}
