const Student = require('../models/Student');

// Get all students
const getStudents = async (req, res) => {
    try {
        const students = await Student.find().sort({ createdAt: -1 });
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get single student
const getStudent = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.json(student);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create student
const createStudent = async (req, res) => {
    try {
        const { 
            name, email, course, age, allowance, gwa, yearLevel, unitsEnrolled 
        } = req.body;

        const student = await Student.create({ 
            name, email, course, age, allowance, gwa, yearLevel, unitsEnrolled 
        });

        res.status(201).json(student);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Update student 
const updateStudent = async (req, res) => {
    try {
        const { 
            name, email, course, age, allowance, gwa, yearLevel, unitsEnrolled 
        } = req.body;

        // 1. Find the student first
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // 2. Manually update the fields
        student.name = name;
        student.email = email;
        student.course = course;
        student.age = age;
        student.allowance = allowance;
        student.gwa = gwa;
        student.yearLevel = yearLevel;
        student.unitsEnrolled = unitsEnrolled;

        // 3. .save() triggers the pre('save') hook in Student.js 
        // This ensures GwA correction and Status (REGULAR/IRREGULAR) logic runs
        await student.save();

        res.json(student);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete student
const deleteStudent = async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.json({ message: 'Student deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getStudents,
    getStudent,
    createStudent,
    updateStudent,
    deleteStudent
};