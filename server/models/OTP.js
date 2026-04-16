const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
    email:{
        type:String,
        required:true,
        trim: true,
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address'],
    },
    otp:{
        type:String,
        required:true,
    },
    action:{
        type:String,
        enum:['account_verification','event_booking'],
        required:true,
    },
    createdAt:{
        type:Date,
        default:Date.now,
        expires:300,
    },
})

otpSchema.index({ email: 1, action: 1 }, { unique: true });

module.exports = mongoose.model('Otp',otpSchema);