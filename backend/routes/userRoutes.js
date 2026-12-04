
const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  updateUserStatus,
  createAdminUser,
} = require("../controllers/userController");

const {
  verifyToken,
  allowRoles,
} = require("../middleware/authMiddleware");

// Admin: Get all users
router.get(
  "/",
  verifyToken,
  allowRoles("ADMIN"),
  getAllUsers
);

// Admin: Create another ADMIN account
router.post(
  "/admin",
  verifyToken,
  allowRoles("ADMIN"),
  createAdminUser
);

// Admin: Activate or deactivate a user
router.patch(
  "/:id/status",
  verifyToken,
  allowRoles("ADMIN"),
  updateUserStatus
);

module.exports = router;
