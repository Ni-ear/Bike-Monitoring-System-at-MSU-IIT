const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');

// Direct, foolproof routing references
router.get('/', (req, res) => studentController.getStudents(req, res));
router.post('/', (req, res) => studentController.createStudent(req, res));

router.get('/:id', (req, res) => studentController.getStudent(req, res));
router.put('/:id', (req, res) => studentController.updateStudent(req, res));
router.delete('/:id', (req, res) => studentController.deleteStudent(req, res));

module.exports = router;