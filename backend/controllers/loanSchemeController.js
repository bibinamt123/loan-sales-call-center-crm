
const db = require("../config/db");

// ==========================================
// 1. Create Loan Scheme (Admin)
// ==========================================
const createLoanScheme = async (req, res) => {
    try {
        const {
            bank_id,
            scheme_name,
            loan_type,
            min_loan_amount,
            max_loan_amount,
            interest_rate,
            min_tenure_months,
            max_tenure_months,
            processing_fee,
            description
        } = req.body;

        const allowedTypes = [
            "PERSONAL",
            "HOME",
            "BUSINESS",
            "VEHICLE",
            "EDUCATION",
            "GOLD",
            "OTHER"
        ];

        if (
            !bank_id ||
            !scheme_name ||
            !loan_type ||
            min_loan_amount == null ||
            max_loan_amount == null ||
            interest_rate == null
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required loan scheme details"
            });
        }

        const bankId = Number(bank_id);
        const minAmount = Number(min_loan_amount);
        const maxAmount = Number(max_loan_amount);
        const rate = Number(interest_rate);

        if (
            !Number.isInteger(bankId) ||
            bankId <= 0 ||
            !Number.isFinite(minAmount) ||
            !Number.isFinite(maxAmount) ||
            minAmount <= 0 ||
            maxAmount < minAmount ||
            !Number.isFinite(rate) ||
            rate <= 0 ||
            rate > 100 ||
            !allowedTypes.includes(loan_type)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid bank, loan amount, interest rate or loan type"
            });
        }

        // Check whether bank exists
        const [banks] = await db.query(
            "SELECT id FROM banks WHERE id = ? AND status = 'ACTIVE'",
            [bankId]
        );

        if (banks.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Active bank not found"
            });
        }

        const [result] = await db.query(
            `INSERT INTO loan_schemes (
                bank_id,
                scheme_name,
                loan_type,
                min_loan_amount,
                max_loan_amount,
                interest_rate,
                min_tenure_months,
                max_tenure_months,
                processing_fee,
                description
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                bankId,
                scheme_name.trim(),
                loan_type,
                minAmount,
                maxAmount,
                rate,
                min_tenure_months || null,
                max_tenure_months || null,
                processing_fee || 0,
                description || null
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Loan scheme created successfully",
            schemeId: result.insertId
        });

    } catch (error) {
        console.error("Create loan scheme error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create loan scheme"
        });
    }
};


// ==========================================
// 2. Get All Loan Schemes (Admin)
// ==========================================
const getAllLoanSchemes = async (req, res) => {
    try {
        const [schemes] = await db.query(
            `SELECT
                ls.*,
                b.bank_name
             FROM loan_schemes ls
             JOIN banks b ON ls.bank_id = b.id
             ORDER BY ls.created_at DESC`
        );

        return res.status(200).json({
            success: true,
            count: schemes.length,
            schemes
        });

    } catch (error) {
        console.error("Get loan schemes error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch loan schemes"
        });
    }
};


module.exports = {
    createLoanScheme,
    getAllLoanSchemes
};
