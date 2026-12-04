const express = require("express");
const router = express.Router();

const {
    createLoanApplication,
    getAllLoanApplications,
    updateLoanApplicationStatus,
    getMyLoanApplications
} = require("../controllers/loanApplicationController");

const {
    verifyToken,
    allowRoles
} = require("../middleware/authMiddleware");

// Staff: Submit loan application
router.post(
    "/",
    verifyToken,
    allowRoles("STAFF"),
    createLoanApplication
);

// Admin: View all loan applications
router.get(
    "/",
    verifyToken,
    allowRoles("ADMIN"),
    getAllLoanApplications
);

// Admin: Update application status
router.patch(
    "/:application_id/status",
    verifyToken,
    allowRoles("ADMIN"),
    updateLoanApplicationStatus
);

// Staff: View own loan applications
router.get(
    "/my-applications",
    verifyToken,
    allowRoles("STAFF"),
    getMyLoanApplications
);

module.exports = router;