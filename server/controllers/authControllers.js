const OTP = require('../models/OTP');
const User =require('../models/user');
const bcrypt = require('bcryptjs');
const {sendOtpEmail} = require('../utils/email');
const jwt = require('jsonwebtoken');


const generateToken = (id,role) =>{
   return jwt.sign({id,role},process.env.JWT_SECRET,{
      expiresIn:'30d',
   })
}

exports.registerUser = async (req,res)=>{
       const {name,email,password} = req.body;

       try{
       let userExists = await User.findOne({email});
       if(userExists){
        return res.status(400).json({message : 'user already exists'});
       }
       const salt = await bcrypt.genSalt(10);
       const hashedPassword = await bcrypt.hash(password,salt);
      
        const user = new User({name, email, password: hashedPassword, role: 'user', isVerified: false});      
        await user.save();

         const otp = Math.floor(100000 + Math.random() * 900000).toString();
         console.log(`OTP generated: ${email} ${otp}`)
         await OTP.create({email,otp,action:'account_verification'});
        await sendOtpEmail(email,otp);
       res.status(201).json({
         message : 'User registered and OTP sent successfully',
         email: user.email,
      
      });
         }catch(err){
            res.status(400).json({message : err.message});
         }
        };

        exports.loginUser = async (req,res)=>{
            const {email,password} = req.body;

            try {
            let user = await User.findOne({email});
            if(!user){
                return res.status(400).json({message : 'user does not exist'});
            }
            const isMatch = await bcrypt.compare(password,user.password);
            if(!isMatch){
                return res.status(400).json({message : 'invalid credentials'});
            }
            if(!user.isVerified && user.role === 'user'){
               const otp = Math.floor(100000 + Math.random() * 900000).toString();
               await OTP.deleteMany({email ,action :'account_verification'});
               await OTP.create({email,otp,action:'account_verification'});
               await sendOtpEmail(email, otp);
               return res.status(400).json({
                  message : 'user not verified',
                  needsVerification: true
               });
            }
               
            
            res.json({
               message:"Login successful",
               
                  id:user._id,
                  name:user.name,
                  email:user.email,
                  role:user.role,
                  token:generateToken(user._id,user.role),

               }
            );
            } catch (err) {
               res.status(500).json({message: err.message});
            }
        };
        exports.verifyOTP = async (req,res)=>{
            const {email,otp} = req.body;
            try {
            const verification = await OTP.findOne({email, otp: String(otp), action:'account_verification'});
            if(!verification){
                return res.status(400).json({message : 'invalid otp'}); 
            }
        const user = await User.findOneAndUpdate({email}, {$set:{isVerified:true}}, {returnDocument:'after'});
            await OTP.deleteMany({email,action:'account_verification'});

            res.json({
               message:'user verified successfully',
               _id:user._id,
               name:user.name,
               email:user.email,
               role:user.role,
               token:generateToken(user._id,user.role),
            })
            } catch (err) {
               res.status(500).json({message: err.message});
            }
         };
          
