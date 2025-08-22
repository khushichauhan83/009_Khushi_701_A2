const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const employeeSchema = new mongoose.Schema({
    empId: { type: String, unique: true },
    name: String,
    email: String,
    salary: Number,
    password: String
});

// Encrypt password before save
// employeeSchema.pre("save", async function(next){
//     if(this.isModified("password")){
//         this.password = await bcrypt.hash(this.password, 10);
//     }
//     next();
// });

module.exports = mongoose.model("Employee", employeeSchema);
