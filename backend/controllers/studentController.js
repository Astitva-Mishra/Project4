const mongoose = require("mongoose");
const Student = require("../models/Student");

const validateStudentInput = (name, course) => {
  const errors = {};

  if (!name || !name.trim()) {
    errors.name = "Student name is required";
  }

  if (!course || !course.trim()) {
    errors.course = "Course is required";
  }

  return errors;
};

const isValidMongoId = (id) => mongoose.Types.ObjectId.isValid(id);

const getStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch students",
      error: error.message,
    });
  }
};

const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidMongoId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student id",
      });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch student",
      error: error.message,
    });
  }
};

const createStudent = async (req, res) => {
  try {
    const { name, course } = req.body;
    const errors = validateStudentInput(name, course);

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
        errors,
      });
    }

    const student = await Student.create({
      name: name.trim(),
      course: course.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Student created successfully",
      student,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create student",
      error: error.message,
    });
  }
};

const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, course } = req.body;

    if (!isValidMongoId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student id",
      });
    }

    const errors = validateStudentInput(name, course);

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
        errors,
      });
    }

    const student = await Student.findByIdAndUpdate(
      id,
      {
        name: name.trim(),
        course: course.trim(),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student updated successfully",
      student,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update student",
      error: error.message,
    });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidMongoId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student id",
      });
    }

    const student = await Student.findByIdAndDelete(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student deleted successfully",
      student,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete student",
      error: error.message,
    });
  }
};

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
