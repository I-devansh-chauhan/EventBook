const Event = require('../models/Event');

exports.getAllEvents = async (req,res)=>{
    try{

        const filters ={};
        if(req.query.search){
            filters.title = { $regex: req.query.search, $options: 'i' };
        }
        if(req.query.category){
            filters.category = req.query.category;
        }
        if(req.query.location){
            filters.location = req.query.location;
        }
        if(req.query.ticketPrice !== undefined){
            filters.ticketPrice = req.query.ticketPrice;
        }

        const events = await Event.find(filters);
        res.json(events);
    }catch(err){
        res.status(500).json({message:err.message});
    }
    };
    exports.getEventById = async (req,res)=>{
        try{
            const event = await Event.findById(req.params.id);
            if(!event){
                return res.status(404).json({message:'Event not found'});
            }
            res.json(event);
        }
        catch(err){
            res.status(500).json({message:err.message});
        }
    };
    exports.createEvent = async (req,res)=>{
        const {title,description,date,location,category,totalSeats,ticketPrice,image} = req.body;

        if (!title || !description || !date || !location || !category || totalSeats === undefined || ticketPrice === undefined) {
            return res.status(400).json({ message: "Please provide all required fields. Ensure 'totalSeats' and 'ticketPrice' are provided." });
        }

        try{
            const event = await Event.create({
                title,
                description,
                date,
                location,
                category,
                availableSeats: totalSeats,
                totalSeats: totalSeats,
                ticketPrice: ticketPrice,
                image,
                createdBy: req.user._id
            });
            res.status(201).json(event);
        } catch(err){
            res.status(400).json({message:err.message});
        }
    };
    exports.updateEvent = async (req,res)=>{
        const {title,description,date,location,category,availableSeats,totalSeats,ticketPrice,image} = req.body;
        
        try{
            const event = await Event.findByIdAndUpdate(req.params.id,{
                title,
                description,
                date,
                location,
                category,
                availableSeats,
                totalSeats,
                ticketPrice: ticketPrice,
                image
            }, { new: true });

            if (!event){
                return res.status(404).json({message:'Event not found'});  
            }
            res.json(event);
        } catch(err){
            res.status(500).json({message:err.message});
        }
    };
    exports.deleteEvent = async (req,res)=>{
        try{
            const event = await Event.findByIdAndDelete(req.params.id);
            if(!event){
                return res.status(404).json({message:'Event not found'});
            }
            res.json({message:'Event deleted successfully'});
        } catch(err){
              res.status(500).json({message:err.message});
        }
    };
