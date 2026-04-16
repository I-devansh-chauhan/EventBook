const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
        name: {
        type: String,
        required: true,
      },
      email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address'],
      },
      password: {
        type: String,
        required: true,
      },
      role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user',
      },
      isVerified: {
        type: Boolean,
        default: false,
      },

});

const User = mongoose.model('User', userSchema);

module.exports = User;