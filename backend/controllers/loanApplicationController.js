const db = require("../config/db");
const crypto = require("crypto");

// ==========================================
// Staff: Submit Loan Application
// ==========================================
const createLoanApplication = async (req, res) => {
    try {
        const {
            lead_id,
            scheme_id,
            requested_amount,
            tenure_months,
            remarks
        } = req.body;

        const employeeId = req.user.employeeId;

        // Validate required fields
        if (
            !lead_id ||
            !scheme_id ||
            requested_amount == null ||
            tenure_months == null
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required application details"
            });
        }

        const leadId = Number(lead_id);
        const schemeId = Number(scheme_id);
        const amount = Number(requested_amount);
        const tenure = Number(tenure_months);

        if (
            !Number.isInteger(leadId) ||
            leadId <= 0 ||
            !Number.isInteger(schemeId) ||
            schemeId <= 0 ||
            !Number.isFinite(amount) ||
            amount <= 0 ||
            !Number.isInteger(tenure) ||
            tenure <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid lead, scheme, amount or tenure"
            });
        }

        // Check whether this lead is assigned to the logged-in staff
        const [assignedLeads] = await db.query(
            `SELECT l.id, l.status
             FROM leads l
             JOIN lead_assignments la ON la.lead_id = l.id
             WHERE l.id = ?
             AND la.employee_id = ?`,
            [leadId, employeeId]
        );

        if (assignedLeads.length === 0) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned to this lead"
            });
        }

        // Only interested leads can proceed
        if (assignedLeads[0].status !== "INTERESTED") {
            return res.status(400).json({
                success: false,
                message: "Loan application can only be created for interested leads"
            });
        }

        // Check loan scheme and amount/tenure eligibility
        const [schemes] = await db.query(
            `SELECT *
             FROM loan_schemes
             WHERE id = ?
             AND status = 'ACTIVE'`,
            [schemeId]
        );

        if (schemes.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Active loan scheme not found"
            });
        }

        const scheme = schemes[0];

        if (
            amount < Number(scheme.min_loan_amount) ||
            amount > Number(scheme.max_loan_amount)
        ) {
            return res.status(400).json({
                success: false,
                message: "Requested amount is outside the scheme limits"
            });
        }

        if (
            (scheme.min_tenure_months &&
                tenure < scheme.min_tenure_months) ||
            (scheme.max_tenure_months &&
                tenure > scheme.max_tenure_months)
        ) {
            return res.status(400).json({
                success: false,
                message: "Requested tenure is outside the scheme limits"
            });
        }

        // Generate application number
        const applicationNumber =
            "LAPP-" + Date.now() + "-" +
            crypto.randomBytes(3).toString("hex").toUpperCase();

        const [result] = await db.query(
            `INSERT INTO loan_applications (
                lead_id,
                scheme_id,
                employee_id,
                application_number,
                requested_amount,
                tenure_months,
                remarks
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                leadId,
                schemeId,
                employeeId,
                applicationNumber,
                amount,
                tenure,
                remarks || null
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Loan application submitted successfully",
            applicationId: result.insertId,
            applicationNumber
        });

    } catch (error) {
        console.error("Create loan application error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to submit loan application"
        });
    }
};

// ==========================================
// Admin: Get All Loan Applications
// ==========================================
const getAllLoanApplications = async (req, res) => {
    try {
        const [applications] = await db.query(
            `SELECT
                la.*,
                c.name AS customer_name,
                c.phone AS customer_phone,
                b.bank_name,
                ls.scheme_name,
                u.name AS employee_name
             FROM loan_applications la
             JOIN leads l ON la.lead_id = l.id
             JOIN customers c ON l.customer_id = c.id
             JOIN loan_schemes ls ON la.scheme_id = ls.id
             JOIN banks b ON ls.bank_id = b.id
             JOIN employees e ON la.employee_id = e.id
             JOIN users u ON e.user_id = u.id
             ORDER BY la.submitted_at DESC`
        );

        return res.status(200).json({
            success: true,
            count: applications.length,
            applications
        });

    } catch (error) {
        console.error("Get loan applications error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch loan applications"
        });
    }
};


// ==========================================
// Admin: Update Loan Application Status
// ==========================================
const updateLoanApplicationStatus = async (req, res) => {
    try {
        const { application_id } = req.params;
        const {
            status,
            bank_reference_number,
            remarks
        } = req.body;

        const allowedStatuses = [
            "UNDER_REVIEW",
            "DOCUMENTS_PENDING",
            "APPROVED",
            "REJECTED",
            "DISBURSED",
            "CLOSED"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application status"
            });
        }

        const [applications] = await db.query(
            "SELECT * FROM loan_applications WHERE id = ?",
            [application_id]
        );

        if (applications.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Loan application not found"
            });
        }

        const currentStatus = applications[0].status;

        const allowedTransitions = {
            SUBMITTED: ["UNDER_REVIEW", "DOCUMENTS_PENDING", "REJECTED"],
            UNDER_REVIEW: ["DOCUMENTS_PENDING", "APPROVED", "REJECTED"],
            DOCUMENTS_PENDING: ["UNDER_REVIEW", "REJECTED"],
            APPROVED: ["DISBURSED", "CLOSED"],
            REJECTED: [],
            DISBURSED: ["CLOSED"],
            CLOSED: []
        };

        if (!allowedTransitions[currentStatus].includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot change status from ${currentStatus} to ${status}`
            });
        }

        if (
            status === "DISBURSED" &&
            currentStatus !== "APPROVED"
        ) {
            return res.status(400).json({
                success: false,
                message: "Only approved applications can be disbursed"
            });
        }

        await db.query(
            `UPDATE loan_applications
             SET
                status = ?,
                bank_reference_number = COALESCE(?, bank_reference_number),
                remarks = COALESCE(?, remarks),
                approved_at = CASE
                    WHEN ? = 'APPROVED' THEN NOW()
                    ELSE approved_at
                END,
                disbursed_at = CASE
                    WHEN ? = 'DISBURSED' THEN NOW()
                    ELSE disbursed_at
                END
             WHERE id = ?`,
            [
                status,
                bank_reference_number || null,
                remarks || null,
                status,
                status,
                application_id
            ]
        );

        return res.status(200).json({
            success: true,
            message: "Loan application status updated successfully",
            applicationId: Number(application_id),
            previousStatus: currentStatus,
            newStatus: status
        });

    } catch (error) {
        console.error("Update loan application error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update loan application status"
        });
    }
};


const getMyLoanApplications = async (req, res) => {
    try {
        const employeeId = req.user.employeeId;

        const [applications] = await db.query(`
            SELECT
                la.id AS application_id,
                la.application_number,
                la.requested_amount,
                la.tenure_months,
                la.status,
                la.bank_reference_number,
                la.remarks,
                la.submitted_at,
                la.updated_at,

                c.name AS customer_name,
                c.phone AS customer_phone,

                b.bank_name,
                ls.scheme_name,
                ls.interest_rate

            FROM loan_applications la

            JOIN leads l ON la.lead_id = l.id
            JOIN customers c ON l.customer_id = c.id
            JOIN loan_schemes ls ON la.scheme_id = ls.id
            JOIN banks b ON ls.bank_id = b.id

            WHERE la.employee_id = ?

            ORDER BY la.submitted_at DESC
        `, [employeeId]);

        return res.status(200).json({
            success: true,
            count: applications.length,
            applications
        });

    } catch (error) {
        console.error("Get my loan applications error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch your loan applications"
        });
    }
};


module.exports = {
    createLoanApplication,
    getAllLoanApplications,
    updateLoanApplicationStatus,
    getMyLoanApplications
};