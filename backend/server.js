
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const db = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const testRoutes = require("./routes/testRoutes");
const leadRoutes = require("./routes/leadRoutes");
const bankRoutes = require("./routes/bankRoutes");
const loanSchemeRoutes = require("./routes/loanSchemeRoutes");
const loanApplicationRoutes = require("./routes/loanApplicationRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const userRoutes = require("./routes/userRoutes");


require("dotenv").config();

const app = express();

// Middleware
app.use(helmet());

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Test API
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Loan CRM Backend is running!"
    });
});

// Server
const PORT = process.env.PORT || 5000;

app.get("/api/test-db", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT 1 AS result");

        res.json({
            success: true,
            message: "MySQL connected successfully",
            data: rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

app.use("/api/auth", authRoutes);
app.use("/api", testRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/banks", bankRoutes);
app.use("/api/loan-schemes", loanSchemeRoutes);
app.use("/api/loan-applications", loanApplicationRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/users", userRoutes);


app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});
