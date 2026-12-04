const db = require("../config/db");
const bcrypt = require("bcryptjs");

// ==========================================
// 1. Create Employee
// ==========================================
const createEmployee = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            phone,
            joining_date
        } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        const [existingUser] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [email.trim()]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            const [userResult] = await connection.query(
                `INSERT INTO users (name, email, password, role)
                 VALUES (?, ?, ?, 'STAFF')`,
                [name.trim(), email.trim(), hashedPassword]
            );

            const [employeeResult] = await connection.query(
                `INSERT INTO employees (user_id, phone, joining_date)
                 VALUES (?, ?, ?)`,
                [
                    userResult.insertId,
                    phone || null,
                    joining_date || null
                ]
            );

            await connection.commit();

            return res.status(201).json({
                success: true,
                message: "Employee created successfully",
                employeeId: employeeResult.insertId,
                userId: userResult.insertId
            });

        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }

    } catch (error) {
        console.error("Create employee error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create employee"
        });
    }
};


// ==========================================
// 2. Get All Employees
// ==========================================
const getAllEmployees = async (req, res) => {
    try {
        const [employees] = await db.query(
            `SELECT
                e.id AS employee_id,
                u.id AS user_id,
                u.name,
                u.email,
                e.phone,
                e.joining_date,
                e.daily_call_target,
                u.status,
                u.created_at
             FROM employees e
             JOIN users u ON e.user_id = u.id
             WHERE u.role = 'STAFF'
             ORDER BY e.id DESC`
        );

        return res.status(200).json({
            success: true,
            count: employees.length,
            employees
        });

    } catch (error) {
        console.error("Get employees error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch employees"
        });
    }
};


// ==========================================
// 3. Update Employee Details
// ==========================================
const updateEmployee = async (req, res) => {
    try {
        const { employee_id } = req.params;

        const {
            name,
            email,
            phone,
            joining_date,
            daily_call_target
        } = req.body;

        // Check employee exists
        const [employees] = await db.query(
            `SELECT e.id, e.user_id
             FROM employees e
             JOIN users u ON e.user_id = u.id
             WHERE e.id = ? AND u.role = 'STAFF'`,
            [employee_id]
        );

        if (employees.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        const employee = employees[0];

        // Check whether at least one field is provided
        if (
            name === undefined &&
            email === undefined &&
            phone === undefined &&
            joining_date === undefined &&
            daily_call_target === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one field to update"
            });
        }

        if (name !== undefined && !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Employee name cannot be empty"
            });
        }

        if (email !== undefined && !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Email cannot be empty"
            });
        }

        if (daily_call_target !== undefined) {
            const target = Number(daily_call_target);

            if (!Number.isInteger(target) || target <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Daily call target must be a positive integer"
                });
            }
        }

        // Check duplicate email
        if (email !== undefined) {
            const [existingEmail] = await db.query(
                `SELECT id FROM users
                 WHERE email = ? AND id != ?`,
                [email.trim(), employee.user_id]
            );

            if (existingEmail.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: "Email already exists"
                });
            }
        }

        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            if (name !== undefined || email !== undefined) {
                await connection.query(
                    `UPDATE users
                     SET name = COALESCE(?, name),
                         email = COALESCE(?, email)
                     WHERE id = ?`,
                    [
                        name !== undefined ? name.trim() : null,
                        email !== undefined ? email.trim() : null,
                        employee.user_id
                    ]
                );
            }

            await connection.query(
                `UPDATE employees
                 SET phone = COALESCE(?, phone),
                     joining_date = COALESCE(?, joining_date),
                     daily_call_target = COALESCE(?, daily_call_target)
                 WHERE id = ?`,
                [
                    phone !== undefined ? phone : null,
                    joining_date !== undefined ? joining_date : null,
                    daily_call_target !== undefined
                        ? Number(daily_call_target)
                        : null,
                    employee_id
                ]
            );

            await connection.commit();

            return res.status(200).json({
                success: true,
                message: "Employee updated successfully",
                employeeId: Number(employee_id)
            });

        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }

    } catch (error) {
        console.error("Update employee error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update employee"
        });
    }
};

// ==========================================
// 4. Activate / Deactivate Employee
// ==========================================
const updateEmployeeStatus = async (req, res) => {
    try {
        const { employee_id } = req.params;
        const { status } = req.body;

        if (!["ACTIVE", "INACTIVE"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be ACTIVE or INACTIVE"
            });
        }

        const [employees] = await db.query(
            `SELECT e.id, u.id AS user_id
             FROM employees e
             JOIN users u ON e.user_id = u.id
             WHERE e.id = ? AND u.role = 'STAFF'`,
            [employee_id]
        );

        if (employees.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        await db.query(
            "UPDATE users SET status = ? WHERE id = ?",
            [status, employees[0].user_id]
        );

        return res.status(200).json({
            success: true,
            message: `Employee ${status.toLowerCase()} successfully`,
            employeeId: Number(employee_id),
            status
        });

    } catch (error) {
        console.error("Update employee status error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update employee status"
        });
    }
};

module.exports = {
    createEmployee,
    getAllEmployees,
    updateEmployee,
    updateEmployeeStatus
};