const db = require("../config/db");

const getAdminDashboard = async (req, res) => {
    try {
        // 1. Total active employees
        const [employees] = await db.query(`
            SELECT COUNT(*) AS total_employees
            FROM employees e
            JOIN users u ON e.user_id = u.id
            WHERE u.role = 'STAFF'
            AND u.status = 'ACTIVE'
        `);

        // 2. Total customers
        const [customers] = await db.query(`
            SELECT COUNT(*) AS total_customers
            FROM customers
        `);

        // 3. Total leads
        const [leads] = await db.query(`
            SELECT COUNT(*) AS total_leads
            FROM leads
        `);

        // 4. Today's calls
        const [calls] = await db.query(`
            SELECT COUNT(*) AS total_calls_today
            FROM call_logs
            WHERE DATE(call_date) = CURDATE()
        `);

        // 5. Interested leads
        const [interested] = await db.query(`
            SELECT COUNT(*) AS interested_leads
            FROM leads
            WHERE status = 'INTERESTED'
        `);

        // 6. Pending follow-ups
        const [followUps] = await db.query(`
            SELECT COUNT(*) AS pending_followups
            FROM follow_ups
            WHERE status = 'PENDING'
        `);

        // 7. Total loan applications
        const [applications] = await db.query(`
            SELECT COUNT(*) AS total_applications
            FROM loan_applications
        `);

        // 8. Approved loans
        const [approved] = await db.query(`
            SELECT COUNT(*) AS approved_loans
            FROM loan_applications
            WHERE status IN ('APPROVED', 'DISBURSED', 'CLOSED')
        `);

        // 9. Disbursed loans
        const [disbursed] = await db.query(`
            SELECT
                COUNT(*) AS disbursed_loans,
                COALESCE(SUM(requested_amount), 0) AS total_disbursed_amount
            FROM loan_applications
            WHERE status = 'DISBURSED'
        `);

        return res.status(200).json({
            success: true,
            dashboard: {
                total_employees: employees[0].total_employees,
                total_customers: customers[0].total_customers,
                total_leads: leads[0].total_leads,
                total_calls_today: calls[0].total_calls_today,
                interested_leads: interested[0].interested_leads,
                pending_followups: followUps[0].pending_followups,
                total_applications: applications[0].total_applications,
                approved_loans: approved[0].approved_loans,
                disbursed_loans: disbursed[0].disbursed_loans,
                total_disbursed_amount: disbursed[0].total_disbursed_amount
            }
        });

    } catch (error) {
        console.error("Admin dashboard error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard statistics"
        });
    }
};

const getEmployeePerformance = async (req, res) => {
    try {
        const [employees] = await db.query(`
            SELECT
                e.id AS employee_id,
                u.name AS employee_name,
                e.daily_call_target,

                COUNT(DISTINCT cl.id) AS calls_made_today,

                GREATEST(
                    e.daily_call_target - COUNT(DISTINCT cl.id),
                    0
                ) AS calls_remaining,

                COUNT(DISTINCT CASE
                    WHEN cl.call_status = 'INTERESTED'
                    THEN cl.lead_id
                END) AS interested_leads,

                COUNT(DISTINCT CASE
                    WHEN f.status = 'COMPLETED'
                    AND DATE(f.follow_up_date) = CURDATE()
                    THEN f.id
                END) AS completed_followups

            FROM employees e

            JOIN users u ON e.user_id = u.id

            LEFT JOIN call_logs cl
                ON cl.employee_id = e.id
                AND DATE(cl.call_date) = CURDATE()

            LEFT JOIN follow_ups f
                ON f.employee_id = e.id

            WHERE u.role = 'STAFF'
            AND u.status = 'ACTIVE'

            GROUP BY
                e.id,
                u.name,
                e.daily_call_target

            ORDER BY calls_made_today DESC
        `);

        return res.status(200).json({
            success: true,
            count: employees.length,
            employees
        });

    } catch (error) {
        console.error("Employee performance error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch employee performance"
        });
    }
};

module.exports = {
    getAdminDashboard,
    getEmployeePerformance
};