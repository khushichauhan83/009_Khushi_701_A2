const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
    secret: "mysecret",
    resave: false,
    saveUninitialized: true
}));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// MongoDB Connection
  mongoose.connect("mongodb://127.0.0.1:27017/employeeDB")
    .then(() => console.log("✅ MongoDB Connected"))
    .catch(err => console.error(err));


// Routes
const employeeRoutes = require("./routes/employee");
app.use("/employee", employeeRoutes);

// Admin Login Routes
app.get("/", (req, res) => {
    res.render("login");
});

app.post("/login", (req, res) => {
    const { empId, password } = req.body;
    if (empId === "admin" && password === "1234") {
        req.session.admin = true;
        res.redirect("/employee");
    } else {
        res.send("Invalid credentials. Try again.");
    }
});

app.get("/logout", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/");
    });
});

// Start Server
app.listen(3000, () => console.log("🚀 Server running on http://localhost:3000"));
