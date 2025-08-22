const express = require("express");
const Redis = require("ioredis");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const app = express();
const PORT = 3000;
const SECRET = "mysecretkey"; // JWT secret key (secure in .env normally)

app.use(express.json());
app.use(express.urlencoded({ extended: true })); // form data handle karne ke liye

// Redis Cloud (TLS enabled)
const redis = new Redis({
  host: "host_name",
  port: "port_number",
  username: "user_name",
  password: "your_password",

});

// Check Redis connection
redis.on("connect", () => console.log("Connected to Redis"));
redis.on("error", (err) => console.error(" Redis error:", err));

/* ---------------------- REGISTER FORM ---------------------- */
app.get("/register", (req, res) => {
  res.send(`
    <h2> Register</h2>
    <form method="POST" action="/register">
      <input type="text" name="username" placeholder="Enter username" required /><br><br>
      <input type="password" name="password" placeholder="Enter password" required /><br><br>
      <button type="submit">Register</button>
    </form>
    <br>
    <a href="/login">Already have an account? Login</a>
  `);
});

/* ---------------------- REGISTER API ---------------------- */
app.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    const exists = await redis.hgetall(`user:${username}`);
    if (Object.keys(exists).length > 0) {
      return res.send("User already exists <br><a href='/register'>Try Again</a>");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await redis.hmset(`user:${username}`, {
      username,
      password: hashedPassword
    });

    res.send("User registered successfully <br><a href='/login'>Go to Login</a>");
  } catch (err) {
    res.status(500).send("Error in register: " + err.message);
  }
});

/* ---------------------- LOGIN FORM ---------------------- */
app.get("/login", (req, res) => {
  res.send(`
    <h2>Login</h2>
    <form method="POST" action="/login">
      <input type="text" name="username" placeholder="Enter username" required /><br><br>
      <input type="password" name="password" placeholder="Enter password" required /><br><br>
      <button type="submit">Login</button>
    </form>
    <br>
    <a href="/register">Don’t have an account? Register</a>
  `);
});

/* ---------------------- LOGIN API ---------------------- */
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await redis.hgetall(`user:${username}`);
    if (Object.keys(user).length === 0) {
      return res.send("User not found <br><a href='/login'>Try Again</a>");
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.send("Invalid password <br><a href='/login'>Try Again</a>");
    }

    const token = jwt.sign({ username }, SECRET, { expiresIn: "1h" });

    // Save token in localStorage nahi kar sakte, isliye query param me bhej rahe hain
    res.send(`
      Login successful! <br>
      <a href="/profile?token=${token}">Go to Profile</a>
    `);
  } catch (err) {
    res.status(500).send("Error in login: " + err.message);
  }
});

/* ---------------------- PROFILE ---------------------- */
app.get("/profile", async (req, res) => {
  try {
    const token = req.query.token; // query param se token aa raha hai
    if (!token) return res.send(" Token required. <a href='/login'>Login</a>");

    const decoded = jwt.verify(token, SECRET);
    const user = await redis.hgetall(`user:${decoded.username}`);

    if (Object.keys(user).length === 0) {
      return res.send(" User not found <a href='/register'>Register</a>");
    }

    res.send(`
      <h2> Profile</h2>
      <p><b>Username:</b> ${user.username}</p>
      <br>
      <a href="/login">Logout</a>
    `);
  } catch (err) {
    res.status(401).send("Invalid or expired token <a href='/login'>Login Again</a>");
  }
});

/* ---------------------- DEFAULT ---------------------- */
app.get("/", (req, res) => {
  res.send(`
     Redis Auth Server Running <br>
    <a href="/register">Go to Register</a> | 
    <a href="/login">Go to Login</a>
  `);
});

/* ---------------------- START SERVER ---------------------- */
app.listen(PORT, () => {
  console.log(` Server running at http://localhost:${PORT}`);
});
