const Bike = require('../models/Student');

// 1. Get All Records
exports.getStudents = async (req, res) => {
    try {
        const bikes = await Bike.find().sort({ createdAt: -1 });
        return res.json(bikes);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// 2. Get Single Record
exports.getStudent = async (req, res) => {
    try {
        const bike = await Bike.findById(req.params.id);
        if (!bike) return res.status(404).json({ message: 'Record not found' });
        return res.json(bike);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// 3. Create Record
exports.createStudent = async (req, res) => {
    try {
        const bike = await Bike.create(req.body);
        return res.status(201).json(bike);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: "Duplicate ID or Parking Slot detected." });
        }
        return res.status(400).json({ message: error.message });
    }
};

// 4. Update Record
exports.updateStudent = async (req, res) => {
    try {
        const bike = await Bike.findByIdAndUpdate(
            req.params.id, 
            { $set: req.body }, 
            { new: true, runValidators: true }
        );
        if (!bike) return res.status(404).json({ message: 'Record not found' });
        return res.json(bike);
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

// 5. Delete Record
exports.deleteStudent = async (req, res) => {
    try {
        const result = await Bike.findByIdAndDelete(req.params.id);
        if (!result) return res.status(404).json({ message: 'Record not found' });
        return res.json({ message: 'Deleted successfully' });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};