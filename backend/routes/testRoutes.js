const express = require("express");
const router = express.Router();

const {
    verifyToken,
    allowRoles
} = require("../middleware/authMiddleware");

// Admin-only test API
router.get(
    "/admin/test",
    verifyToken,
    allowRoles("ADMIN"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome Admin! Admin access granted."
        });
    }
);

// Staff-only test API
router.get(
    "/staff/test",
    verifyToken,
    allowRoles("STAFF"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome Staff! Staff access granted."
        });
    }
);

module.exports = router;