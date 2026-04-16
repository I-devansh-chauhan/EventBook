const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
dotenv.config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    
}
});
exports.sendOtpEmail = async(email, otp) => {
    if (!email || typeof email !== 'string' || email.trim() === '') {
        console.error("❌ ERROR: Invalid email provided to sendOtpEmail. Received:", email);
        throw new Error("A valid recipient email is required.");
    }

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'OTP Verification',
        text: `Your OTP is: ${otp}`,
        html: `
            <div style="font-family: Helvetica,Arial,sans-serif;min-width:1000px;overflow:auto;line-height:2">
              <div style="margin:50px auto;width:70%;padding:20px 0">
                <div style="border-bottom:1px solid #eee">
                  <a href="" style="font-size:1.4em;color: #00466a;text-decoration:none;font-weight:600">EventBook</a>
                </div>
                <p style="font-size:1.1em">Hi,</p>
                <p>Thank you for choosing EventBook. Use the following OTP to complete your procedure.</p>
                <h2 style="background: #00466a;margin: 0 auto;width: max-content;padding: 0 10px;color: #fff;border-radius: 4px;">${otp}</h2>
                <p style="font-size:0.9em;">Regards,<br />EventBook</p>
                <hr style="border:none;border-top:1px solid #eee" />
                <div style="float:right;padding:8px 0;color:#aaa;font--size:0.8em;line-height:1;font-weight:300">
                  <p>EventBook</p>
                </div>
              </div>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`OTP sent successfully to ${email}`);
    } catch (err) {
        console.error("❌ ERROR: Nodemailer failed to send OTP email!", err);
        throw new Error(`Failed to send OTP email to ${email}.`);
    }
}

exports.sendBookingEmail = async (email, eventName, bookingId) => {
    if (!email || typeof email !== 'string' || email.trim() === '') {
        console.error("❌ ERROR: Invalid email provided to sendBookingEmail. Received:", email);
        throw new Error("A valid recipient email is required.");
    }

    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Event Booking Confirmation',
            text: `Your booking for ${eventName} is confirmed. Booking ID: ${bookingId}`,
            html: `
                <div style="font-family: Helvetica,Arial,sans-serif;min-width:1000px;overflow:auto;line-height:2">
                  <div style="margin:50px auto;width:70%;padding:20px 0">
                    <div style="border-bottom:1px solid #eee">
                      <a href="" style="font-size:1.4em;color: #00466a;text-decoration:none;font-weight:600">EventBook</a>
                    </div>
                    <p style="font-size:1.1em">Hi,</p>
                    <p>Thank you for choosing EventBook! Your booking for the event <strong>${eventName}</strong> has been successfully confirmed.</p>
                    <h2 style="background: #00466a;margin: 0 auto;width: max-content;padding: 0 10px;color: #fff;border-radius: 4px;">Booking ID: ${bookingId}</h2>
                    <p style="font-size:0.9em;">Regards,<br />EventBook</p>
                    <hr style="border:none;border-top:1px solid #eee" />
                    <div style="float:right;padding:8px 0;color:#aaa;font-size:0.8em;line-height:1;font-weight:300">
                      <p>EventBook</p>
                    </div>
                  </div>
                </div>
            `
        };
        await transporter.sendMail(mailOptions);
        console.log(`Booking confirmation sent successfully to ${email}`);
    } catch (err) {
        console.error("❌ ERROR: Nodemailer failed to send Booking Confirmation email!", err);
        throw new Error(`Failed to send booking confirmation to ${email}.`);
    }
}
