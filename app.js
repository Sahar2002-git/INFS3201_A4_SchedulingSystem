const express = require("express");
const { engine } = require("express-handlebars");
const { MongoClient } = require("mongodb");
const cookieParser = require("cookie-parser");

const employeePersistence = require("./persistence/employeePersistence");

const auth = require("./middleware/auth");
const securityLog = require("./middleware/securityLog");

const app = express();

// Disable layouts (assignment requirement)
app.engine("handlebars", engine({ defaultLayout: false }));
app.set("view engine", "handlebars");
app.set("views", "./views");

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ===== MongoDB =====
const uri = "mongodb+srv://sahartahir2002_db_user:abc12345@cluster0.6wsyzfc.mongodb.net/infs3201_winter2026?retryWrites=true&w=majority";
const client = new MongoClient(uri);

let db;

/**
 * Connect database and start server
 */
async function start() {
    await client.connect();
    db = client.db("infs3201_winter2026");

    // give db to persistence layer
    employeePersistence.setDB(db);

    console.log("Connected to MongoDB");

    app.listen(3000, () =>
        console.log("Server running → http://localhost:3000")
    );
}

// ================= MIDDLEWARE =================

// required security logging middleware
app.use(securityLog);

// ================= LOGIN ROUTES =================

// login page
app.get("/login", (req, res) => {
    res.send("Login page placeholder");
});

// login handler (basic version for assignment)
app.post("/login", async (req, res) => {

    const username = req.body.username;
    const password = req.body.password;

    const user = await db.collection("users").findOne({
        username: username,
        password: password
    });

    if (!user) {
        return res.redirect("/login?msg=Invalid login");
    }

    // create session cookie (5 min expiry)
    res.cookie("sessionId", username, {
        maxAge: 300000
    });

    res.redirect("/");
});

// logout route
app.get("/logout", (req, res) => {

    res.clearCookie("sessionId");

    res.redirect("/login");
});

// protect everything else AFTER login routes
app.use("/", auth);


// ================= EMPLOYEE ROUTES =================

// Landing page - employee list
app.get("/", async (req, res) => {

    const employees = await employeePersistence.getAllEmployees();

    res.render("employees", { employees });
});


// Employee details
app.get("/employee/:id", async (req, res) => {

    const emp = await employeePersistence.getEmployeeById(req.params.id);

    if (!emp) return res.send("Employee not found");

    res.render("details", { emp });
});


// Edit page
app.get("/employee/:id/edit", async (req, res) => {

    const emp = await employeePersistence.getEmployeeById(req.params.id);

    if (!emp) return res.send("Employee not found");

    res.render("edit", { emp });
});


// Handle edit submission (SERVER VALIDATION + PRG)
app.post("/employee/:id/edit", async (req, res) => {

    let name = req.body.name ? req.body.name.trim() : "";
    let phone = req.body.phone ? req.body.phone.trim() : "";

    if (name.length === 0)
        return res.send("Name must not be empty");

    if (!/^\d{4}-\d{4}$/.test(phone))
        return res.send("Phone must be in format ####-####");

    await employeePersistence.updateEmployee(
        req.params.id,
        name,
        phone
    );

    res.redirect("/");
});

start();