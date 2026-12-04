const express = require("express");
const router = express.Router();

const {
    createEmployee,
    getAllEmployees,
    updateEmployee,
    updateEmployeeStatus
} = require("../controllers/employeeController");

const {
    verifyToken,
    allowRoles
} = require("../middleware/authMiddleware");

// Admin: Create employee
router.post(
    "/",
    verifyToken,
    allowRoles("ADMIN"),
    createEmployee
);

// Admin: Get all employees
router.get(
    "/",
    verifyToken,
    allowRoles("ADMIN"),
    getAllEmployees
);

// Admin: Update employee details
router.put(
    "/:employee_id",
    verifyToken,
    allowRoles("ADMIN"),
    updateEmployee
);

// Admin: Activate / Deactivate employee
router.patch(
    "/:employee_id/status",
    verifyToken,
    allowRoles("ADMIN"),
    updateEmployeeStatus
);

module.exports = router;