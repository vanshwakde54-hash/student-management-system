
const API_URL = "/api/students";

const elements = {
    tableBody: document.getElementById("studentTableBody"),
    totalStudents: document.getElementById("totalStudents"),
    totalCourses: document.getElementById("totalCourses"),
    averageAge: document.getElementById("averageAge"),
    databaseStatus: document.getElementById("databaseStatus"),
    searchInput: document.getElementById("searchInput"),
    recordCount: document.getElementById("recordCount"),
    footerCount: document.getElementById("footerCount"),
    modal: document.getElementById("studentModal"),
    form: document.getElementById("studentForm"),
    studentId: document.getElementById("studentId"),
    fullName: document.getElementById("fullName"),
    email: document.getElementById("email"),
    course: document.getElementById("course"),
    age: document.getElementById("age"),
    modalTitle: document.getElementById("modalTitle"),
    saveButton: document.getElementById("saveStudentBtn"),
    toast: document.getElementById("toast")
};

let students = [];
let toastTimer;

// Prevent HTML injection when displaying student information.
function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Common API request function.
async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);

    const responseText = await response.text();
    let data = null;

    if (responseText) {
        try {
            data = JSON.parse(responseText);
        } catch {
            data = responseText;
        }
    }

    if (!response.ok) {
        const message =
            data?.message ||
            data?.detail ||
            data?.error ||
            `Request failed: HTTP ${response.status}`;

        throw new Error(message);
    }

    return data;
}

// Show notification.
function showToast(message, type = "success") {
    clearTimeout(toastTimer);

    elements.toast.textContent = message;
    elements.toast.className =
        type === "error" ? "toast show error" : "toast show";

    toastTimer = setTimeout(() => {
        elements.toast.className = "toast";
    }, 3000);
}

// Update dashboard statistics.
function updateStatistics() {
    const total = students.length;

    const courses = new Set(
        students.map(student => student.course.toLowerCase())
    );

    const average = total
        ? students.reduce(
            (sum, student) => sum + Number(student.age),
            0
        ) / total
        : 0;

    elements.totalStudents.textContent = total;
    elements.totalCourses.textContent = courses.size;
    elements.averageAge.textContent =
        total ? average.toFixed(1) : "0";

    elements.databaseStatus.textContent = "Connected";
}

// Display student records.
function renderStudents() {
    const keyword = elements.searchInput.value
        .trim()
        .toLowerCase();

    const filteredStudents = students.filter(student => {
        return [
            student.fullName,
            student.email,
            student.course
        ].some(value =>
            String(value ?? "").toLowerCase().includes(keyword)
        );
    });

    elements.recordCount.textContent =
        `${filteredStudents.length} records`;

    elements.footerCount.textContent =
        `Showing ${filteredStudents.length} of ${students.length} students`;

    if (filteredStudents.length === 0) {
        const message = students.length === 0
            ? "No students registered yet. Add your first student!"
            : "No students match your search.";

        elements.tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-cell">
                    ${escapeHtml(message)}
                </td>
            </tr>
        `;
        return;
    }

    elements.tableBody.innerHTML = filteredStudents.map(student => `
        <tr>
            <td class="student-id">#${escapeHtml(student.id)}</td>

            <td class="student-name">
                ${escapeHtml(student.fullName)}
            </td>

            <td>${escapeHtml(student.email)}</td>

            <td>
                <span class="course-badge">
                    ${escapeHtml(student.course)}
                </span>
            </td>

            <td>${escapeHtml(student.age)}</td>

            <td>
                <div class="actions">
                    <button class="action-btn"
                        data-action="edit"
                        data-id="${escapeHtml(student.id)}">
                        Edit
                    </button>

                    <button class="action-btn delete"
                        data-action="delete"
                        data-id="${escapeHtml(student.id)}">
                        Delete
                    </button>
                </div>
            </td>
        </tr>
    `).join("");
}

// Get all students from MySQL through Spring Boot.
async function loadStudents() {
    elements.databaseStatus.textContent = "Checking";

    try {
        const data = await apiRequest(API_URL);

        if (!Array.isArray(data)) {
            throw new Error("Unexpected API response.");
        }

        students = data;

        updateStatistics();
        renderStudents();

    } catch (error) {
        elements.databaseStatus.textContent = "Offline";

        elements.totalStudents.textContent = "—";
        elements.totalCourses.textContent = "—";
        elements.averageAge.textContent = "—";

        elements.tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-cell">
                    Unable to connect to the server.
                    Check whether Spring Boot is running.
                </td>
            </tr>
        `;

        console.error("Loading students failed:", error);
        showToast(error.message, "error");
    }
}

// Open the registration modal.
function openModal(student = null) {
    elements.form.reset();

    if (student) {
        elements.modalTitle.textContent = "Edit Student";
        elements.saveButton.textContent = "Update Student";

        elements.studentId.value = student.id;
        elements.fullName.value = student.fullName;
        elements.email.value = student.email;
        elements.course.value = student.course;
        elements.age.value = student.age;
    } else {
        elements.modalTitle.textContent = "Add New Student";
        elements.saveButton.textContent = "Save Student";
        elements.studentId.value = "";
    }

    elements.modal.hidden = false;
    elements.fullName.focus();
}

// Close the registration modal.
function closeModal() {
    elements.modal.hidden = true;
    elements.form.reset();
    elements.studentId.value = "";
}

// Add or update student.
elements.form.addEventListener("submit", async event => {
    event.preventDefault();

    const id = elements.studentId.value;

    const studentData = {
        fullName: elements.fullName.value.trim(),
        email: elements.email.value.trim(),
        course: elements.course.value.trim(),
        age: Number(elements.age.value)
    };

    if (
        !studentData.fullName ||
        !studentData.email ||
        !studentData.course ||
        !Number.isInteger(studentData.age) ||
        studentData.age < 1 ||
        studentData.age > 120
    ) {
        showToast("Please enter valid student information.", "error");
        return;
    }

    const editing = Boolean(id);

    elements.saveButton.disabled = true;
    elements.saveButton.textContent = "Saving...";

    try {
        await apiRequest(
            editing ? `${API_URL}/${encodeURIComponent(id)}` : API_URL,
            {
                method: editing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(studentData)
            }
        );

        closeModal();

        showToast(
            editing
                ? "Student updated successfully!"
                : "Student registered successfully!"
        );

        await loadStudents();

    } catch (error) {
        showToast(error.message, "error");

    } finally {
        elements.saveButton.disabled = false;
        elements.saveButton.textContent =
            elements.studentId.value
                ? "Update Student"
                : "Save Student";
    }
});

// Handle Edit and Delete buttons.
elements.tableBody.addEventListener("click", async event => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "edit") {
        const student = students.find(
            item => String(item.id) === String(id)
        );

        if (student) {
            openModal(student);
        }
    }

    if (action === "delete") {
        const confirmed = confirm(
            `Are you sure you want to delete student ID ${id}?`
        );

        if (!confirmed) return;

        button.disabled = true;

        try {
            await apiRequest(`${API_URL}/${encodeURIComponent(id)}`, {
                method: "DELETE"
            });

            showToast("Student deleted successfully!");
            await loadStudents();

        } catch (error) {
            showToast(error.message, "error");
            button.disabled = false;
        }
    }
});

// Search students.
elements.searchInput.addEventListener("input", renderStudents);

// Open and close modal buttons.
document.getElementById("openAddModal")
    .addEventListener("click", () => openModal());

document.getElementById("closeModal")
    .addEventListener("click", closeModal);

document.getElementById("cancelModal")
    .addEventListener("click", closeModal);

document.getElementById("refreshBtn")
    .addEventListener("click", loadStudents);

// Close modal by clicking outside.
elements.modal.addEventListener("click", event => {
    if (event.target === elements.modal) {
        closeModal();
    }
});

// Close modal with Escape.
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !elements.modal.hidden) {
        closeModal();
    }
});

// Current date.
document.getElementById("currentDate").textContent =
    new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(new Date());

// Start the application.
loadStudents();
