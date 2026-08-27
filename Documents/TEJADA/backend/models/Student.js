const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    studentId: { type: String, required: true, unique: true }, 
    ownerName: { type: String, required: true },
    parkingZone: { type: String, required: true }, 
    parkingSlot: { type: String, required: true, unique: true }, 
    contactNumber: { type: String, required: true },
    status: { type: String, default: 'SECURED' } 
}, { 
    timestamps: true,
    collection: 'students' // Force Mongoose to use your exact Atlas collection name
});

// Pre-save middleware for data consistency
studentSchema.pre('save', function(next) {
    if (this.ownerName) this.ownerName = this.ownerName.toUpperCase();
    if (this.parkingZone) this.parkingZone = this.parkingZone.toUpperCase();
    if (this.parkingSlot) this.parkingSlot = this.parkingSlot.toUpperCase();
    if (this.status) this.status = this.status.toUpperCase();
    next();
});

module.exports = mongoose.model('Student', studentSchema);
