const express = require("express");
const multer = require("multer");
const path = require("path");
const { body, validationResult } = require("express-validator");

const app = express();

// setup ejs
app.set("view engine", "ejs");

// static folder to see uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(express.urlencoded({ extended: true }));

// multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "_")),
});
const upload = multer({ storage });

// form route
app.get("/", (req, res) => {
  res.render("form", { errors: {}, old: {} });
});

// handle submit
app.post(
  "/register",
  upload.fields([
    { name: "profilePic", maxCount: 1 },
    { name: "otherPics", maxCount: 5 },
  ]),
  [
    body("username").notEmpty().withMessage("Username required"),
    body("email").isEmail().withMessage("Valid email required"),
    body("password").isLength({ min: 6 }).withMessage("Min 6 char password"),
    body("confirmPassword")
      .custom((v, { req }) => v === req.body.password)
      .withMessage("Passwords must match"),
    body("gender").notEmpty().withMessage("Gender required"),
    body("hobbies").notEmpty().withMessage("Select at least one hobby"),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty() || !req.files.profilePic) {
      let errObj = {};
      errors.array().forEach((e) => (errObj[e.path] = e.msg));
      if (!req.files.profilePic) errObj.profilePic = "Profile pic required";
      return res.render("form", { errors: errObj, old: req.body });
    }

    const data = {
      username: req.body.username,
      email: req.body.email,
      gender: req.body.gender,
      hobbies: Array.isArray(req.body.hobbies)
        ? req.body.hobbies
        : [req.body.hobbies],
      profilePic: req.files.profilePic[0],
      otherPics: req.files.otherPics || [],
    };
    res.render("result", { data });
  }
);

// download route
app.get("/download/:filename", (req, res) => {
  const file = path.join(__dirname, "uploads", req.params.filename);
  res.download(file);
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
