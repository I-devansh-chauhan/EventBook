const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');
const authRoutes = require('./routes/auth.routes.js');
const eventRoutes = require('./routes/event.routes.js');
const bookingRoutes = require('./routes/booking.routes.js');
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);

if (!process.env.MONGODB_URI) {
    console.error("FATAL ERROR: MONGODB_URI is not defined.");
    process.exit(1);
}

mongoose.connection.on('error', (err) => {
    console.error("MongoDB persistent connection error:", err);
});

mongoose.connect(process.env.MONGODB_URI)
.then(()=>{
    console.log("connected to database")
})
.catch((err)=>{
    console.log(err)
})




const PORT = process.env.PORT || 5000;
app.listen(PORT,()=>{
    console.log(`server is running on port ${PORT}`)
})