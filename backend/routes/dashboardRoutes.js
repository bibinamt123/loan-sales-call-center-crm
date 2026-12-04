const express = require("express");
const router = express.Router();

const {
    getAdminDashboard,
    getEmployeePerformance
} = require("../controllers/dashboardController");

const {
    verifyToken,
    allowRoles
} = require("../middleware/authMiddleware");

// Admin: Get dashboard statistics
router.get(
    "/",
    verifyToken,
    allowRoles("ADMIN"),
    getAdminDashboard
);

router.get(
    "/employee-performance",
    verifyToken,
    allowRoles("ADMIN"),
    getEmployeePerformance
);

module.exports = router;