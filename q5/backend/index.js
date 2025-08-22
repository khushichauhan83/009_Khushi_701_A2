const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(bodyParser.json());
app.use(cors());

const secret = "jwt_secret";

// Connect MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/employeeDB', { useNewUrlParser:true, useUnifiedTopology:true });

// Employee Schema
const Employee = mongoose.model('Employee', new mongoose.Schema({
  empId: String, name: String, email: String, password: String, salary: Number
}));

// Leave Schema
const Leave = mongoose.model('Leave', new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref:'Employee' },
  date: Date,
  reason: String,
  granted: { type:Boolean, default:false }
}));

// JWT Middleware
const auth = (req,res,next)=>{
  const token = req.headers['authorization'];
  if(!token) return res.status(401).json({message:"No token"});
  jwt.verify(token,secret,(err,decoded)=>{
    if(err) return res.status(403).json({message:"Invalid token"});
    req.empId = decoded.id;
    next();
  });
};

// ===== Serve Frontend =====
app.use(express.static(path.join(__dirname,'frontend')));

// ===== API Routes =====
// Login (Plain Password Compare)
app.post('/api/login', async (req,res)=>{
  const {empId,password} = req.body;
  const emp = await Employee.findOne({empId});
  if(!emp) return res.status(404).json({message:"Employee not found"});

  // Plain text compare (no bcrypt)
  if(password !== emp.password) {
    return res.status(400).json({message:"Wrong password"});
  }

  const token = jwt.sign({id:emp._id}, secret, {expiresIn:'1h'});
  res.json({
    token,
    emp:{
      name: emp.name,
      empId: emp.empId,
      email: emp.email,
      salary: emp.salary
    }
  });
});



// Get profile
app.get('/api/profile', auth, async (req,res)=>{
  const emp = await Employee.findById(req.empId).select('-password');
  res.json(emp);
});

// Apply leave
app.post('/api/leave', auth, async (req,res)=>{
  const {date,reason} = req.body;
  const leave = new Leave({employee:req.empId,date,reason});
  await leave.save();
  res.json({message:"Leave applied"});
});

// List leaves
app.get('/api/leave', auth, async (req,res)=>{
  const leaves = await Leave.find({employee:req.empId});
  res.json(leaves);
});

// ===== Redirect / to login page =====
app.get('/', (req,res)=>{
  res.sendFile(path.join(__dirname,'frontend','login.html'));
});

app.listen(5000,()=>console.log("Server running on http://localhost:5000"));
