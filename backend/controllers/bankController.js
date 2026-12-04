
const db = require("../config/db");

// ==========================================
// 1. Add New Bank (Admin)
// ==========================================
const createBank = async (req, res) => {
    try {
        const {
            bank_name,
            branch_name,
            contact_person,
            phone,
            email,
            address
        } = req.body;

        if (!bank_name || !bank_name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Bank name is required"
            });
        }

        const [result] = await db.query(
            `INSERT INTO banks (
                bank_name,
                branch_name,
                contact_person,
                phone,
                email,
                address
            )
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                bank_name.trim(),
                branch_name || null,
                contact_person || null,
                phone || null,
                email || null,
                address || null
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Bank created successfully",
            bankId: result.insertId
        });

    } catch (error) {
        console.error("Create bank error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create bank"
        });
    }
};


// ==========================================
// 2. Get All Banks (Admin)
// ==========================================
const getAllBanks = async (req, res) => {
    try {
        const [banks] = await db.query(
            `SELECT *
             FROM banks
             ORDER BY created_at DESC`
        );

        return res.status(200).json({
            success: true,
            count: banks.length,
            banks
        });

    } catch (error) {
        console.error("Get banks error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch banks"
        });
    }
};


// Export controller functions
module.exports = {
    createBank,
    getAllBanks
};
