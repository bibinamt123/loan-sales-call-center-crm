
const db = require("../config/db");
const fs = require("fs");
const csv = require("csv-parser");
const path = require("path");


// ==========================================
// 1. Create Customer (Admin)
// ==========================================
const createCustomer = async (req, res) => {
    try {
        const { name, phone, email, address } = req.body;

        if (!name || !phone) {
            return res.status(400).json({
                success: false,
                message: "Customer name and phone are required"
            });
        }

        const [result] = await db.query(
            `INSERT INTO customers (name, phone, email, address)
             VALUES (?, ?, ?, ?)`,
            [name, phone, email || null, address || null]
        );

        res.status(201).json({
            success: true,
            message: "Customer created successfully",
            customerId: result.insertId
        });

    } catch (error) {
        console.error("Customer creation error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create customer"
        });
    }
};


// ==========================================
// 2. Create Loan Lead (Admin)
// ==========================================
const createLead = async (req, res) => {
    try {
        const {
            customer_id,
            source,
            loan_type,
            loan_amount
        } = req.body;

        if (!customer_id || !loan_type) {
            return res.status(400).json({
                success: false,
                message: "Customer ID and loan type are required"
            });
        }

        const amount = Number(loan_amount);

        if (
            loan_amount !== undefined &&
            loan_amount !== null &&
            loan_amount !== "" &&
            (!Number.isFinite(amount) || amount <= 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Loan amount must be greater than zero"
            });
        }

        const [customers] = await db.query(
            "SELECT id FROM customers WHERE id = ?",
            [customer_id]
        );

        if (customers.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        const [result] = await db.query(
            `INSERT INTO leads
             (customer_id, source, loan_type, loan_amount)
             VALUES (?, ?, ?, ?)`,
            [
                customer_id,
                source || null,
                loan_type,
                loan_amount ? amount : null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Loan lead created successfully",
            leadId: result.insertId
        });

    } catch (error) {
        console.error("Lead creation error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create loan lead"
        });
    }
};


// ==========================================
// 3. Get All Leads (Admin)
// ==========================================
const getAllLeads = async (req, res) => {
    try {
        const [leads] = await db.query(`
            SELECT
                l.id AS lead_id,
                l.source,
                l.loan_type,
                l.loan_amount,
                l.status,
                l.created_at,
                c.id AS customer_id,
                c.name AS customer_name,
                c.phone,
                c.email,
                c.address
            FROM leads l
            INNER JOIN customers c ON l.customer_id = c.id
            ORDER BY l.created_at DESC
        `);

        res.json({
            success: true,
            count: leads.length,
            leads
        });

    } catch (error) {
        console.error("Get leads error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch leads"
        });
    }
};


// ==========================================
// 4. Assign Lead to Employee (Admin)
// ==========================================
const assignLead = async (req, res) => {
    let connection;

    try {
        const { lead_id, employee_id } = req.body;

        if (
            !Number.isInteger(Number(lead_id)) ||
            !Number.isInteger(Number(employee_id)) ||
            Number(lead_id) <= 0 ||
            Number(employee_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid lead ID and employee ID are required"
            });
        }

        connection = await db.getConnection();

        await connection.beginTransaction();

        // Check whether lead exists
        const [leads] = await connection.query(
            "SELECT id FROM leads WHERE id = ? FOR UPDATE",
            [lead_id]
        );

        if (leads.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Lead not found"
            });
        }

        // Check whether employee exists and is active
        const [employees] = await connection.query(
            `SELECT e.id
             FROM employees e
             JOIN users u ON e.user_id = u.id
             WHERE e.id = ?
             AND u.role = 'STAFF'
             AND u.status = 'ACTIVE'`,
            [employee_id]
        );

        if (employees.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Active staff employee not found"
            });
        }

        // Check whether the lead is already assigned
        const [existing] = await connection.query(
            "SELECT id FROM lead_assignments WHERE lead_id = ?",
            [lead_id]
        );

        if (existing.length > 0) {

            // Reassign existing lead
            await connection.query(
                `UPDATE lead_assignments
                 SET employee_id = ?,
                     assigned_by = ?,
                     assigned_date = CURDATE()
                 WHERE lead_id = ?`,
                [employee_id, req.user.id, lead_id]
            );

        } else {

            // Create new assignment
            await connection.query(
                `INSERT INTO lead_assignments
                 (lead_id, employee_id, assigned_by, assigned_date)
                 VALUES (?, ?, ?, CURDATE())`,
                [lead_id, employee_id, req.user.id]
            );
        }

        await connection.commit();

        res.status(200).json({
            success: true,
            message: "Lead assigned successfully",
            lead_id: Number(lead_id),
            employee_id: Number(employee_id)
        });

    } catch (error) {

        if (connection) {
            await connection.rollback();
        }

        console.error("Lead assignment error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to assign lead"
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


// ==========================================
// 5. Get My Assigned Leads (Staff)
// ==========================================
const getMyAssignedLeads = async (req, res) => {
    try {
        const employeeId = req.user.employeeId;

        if (!employeeId) {
            return res.status(403).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const [leads] = await db.query(
            `SELECT
                l.id AS lead_id,
                l.loan_type,
                l.loan_amount,
                l.status,
                l.source,
                c.id AS customer_id,
                c.name AS customer_name,
                c.phone,
                c.email,
                la.assigned_date
             FROM lead_assignments la
             JOIN leads l ON la.lead_id = l.id
             JOIN customers c ON l.customer_id = c.id
             WHERE la.employee_id = ?
             ORDER BY la.assigned_date DESC`,
            [employeeId]
        );

        res.json({
            success: true,
            count: leads.length,
            leads
        });

    } catch (error) {
        console.error("Assigned leads error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch assigned leads"
        });
    }
};


// ==========================================
// 6. Record Call (Staff)
// ==========================================
const recordCall = async (req, res) => {
    let connection;

    try {
        const employeeId = req.user.employeeId;
        const { lead_id, call_status, remarks } = req.body;

        const allowedStatuses = [
            "CONNECTED",
            "NO_ANSWER",
            "BUSY",
            "INTERESTED",
            "NOT_INTERESTED",
            "CALLBACK"
        ];

        if (!employeeId) {
            return res.status(403).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        if (!Number.isInteger(Number(lead_id)) || Number(lead_id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid lead ID is required"
            });
        }

        const status = String(call_status || "").toUpperCase();

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid call status"
            });
        }

        // Verify that this lead belongs to the logged-in employee
        const [assignments] = await db.query(
            `SELECT id
             FROM lead_assignments
             WHERE lead_id = ? AND employee_id = ?`,
            [lead_id, employeeId]
        );

        if (assignments.length === 0) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned to this lead"
            });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        // Save call details
        const [result] = await connection.query(
            `INSERT INTO call_logs
             (lead_id, employee_id, call_status, remarks)
             VALUES (?, ?, ?, ?)`,
            [lead_id, employeeId, status, remarks || null]
        );

        // Update lead status for important outcomes
        let leadStatus = null;

        if (status === "INTERESTED") {
            leadStatus = "INTERESTED";
        } else if (status === "NOT_INTERESTED") {
            leadStatus = "NOT_INTERESTED";
        } else if (status === "CALLBACK") {
            leadStatus = "FOLLOW_UP";
        }

        if (leadStatus) {
            await connection.query(
                "UPDATE leads SET status = ? WHERE id = ?",
                [leadStatus, lead_id]
            );
        }

        await connection.commit();

        res.status(201).json({
            success: true,
            message: "Call recorded successfully",
            callId: result.insertId,
            lead_id: Number(lead_id),
            call_status: status
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("Record call error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to record call"
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


// ==========================================
// 7. Get Daily Call Summary (Staff)
// ==========================================
const getMyCallSummary = async (req, res) => {
    try {
        const employeeId = req.user.employeeId;

        if (!employeeId) {
            return res.status(403).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const [rows] = await db.query(
            `SELECT
                e.daily_call_target,
                COUNT(cl.id) AS calls_made
             FROM employees e
             LEFT JOIN call_logs cl
                ON cl.employee_id = e.id
                AND DATE(cl.call_date) = CURDATE()
             WHERE e.id = ?
             GROUP BY e.id, e.daily_call_target`,
            [employeeId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        const target = Number(rows[0].daily_call_target);
        const callsMade = Number(rows[0].calls_made);
        const remaining = Math.max(target - callsMade, 0);
        const percentage = target > 0
            ? Math.round((callsMade / target) * 100)
            : 0;

        res.json({
            success: true,
            daily_target: target,
            calls_made: callsMade,
            calls_remaining: remaining,
            completion_percentage: percentage
        });

    } catch (error) {
        console.error("Call summary error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch daily call summary"
        });
    }
};


 // ==========================================
 // 8. Schedule Follow-up (Staff)
 // ==========================================
const scheduleFollowUp = async (req, res) => {
    try {
        const employeeId = req.user.employeeId;
        const { lead_id, follow_up_date, notes } = req.body;

        if (!employeeId) {
            return res.status(403).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        if (
            !Number.isInteger(Number(lead_id)) ||
            Number(lead_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid lead ID is required"
            });
        }

        if (!follow_up_date || !Number.isFinite(Date.parse(follow_up_date))) {
            return res.status(400).json({
                success: false,
                message: "Valid follow-up date is required"
            });
        }

        if (new Date(follow_up_date).getTime() <= Date.now()) {
            return res.status(400).json({
                success: false,
                message: "Follow-up date must be in the future"
            });
        }

        // Check whether lead is assigned to this employee
        const [assignments] = await db.query(
            `SELECT id
             FROM lead_assignments
             WHERE lead_id = ? AND employee_id = ?`,
            [lead_id, employeeId]
        );

        if (assignments.length === 0) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned to this lead"
            });
        }

        const [result] = await db.query(
            `INSERT INTO follow_ups
             (lead_id, employee_id, follow_up_date, notes)
             VALUES (?, ?, ?, ?)`,
            [
                lead_id,
                employeeId,
                new Date(follow_up_date),
                notes || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Follow-up scheduled successfully",
            followUpId: result.insertId,
            lead_id: Number(lead_id)
        });

    } catch (error) {
        console.error("Schedule follow-up error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to schedule follow-up"
        });
    }
};


// ==========================================
// 9. Get My Follow-ups (Staff)
// ==========================================
const getMyFollowUps = async (req, res) => {
    try {
        const employeeId = req.user.employeeId;

        if (!employeeId) {
            return res.status(403).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const [followUps] = await db.query(
            `SELECT
                f.id AS follow_up_id,
                f.lead_id,
                f.follow_up_date,
                f.notes,
                f.status,
                c.name AS customer_name,
                c.phone,
                l.loan_type
             FROM follow_ups f
             JOIN leads l ON f.lead_id = l.id
             JOIN customers c ON l.customer_id = c.id
             WHERE f.employee_id = ?
             ORDER BY f.follow_up_date ASC`,
            [employeeId]
        );

        res.json({
            success: true,
            count: followUps.length,
            followUps
        });

    } catch (error) {
        console.error("Get follow-ups error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch follow-ups"
        });
    }
};


// ==========================================
// 10. Update Follow-up Status (Staff)
// ==========================================
const updateFollowUpStatus = async (req, res) => {
    try {
        const employeeId = req.user.employeeId;
        const { follow_up_id } = req.params;
        const { status } = req.body;

        if (!employeeId) {
            return res.status(403).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        if (
            !Number.isInteger(Number(follow_up_id)) ||
            Number(follow_up_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid follow-up ID is required"
            });
        }

        const allowedStatuses = ["COMPLETED", "CANCELLED"];
        const newStatus = String(status || "").toUpperCase();

        if (!allowedStatuses.includes(newStatus)) {
            return res.status(400).json({
                success: false,
                message: "Status must be COMPLETED or CANCELLED"
            });
        }

        const [result] = await db.query(
            `UPDATE follow_ups
             SET status = ?
             WHERE id = ?
             AND employee_id = ?
             AND status = 'PENDING'`,
            [newStatus, follow_up_id, employeeId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Pending follow-up not found"
            });
        }

        res.json({
            success: true,
            message: "Follow-up status updated successfully",
            follow_up_id: Number(follow_up_id),
            status: newStatus
        });

    } catch (error) {
        console.error("Update follow-up error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update follow-up status"
        });
    }
};



// ==========================================
// Upload Customer Document (Staff)
// ==========================================
const uploadCustomerDocument = async (req, res) => {
    try {
        const employeeId = req.user.employeeId;
        const { lead_id, document_type } = req.body;

        const allowedTypes = [
            "ID_PROOF",
            "ADDRESS_PROOF",
            "INCOME_PROOF",
            "BANK_STATEMENT",
            "OTHER"
        ];

        if (!employeeId) {
            return res.status(403).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        if (
            !lead_id ||
            !Number.isInteger(Number(lead_id)) ||
            Number(lead_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid lead ID is required"
            });
        }

        if (!allowedTypes.includes(document_type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid document type"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a document"
            });
        }

        // Check whether this lead belongs to the staff member
        const [assignments] = await db.query(
            `SELECT id
             FROM lead_assignments
             WHERE lead_id = ? AND employee_id = ?`,
            [lead_id, employeeId]
        );

        if (assignments.length === 0) {
            fs.unlink(req.file.path, () => {});

            return res.status(403).json({
                success: false,
                message: "You are not assigned to this lead"
            });
        }

        // Save document information in MySQL
        const [result] = await db.query(
            `INSERT INTO customer_documents (
                lead_id,
                employee_id,
                document_type,
                original_name,
                stored_name,
                file_path,
                mime_type,
                file_size
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                Number(lead_id),
                employeeId,
                document_type,
                req.file.originalname,
                req.file.filename,
                req.file.path,
                req.file.mimetype,
                req.file.size
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Customer document uploaded successfully",
            documentId: result.insertId,
            status: "PENDING"
        });

    } catch (error) {
        if (req.file) {
            fs.unlink(req.file.path, () => {});
        }

        console.error("Document upload error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to upload document"
        });
    }
};


// ==========================================
// Staff Views Their Uploaded Documents
// ==========================================
const getMyDocuments = async (req, res) => {
    try {
        const employeeId = req.user.employeeId;

        const [documents] = await db.query(
            `SELECT
                d.id AS document_id,
                d.lead_id,
                d.document_type,
                d.original_name,
                d.file_size,
                d.status,
                d.verification_remarks,
                d.uploaded_at,
                d.verified_at,
                c.name AS customer_name
             FROM customer_documents d
             JOIN leads l ON d.lead_id = l.id
             JOIN customers c ON l.customer_id = c.id
             WHERE d.employee_id = ?
             ORDER BY d.uploaded_at DESC`,
            [employeeId]
        );

        return res.status(200).json({
            success: true,
            count: documents.length,
            documents
        });

    } catch (error) {
        console.error("Get my documents error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch documents"
        });
    }
};


// ==========================================
// Admin Views All Customer Documents
// ==========================================
const getAllDocuments = async (req, res) => {
    try {
        const [documents] = await db.query(
            `SELECT
                d.id AS document_id,
                d.lead_id,
                d.employee_id,
                d.document_type,
                d.original_name,
                d.file_size,
                d.status,
                d.verification_remarks,
                d.uploaded_at,
                d.verified_at,
                c.name AS customer_name,
                c.phone,
                u.name AS uploaded_by
             FROM customer_documents d
             JOIN leads l ON d.lead_id = l.id
             JOIN customers c ON l.customer_id = c.id
             JOIN employees e ON d.employee_id = e.id
             JOIN users u ON e.user_id = u.id
             ORDER BY d.uploaded_at DESC`
        );

        return res.status(200).json({
            success: true,
            count: documents.length,
            documents
        });

    } catch (error) {
        console.error("Get all documents error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch customer documents"
        });
    }
};


// ==========================================
// Admin Verifies or Rejects Customer Document
// ==========================================
const verifyCustomerDocument = async (req, res) => {
    try {
        const documentId = Number(req.params.document_id);

        const { status, verification_remarks } = req.body;

        const newStatus = String(status || "").toUpperCase();

        // Validate document ID
        if (!Number.isInteger(documentId) || documentId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid document ID is required"
            });
        }

        // Validate status
        if (!["VERIFIED", "REJECTED"].includes(newStatus)) {
            return res.status(400).json({
                success: false,
                message: "Status must be VERIFIED or REJECTED"
            });
        }

        // Rejection requires a reason
        if (
            newStatus === "REJECTED" &&
            !String(verification_remarks || "").trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a rejection reason"
            });
        }

        // Update document verification
        const [result] = await db.query(
            `UPDATE customer_documents
             SET
                status = ?,
                verification_remarks = ?,
                verified_by = ?,
                verified_at = NOW()
             WHERE id = ?
             AND status = 'PENDING'`,
            [
                newStatus,
                verification_remarks || null,
                req.user.id,
                documentId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Pending document not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: `Document ${newStatus.toLowerCase()} successfully`,
            document_id: documentId,
            status: newStatus
        });

    } catch (error) {
        console.error("Document verification error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to verify document"
        });
    }
};

const bulkUploadLeads = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: "Please upload a CSV file"
        });
    }

    const filePath = req.file.path;
    const rows = [];

    try {
        await new Promise((resolve, reject) => {
            fs.createReadStream(filePath)
                .pipe(csv())
                .on("data", (row) => rows.push(row))
                .on("end", resolve)
                .on("error", reject);
        });

        if (rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: "CSV file is empty"
            });
        }

        const connection = await db.getConnection();

        let importedCount = 0;

        try {
            await connection.beginTransaction();

            for (const row of rows) {
                const {
                    name,
                    phone,
                    email,
                    address,
                    source,
                    loan_type,
                    loan_amount
                } = row;

                if (!name || !phone || !loan_type) {
                    throw new Error(
                        "CSV must contain name, phone and loan_type for every row"
                    );
                }

                const [customerResult] = await connection.query(
                    `INSERT INTO customers
                    (name, phone, email, address)
                    VALUES (?, ?, ?, ?)`,
                    [
                        name.trim(),
                        phone.trim(),
                        email || null,
                        address || null
                    ]
                );

                await connection.query(
                    `INSERT INTO leads
                    (customer_id, source, loan_type, loan_amount)
                    VALUES (?, ?, ?, ?)`,
                    [
                        customerResult.insertId,
                        source || "CSV Upload",
                        loan_type.trim(),
                        loan_amount || null
                    ]
                );

                importedCount++;
            }

            await connection.commit();

            return res.status(201).json({
                success: true,
                message: "Leads imported successfully",
                importedCount
            });

        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }

    } catch (error) {
        console.error("Bulk lead upload error:", error);

        return res.status(400).json({
            success: false,
            message: error.message || "Failed to import leads"
        });

    } finally {
        fs.unlink(filePath, () => {});
    }
};


const getAllFollowUps = async (req, res) => {
    try {
        const [followUps] = await db.query(`
            SELECT
                f.id AS follow_up_id,
                f.lead_id,
                f.employee_id,
                f.follow_up_date,
                f.notes,
                f.status,

                c.name AS customer_name,
                c.phone AS customer_phone,

                u.name AS employee_name,

                l.loan_type,
                l.loan_amount

            FROM follow_ups f

            JOIN leads l ON f.lead_id = l.id
            JOIN customers c ON l.customer_id = c.id
            JOIN employees e ON f.employee_id = e.id
            JOIN users u ON e.user_id = u.id

            ORDER BY f.follow_up_date ASC
        `);

        return res.status(200).json({
            success: true,
            count: followUps.length,
            followUps
        });

    } catch (error) {
        console.error("Get all follow-ups error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch follow-ups"
        });
    }
};




const getMyPerformance = async (req, res) => {
    try {
        const employeeId = req.user.employeeId;

        const [[employee]] = await db.query(`
            SELECT
                e.id AS employee_id,
                u.name AS employee_name,
                e.daily_call_target
            FROM employees e
            JOIN users u ON e.user_id = u.id
            WHERE e.id = ?
        `, [employeeId]);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        const [[calls]] = await db.query(`
            SELECT
                COUNT(*) AS calls_made,
                SUM(call_status = 'INTERESTED') AS interested_calls,
                SUM(call_status = 'NOT_INTERESTED') AS not_interested_calls
            FROM call_logs
            WHERE employee_id = ?
            AND DATE(call_date) = CURDATE()
        `, [employeeId]);

        const [[leads]] = await db.query(`
            SELECT COUNT(DISTINCT lead_id) AS total_assigned_leads
            FROM lead_assignments
            WHERE employee_id = ?
            AND assigned_date = CURDATE()
        `, [employeeId]);

        const [[followUps]] = await db.query(`
            SELECT COUNT(*) AS completed_followups
            FROM follow_ups
            WHERE employee_id = ?
            AND status = 'COMPLETED'
            AND DATE(follow_up_date) = CURDATE()
        `, [employeeId]);

        const callsMade = Number(calls.calls_made || 0);
        const target = employee.daily_call_target;

        return res.status(200).json({
            success: true,
            performance: {
                employee_name: employee.employee_name,
                daily_call_target: target,
                calls_made: callsMade,
                calls_remaining: Math.max(target - callsMade, 0),
                completion_percentage: Math.round(
                    (callsMade / target) * 100
                ),
                interested_calls: Number(calls.interested_calls || 0),
                not_interested_calls: Number(calls.not_interested_calls || 0),
                total_assigned_leads: Number(leads.total_assigned_leads || 0),
                completed_followups: Number(followUps.completed_followups || 0)
            }
        });

    } catch (error) {
        console.error("My performance error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch performance"
        });
    }
};



// ==========================================
// EXPORT ALL CONTROLLER FUNCTIONS
// Keep this block at the bottom!
// ==========================================

module.exports = {
    // Customer and Lead
    createCustomer,
    createLead,
    getAllLeads,
    assignLead,

    // Staff Lead Management
    getMyAssignedLeads,
    recordCall,
    getMyCallSummary,

    // Follow-up Management
    scheduleFollowUp,
    getMyFollowUps,
    updateFollowUpStatus,

    // Document Management
    uploadCustomerDocument,
    getMyDocuments,
    getAllDocuments,
    verifyCustomerDocument,
    bulkUploadLeads,
    getAllFollowUps,
    getMyPerformance
};
