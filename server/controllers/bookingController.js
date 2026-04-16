const Booking = require('../models/Bookings');
const OTP = require('../models/OTP');
const Event = require('../models/Event');
const {sendOtpEmail, sendBookingEmail} = require('../utils/email');

const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
}


exports.sendBookingOtp = async (req,res)=>{
    try {
        const otp = generateOTP();
        await OTP.findOneAndDelete({email:req.user.email,action:'event_booking'});
        await OTP.create({email:req.user.email,otp:otp,action:'event_booking'});
        await sendOtpEmail(req.user.email, otp);
        res.json({message:'OTP sent successfully'})
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

exports.bookEvent = async (req,res)=>{
    try {
    const {eventId, otp} = req.body;
    const otpRecord = await OTP.findOne({email: req.user.email, otp: String(otp), action: 'event_booking'});
    if(!otpRecord) {
        return res.status(400).json({message:'Invalid OTP'});
    }
    const event = await Event.findById(eventId);
    if(!event){
        return res.status(404).json({message:'Event not found'});
    }

     if(event.availableSeats <= 0){
        return res.status(400).json({message:'No seats available'});
     }
     const existingBooking = await Booking.findOne({userId:req.user._id,eventId});
     if(existingBooking){
        return res.status(400).json({message:'Event already booked'});
     }
     const booking = await Booking.create({
        userId:req.user._id,
        eventId,
        status : 'pending',
        paymentStatus : 'non_paid',
        amount: event.ticketPrice ?? event.ticketprice,
});

   await OTP.deleteMany({email:req.user.email,action:'event_booking'});
   await sendBookingEmail(req.user.email,event.title,booking._id);
   res.status(201).json({message:'Event booked successfully',booking});
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

exports.confirmBooking = async (req,res)=>{
    try {
    const paymentStatus = req.body.paymentStatus;
    if(!['paid','non_paid'].includes(paymentStatus)){
        return res.status(400).json({message:'Invalid payment status'});
    }

    const booking = await Booking.findById(req.params.id);
    
    if(!booking){
        return res.status(404).json({message:'Booking not found'});
    }
    

    if(booking.status === 'confirmed'){
        return res.status(400).json({message:'Booking already confirmed'});
    }
    const event = await Event.findById(booking.eventId);
     if(event.availableSeats <= 0){
        return res.status(400).json({message:'No seats available'});

     }
     booking.status = 'confirmed';

     if(paymentStatus){
        booking.paymentStatus = paymentStatus;
       } 
       await booking.save();
       event.availableSeats -= 1;
       await event.save();

       await sendBookingEmail(req.user.email,event.title,booking._id);

       res.json({message:'Booking confirmed successfully',booking});
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

    exports.getMyBookings = async (req,res)=>{
        try {
        // If admin, fetch all bookings. Otherwise, fetch only the user's bookings.
        const query = req.user.role === 'admin' ? {} : { userId: req.user._id };
        const bookings = await Booking.find(query)
            .populate('eventId')
            .populate('userId', 'name email');
        res.json(bookings);
        } catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    exports.cancelBooking = async (req,res)=>{
        try {
        const booking = await Booking.findById(req.params.id);
        if(!booking){
            return res.status(404).json({message:'Booking not found'});
        }
        if(booking.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin'){
            return res.status(403).json({message:'unauthorized'});
        }
        const wasConfirmed = booking.status === 'confirmed';
        booking.status = 'cancelled';
        await booking.save();

        if (wasConfirmed){
            const event = await Event.findById(booking.eventId);
            event.availableSeats += 1;
            await event.save();
        }
        res.json({message:'Booking cancelled successfully'});


        } catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
