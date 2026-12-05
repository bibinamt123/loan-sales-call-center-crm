require("dotenv").config();

const db = require("../config/db");
const bcrypt = require("bcryptjs");

const createStaff = async () => {
    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        const name = "CRM Staff";
        const email = process.env.STAFF_EMAIL;
        const password = process.env.STAFF_PASSWORD;
        const phone = process.env.STAFF_PHONE || "9876543210";

        if (!email || !password) {
            throw new Error("STAFF_EMAIL and STAFF_PASSWORD must be configured.");
        }

        const [existing] = await connection.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (existing.length > 0) {
            await connection.rollback();
            console.log("Staff account already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const [userResult] = await connection.query(
            `INSERT INTO users (name, email, password, role)
             VALUES (?, ?, ?, 'STAFF')`,
            [name, email, hashedPassword]
        );

        const userId = userResult.insertId;

        await connection.query(
            `INSERT INTO employees (user_id, phone, joining_date)
             VALUES (?, ?, CURDATE())`,
            [userId, phone]
        );

        await connection.commit();

        console.log("Staff account created successfully!");

    } catch (error) {
        if (connection) await connection.rollback();
        console.error("Staff creation failed:", error);
    } finally {
        if (connection) connection.release();
        await db.end();
    }
};

createStaff();