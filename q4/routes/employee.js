const express = require("express");
const router = express.Router();
const Employee = require("../models/Employee");
const nodemailer = require("nodemailer");

// Middleware: check if admin logged in
function isLoggedIn(req, res, next) {
    if (req.session.admin) return next();
    res.redirect("/");
}

// Employee List
router.get("/", isLoggedIn, async (req, res) => {
    const employees = await Employee.find();
    res.render("index", { employees });
});

// Show Add Form
router.get("/new", isLoggedIn, (req, res) => {
    res.render("new");
});

// Add Employee
router.post("/new", isLoggedIn, async (req, res) => {
    const { name, email, salary } = req.body;
    const empId = "EMP" + Date.now();
    const password = "EMP" + Date.now(); 

    const emp = new Employee({ empId, name, email, salary, password });
    await emp.save();

    // Send email to employee
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: "yourgmail@gmail.com",   // apna gmail
            pass: "yourapppassword"        // Gmail app password
        }
    });

    const mailOptions = {
        from: "yourgmail@gmail.com",
        to: email,
        subject: "Welcome to ERP System",
        text: `Hello ${name},\n\nYour Employee ID: ${empId}\nPassword: ${password}`
    };

    transporter.sendMail(mailOptions, (err, info) => {
        if (err) console.log(err);
        else console.log("Email sent: " + info.response);
    });

    res.redirect("/employee");
});

// Edit Form
router.get("/edit/:id", isLoggedIn, async (req, res) => {
    const emp = await Employee.findById(req.params.id);
    res.render("edit", { emp });
});

// Update Employee
router.post("/edit/:id", isLoggedIn, async (req, res) => {
    const { name, email, salary } = req.body;
    await Employee.findByIdAndUpdate(req.params.id, { name, email, salary });
    res.redirect("/employee");
});

// Delete Employee
router.get("/delete/:id", isLoggedIn, async (req, res) => {
    await Employee.findByIdAndDelete(req.params.id);
    res.redirect("/employee");
});

module.exports = router;
