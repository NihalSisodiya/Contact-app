const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');

dotenv.config();


const app = express();
const PORT = process.env.PORT;

//  Middleware
app.use(cors());
app.use(bodyParser.json());


// database Connection
// replace with your MongoDB URI if using Atlas
mongoose.connect(process.env.MONGO_URI, {
    // useNewUrlParser: true,
    // useUnifiedTopology: true
}).then(() => console.log("MongoDB Connected...."))
    .catch(err => console.log(err));


// DataBase Schema
const contactSchema = new mongoose.Schema({
    name:{type: String, require:true},
    email:{type:String, require:true},
    phone:{type:String, require:true},
    message: {type:String, require:false},
    createdAt: {type:Date, default:Date.now}
});

const Contact = mongoose.model('Contact', contactSchema);


// API Routes
app.get('/api/contacts', async (req, res) => {
    try{
        const contacts = await Contact.find().sort({date: -1});
        res.json(contacts);
    }catch(err){
        res.status(500).json({message:err.message});
    }
});

app.post('/api/contacts', async (req, res) => {
    const {name, email, phone, message} = req.body;
    const newContact = new Contact({
        name, 
        email,
        phone,
        message
    });
    try{
        const savedContact = await newContact.save();
        res.status(201).json(savedContact);
    }catch(err){
        res.status(400).json({message: err.message});
    }
});

app.delete('/api/contact/:id', async (req, res) => {
    try{
        await Contact.findbyIdAndDelete(req.params.id);
        res.json({message: 'Contact deleted'});
    }catch(err){
        res.status(500).json({message: err.message});
    }
});

app.listen(PORT, () => console.log(`Server running on PORT ${PORT}`));



