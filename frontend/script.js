const API_URL = "http://localhost:5000/students";

const studentForm = document.getElementById("studentForm");
const studentNameInput = document.getElementById("studentName");
const studentCourseInput = document.getElementById("studentCourse");
const submitButton = document.getElementById("submitButton");
const cancelButton = document.getElementById("cancelButton");
const refreshButton = document.getElementById("refreshButton");
const studentList = document.getElementById("studentList");
const loadingState = document.getElementById("loadingState");
const emptyState = document.getElementById("emptyState");
const listError = document.getElementById("listError");
const formMessage = document.getElementById("formMessage");
const formTitle = document.getElementById("formTitle");
const studentCount = document.getElementById("studentCount");
const nameError = document.getElementById("nameError");
const courseError = document.getElementById("courseError");

let editingStudentId = null;
let students = [];

document.addEventListener("DOMContentLoaded", fetchStudents);
studentForm.addEventListener("submit", handleFormSubmit);
cancelButton.addEventListener("click", resetForm);
refreshButton.addEventListener("click", fetchStudents);

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong. Please try again.");
  }

  return data;
}

async function fetchStudents() {
  setLoading(true);
  clearListError();

  try {
    const data = await requestJson(API_URL);
    students = data.students || [];
    renderStudents();
  } catch (error) {
    students = [];
    renderStudents();
    showListError(error.message);
  } finally {
    setLoading(false);
  }
}

async function handleFormSubmit(event) {
  event.preventDefault();
  clearValidation();
  clearFormMessage();

  const studentData = {
    name: studentNameInput.value.trim(),
    course: studentCourseInput.value.trim(),
  };

  if (!validateForm(studentData)) {
    return;
  }

  const isEditing = Boolean(editingStudentId);
  const url = isEditing ? `${API_URL}/${editingStudentId}` : API_URL;
  const method = isEditing ? "PUT" : "POST";

  setSubmitState(true, isEditing ? "Updating..." : "Adding...");

  try {
    await requestJson(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(studentData),
    });

    showFormMessage(
      isEditing ? "Student updated successfully." : "Student added successfully.",
      "success"
    );
    resetForm();
    await fetchStudents();
  } catch (error) {
    showFormMessage(error.message, "error");
  } finally {
    setSubmitState(false, isEditing ? "Update Student" : "Add Student");
  }
}

async function deleteStudent(studentId) {
  const shouldDelete = confirm("Delete this student record?");

  if (!shouldDelete) {
    return;
  }

  clearListError();

  try {
    await requestJson(`${API_URL}/${studentId}`, {
      method: "DELETE",
    });

    if (editingStudentId === studentId) {
      resetForm();
    }

    await fetchStudents();
  } catch (error) {
    showListError(error.message);
  }
}

function startEdit(student) {
  editingStudentId = student._id;
  studentNameInput.value = student.name;
  studentCourseInput.value = student.course;
  formTitle.textContent = "Edit Student";
  submitButton.textContent = "Update Student";
  cancelButton.classList.remove("hidden");
  clearValidation();
  clearFormMessage();
  studentNameInput.focus();
}

function renderStudents() {
  studentList.innerHTML = "";
  studentCount.textContent = `${students.length} ${students.length === 1 ? "Student" : "Students"}`;

  if (students.length === 0) {
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  const fragment = document.createDocumentFragment();

  students.forEach((student) => {
    const studentCard = document.createElement("div");
    studentCard.className = "student-card";

    const details = document.createElement("div");
    const name = document.createElement("h3");
    const course = document.createElement("p");

    name.textContent = student.name;
    course.textContent = student.course;
    details.append(name, course);

    const actions = document.createElement("div");
    actions.className = "student-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "btn btn-secondary";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => startEdit(student));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn btn-danger";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => deleteStudent(student._id));

    actions.append(editButton, deleteButton);
    studentCard.append(details, actions);
    fragment.append(studentCard);
  });

  studentList.append(fragment);
}

function validateForm(studentData) {
  let isValid = true;

  if (!studentData.name) {
    nameError.textContent = "Student name is required.";
    isValid = false;
  }

  if (!studentData.course) {
    courseError.textContent = "Course is required.";
    isValid = false;
  }

  return isValid;
}

function resetForm() {
  editingStudentId = null;
  studentForm.reset();
  formTitle.textContent = "Add Student";
  submitButton.textContent = "Add Student";
  cancelButton.classList.add("hidden");
  clearValidation();
}

function setLoading(isLoading) {
  loadingState.classList.toggle("hidden", !isLoading);
  refreshButton.disabled = isLoading;
}

function setSubmitState(isSubmitting, text) {
  submitButton.disabled = isSubmitting;
  submitButton.textContent = text;
}

function showListError(message) {
  listError.textContent = message;
  listError.classList.remove("hidden");
}

function clearListError() {
  listError.textContent = "";
  listError.classList.add("hidden");
}

function showFormMessage(message, type) {
  formMessage.textContent = message;
  formMessage.className = `message ${type}`;
}

function clearFormMessage() {
  formMessage.textContent = "";
  formMessage.className = "message";
}

function clearValidation() {
  nameError.textContent = "";
  courseError.textContent = "";
}
