
const express = require("express");
const router = express.Router();

const {
    createBank,
    getAllBanks
} = require("../controllers/bankController");

const {
    verifyToken,
    allowRoles
} = require("../middleware/authMiddleware");

// ==========================================
// ADMIN + STAFF: View All Banks
// ==========================================
router.get(
    "/",
    verifyToken,
    allowRoles("ADMIN", "STAFF"),
    getAllBanks
);

// ==========================================
// ADMIN: Add New Bank
// ==========================================
router.post(
    "/",
    verifyToken,
    allowRoles("ADMIN"),
    createBank
);

module.exports = router;
