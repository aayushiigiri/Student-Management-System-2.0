
// ==========================================
// STUDENT MANAGEMENT SYSTEM
// ==========================================


// STEP 1: GET HTML ELEMENTS USING DOM

const studentForm = document.getElementById("studentForm");

const studentList = document.getElementById("studentList");

const totalStudents = document.getElementById("totalStudents");

const averageMarks = document.getElementById("averageMarks");

const errorMessage = document.getElementById("errorMessage");

const searchInput = document.getElementById("searchInput");

const filterBranch = document.getElementById("filterBranch");

const submitButton = document.getElementById("submitButton");

const cancelButton = document.getElementById("cancelButton");

const formTitle = document.getElementById("formTitle");

// Using querySelector()

const nameInput = document.querySelector("#studentName");


// STEP 2: CREATE UNIQUE STUDENT ID

function generateId() {

    return Date.now().toString() +
        Math.random().toString(36).slice(2);

}


// STEP 3: LOAD STUDENT RECORDS FROM LOCAL STORAGE

let students = [];

try {

    const savedStudents = JSON.parse(
        localStorage.getItem("students")
    );

    if (Array.isArray(savedStudents)) {

        students = savedStudents.map(student => ({
            ...student,
            id: student.id || generateId(),
            marks: Number(student.marks)
        }));

    }

}
catch (error) {

    students = [];

}

// Student currently being edited

let editingId = null;


// STEP 4: SAVE DATA IN LOCAL STORAGE

const saveStudents = () => {

    localStorage.setItem(
        "students",
        JSON.stringify(students)
    );

};


// STEP 5: CALCULATE GRADE

function calculateGrade(marks) {

    if (marks >= 90) {
        return "A+";
    }
    else if (marks >= 80) {
        return "A";
    }
    else if (marks >= 70) {
        return "B";
    }
    else if (marks >= 60) {
        return "C";
    }
    else if (marks >= 40) {
        return "D";
    }
    else {
        return "F";
    }

}


// STEP 6: CALCULATE PASS OR FAIL

function calculateResult(marks) {

    return marks >= 40 ? "Pass" : "Fail";

}


// STEP 7: FORM VALIDATION

function validateForm(student) {

    // Check whether all fields are filled

    if (
        student.name === "" ||
        student.enrollment === "" ||
        student.email === "" ||
        student.branch === "" ||
        student.semester === "" ||
        student.marks === ""
    ) {

        return "Please fill all the fields!";

    }

    // Validate email format

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(student.email)) {

        return "Please enter a valid email address!";

    }

    // Validate marks between 0 and 100

    if (
        !Number.isFinite(Number(student.marks)) ||
        Number(student.marks) < 0 ||
        Number(student.marks) > 100
    ) {

        return "Marks must be between 0 and 100!";

    }

    // Check duplicate enrollment numbers

    const duplicate = students.find(function(existingStudent) {

        return (
            existingStudent.enrollment.toLowerCase() ===
            student.enrollment.toLowerCase() &&
            existingStudent.id !== editingId
        );

    });

    if (duplicate) {

        return "Enrollment number already exists!";

    }

    return "";

}


// STEP 8: HANDLE FORM SUBMISSION

studentForm.addEventListener("submit", function(event) {

    // Prevent page refresh

    event.preventDefault();

    // Collect form data using FormData

    const formData = new FormData(studentForm);

    const student = {

        name: formData.get("studentName").trim(),

        enrollment: formData.get("enrollment").trim(),

        email: formData.get("email").trim(),

        branch: formData.get("branch"),

        semester: formData.get("semester"),

        marks: formData.get("marks").trim()

    };

    // Validate student details

    const error = validateForm(student);

    if (error !== "") {

        errorMessage.textContent = error;

        return;

    }

    // Convert marks into a number AFTER validation

    student.marks = Number(student.marks);

    errorMessage.textContent = "";

    // UPDATE EXISTING STUDENT

    if (editingId !== null) {

        const index = students.findIndex(function(existingStudent) {

            return existingStudent.id === editingId;

        });

        if (index !== -1) {

            students[index] = {
                ...student,
                id: editingId
            };

        }

        alert("Student updated successfully!");

    }

    // ADD NEW STUDENT

    else {

        student.id = generateId();

        students.push(student);

        alert("Student registered successfully!");

    }

    // Save records

    saveStudents();

    // Reset form

    resetForm();

    // Refresh table

    renderStudents();

});


// STEP 9: RESET REGISTRATION FORM

function resetForm() {

    studentForm.reset();

    editingId = null;

    submitButton.textContent = "Add Student";

    formTitle.textContent = "Student Registration";

    cancelButton.hidden = true;

    errorMessage.textContent = "";

}


// STEP 10: DISPLAY STUDENT RECORDS

function renderStudents() {

    // Clear previous table rows

    studentList.innerHTML = "";

    // Get search value

    const searchValue = searchInput.value.toLowerCase().trim();

    // Get selected branch

    const selectedBranch = filterBranch.value;

    // Apply search and branch filtering together

    const filteredStudents = students.filter(student => {

        const matchesSearch =
            student.name.toLowerCase().includes(searchValue) ||
            student.enrollment.toLowerCase().includes(searchValue);

        const matchesBranch =
            selectedBranch === "" ||
            student.branch === selectedBranch;

        return matchesSearch && matchesBranch;

    });

    // Generate table rows using map()

    const rows = filteredStudents.map(student => {

        const grade = calculateGrade(student.marks);

        const result = calculateResult(student.marks);

        const row = document.createElement("tr");

        // Create table structure using innerHTML

        row.innerHTML = `
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td>
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </td>
        `;

        // Get table cells using children

        const cells = row.children;

        // Display student details using textContent

        cells[0].textContent = student.name;
        cells[1].textContent = student.enrollment;
        cells[2].textContent = student.email;
        cells[3].textContent = student.branch;
        cells[4].textContent = student.semester;
        cells[5].textContent = student.marks;
        cells[6].textContent = grade;
        cells[7].textContent = result;

        // Add student ID to action buttons

        const editButton = cells[8].children[0];

        const deleteButton = cells[8].children[1];

        editButton.dataset.id = student.id;

        deleteButton.dataset.id = student.id;

        // Apply Pass and Fail styling

        cells[7].classList.add(
            student.marks >= 40 ? "pass" : "fail"
        );

        // Highlight students scoring above 90

        if (student.marks > 90) {

            row.classList.add("high-marks");

        }

        return row;

    });

    // Append rows to table

    rows.forEach(row => {

        studentList.appendChild(row);

    });

    // Use getElementsByClassName()

    const highScorers = document.getElementsByClassName("high-marks");

    for (let i = 0; i < highScorers.length; i++) {

        highScorers[i].style.borderLeft = "4px solid #16803c";

    }

    // Use querySelectorAll()

    const allRows = document.querySelectorAll("#studentList tr");

    allRows.forEach(row => {

        row.style.cursor = "default";

    });

    // Show or hide no records message

    const noRecords = document.getElementById("noRecords");

    if (filteredStudents.length === 0) {

        noRecords.style.display = "block";

    }
    else {

        noRecords.style.display = "none";

    }

    // Update dashboard

    updateDashboard();

}


// STEP 11: UPDATE DASHBOARD

function updateDashboard() {

    // Display total registered students

    totalStudents.textContent = students.length;

    // Get all student marks using map()

    const marksArray = students.map(student => student.marks);

    let total = 0;

    let i = 0;

    // Calculate total marks using while loop

    while (i < marksArray.length) {

        total += marksArray[i];

        i++;

    }

    // Calculate average marks

    const average = students.length > 0
        ? (total / students.length).toFixed(2)
        : "0";

    averageMarks.textContent = average;

}


// STEP 12: SEARCH STUDENTS

searchInput.addEventListener("input", function() {

    renderStudents();

});


// STEP 13: FILTER STUDENTS BY BRANCH

filterBranch.addEventListener("change", function() {

    renderStudents();

});


// STEP 14: EVENT DELEGATION FOR EDIT AND DELETE

studentList.addEventListener("click", function(event) {

    // Identify clicked button using event.target

    const button = event.target.closest("button");

    if (!button) {

        return;

    }

    // DOM traversal using parentElement

    const actionCell = button.parentElement;

    // DOM traversal using closest()

    const row = button.closest("tr");

    // DOM traversal using children

    const cells = row.children;

    if (!actionCell || cells.length !== 9) {

        return;

    }

    const studentId = button.dataset.id;

    // Check which button was clicked

    if (button.classList.contains("edit-btn")) {

        editStudent(studentId);

    }

    else if (button.classList.contains("delete-btn")) {

        deleteStudent(studentId);

    }

});


// STEP 15: EDIT STUDENT

function editStudent(id) {

    const student = students.find(function(student) {

        return student.id === id;

    });

    if (!student) {

        return;

    }

    // Fill form with existing student details

    nameInput.value = student.name;

    document.getElementById("enrollment").value =
        student.enrollment;

    document.getElementById("email").value =
        student.email;

    document.getElementById("branch").value =
        student.branch;

    document.getElementById("semester").value =
        student.semester;

    document.getElementById("marks").value =
        student.marks;

    // Store ID of student being edited

    editingId = id;

    // Change form heading and button

    formTitle.textContent = "Update Student Details";

    submitButton.textContent = "Update Student";

    cancelButton.hidden = false;

    errorMessage.textContent = "";

    // Scroll to registration form

    studentForm.scrollIntoView({

        behavior: "smooth",

        block: "center"

    });

}


// STEP 16: DELETE STUDENT

function deleteStudent(id) {

    // Ask for confirmation before deletion

    const confirmDelete = confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) {

        return;

    }

    // Remove student using filter()

    students = students.filter(function(student) {

        return student.id !== id;

    });

    // Reset form if deleted student was being edited

    if (editingId === id) {

        resetForm();

    }

    // Save updated records

    saveStudents();

    // Refresh table and dashboard

    renderStudents();

    alert("Student deleted successfully!");

}


// STEP 17: CANCEL EDIT

cancelButton.addEventListener("click", function() {

    resetForm();

});


// STEP 18: INITIALIZE APPLICATION

// Display saved records when webpage loads

renderStudents();
