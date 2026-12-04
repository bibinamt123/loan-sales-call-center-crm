require("dotenv").config();

const db = require("../config/db");
const bcrypt = require("bcryptjs");

const createAdmin = async () => {
    try {
        const name = "CRM Admin";
        const email = "admin@loancrm.com";
        const password = "Admin@123";

        const [existing] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (existing.length > 0) {
            console.log("Admin account already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.query(
            `INSERT INTO users (name, email, password, role)
             VALUES (?, ?, ?, 'ADMIN')`,
            [name, email, hashedPassword]
        );

        console.log("Admin account created successfully!");

    } catch (error) {
        console.error("Admin creation failed:", error);
    } finally {
        await db.end();
    }
};

createAdmin();