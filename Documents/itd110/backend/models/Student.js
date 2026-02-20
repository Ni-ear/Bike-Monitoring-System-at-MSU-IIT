const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    course: { type: String, required: true },
    age: { type: Number, required: true }, 
    allowance: { type: Number, required: true }, 
    gwa: { type: Number, required: true, min: 1.0, max: 5.0 },
    yearLevel: { 
        type: Number, 
        required: true, 
        min: 1, 
        max: 4 
    },
    unitsEnrolled: { type: Number, required: true },
    status: { type: String, default: 'REGULAR' } 
}, { timestamps: true });

// PRE-SAVE HOOK 
studentSchema.pre('save', async function() {
    
    // 1. Data Normalization: Force uppercase
    if (this.name) this.name = this.name.toUpperCase();
    if (this.course) this.course = this.course.toUpperCase();

    // 2. Logic: Identify as REGULAR or IRREGULAR
    this.status = this.unitsEnrolled < 15 ? 'IRREGULAR' : 'REGULAR';

    // 3. Prevent Negatives 
    if (this.age < 0) this.age = 0;
    if (this.allowance < 0) this.allowance = 0;
    if (this.unitsEnrolled < 0) this.unitsEnrolled = 0;

    // 4. GWA Validation/Correction
    if (this.gwa < 1.0) this.gwa = 1.0;
    if (this.gwa > 5.0) this.gwa = 5.0;
    
});

module.exports = mongoose.model('Student', studentSchema);
