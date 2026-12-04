
const express = require("express");
const router = express.Router();

const {
    createLoanScheme,
    getAllLoanSchemes
} = require("../controllers/loanSchemeController");

const {
    verifyToken,
    allowRoles
} = require("../middleware/authMiddleware");

// ==========================================
// ADMIN + STAFF: View All Loan Schemes
// ==========================================
router.get(
    "/",
    verifyToken,
    allowRoles("ADMIN", "STAFF"),
    getAllLoanSchemes
);

// ==========================================
// ADMIN: Create Loan Scheme
// ==========================================
router.post(
    "/",
    verifyToken,
    allowRoles("ADMIN"),
    createLoanScheme
);

module.exports = router;
