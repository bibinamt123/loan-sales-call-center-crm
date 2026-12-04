
const express = require("express");
const router = express.Router();

const {
    createCustomer,
    createLead,
    getAllLeads,
    assignLead,
    getMyAssignedLeads,
    recordCall,
    getMyCallSummary,
    scheduleFollowUp,
    getMyFollowUps,
    updateFollowUpStatus,
    uploadCustomerDocument,
    getMyDocuments,
    getAllDocuments,
    verifyCustomerDocument,
    bulkUploadLeads,
    getAllFollowUps,
    getMyPerformance
} = require("../controllers/leadController");

const {
    verifyToken,
    allowRoles
} = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");
const csvUpload = require("../middleware/csvUploadMiddleware");

// ==========================================
// ADMIN ROUTES
// ==========================================

// Admin creates customers
router.post(
    "/customers",
    verifyToken,
    allowRoles("ADMIN"),
    createCustomer
);

// Admin creates loan leads
router.post(
    "/",
    verifyToken,
    allowRoles("ADMIN"),
    createLead
);

// Admin views all leads
router.get(
    "/",
    verifyToken,
    allowRoles("ADMIN"),
    getAllLeads
);

// Admin assigns leads to employees
router.post(
    "/assign",
    verifyToken,
    allowRoles("ADMIN"),
    assignLead
);

router.post(
    "/bulk-upload",
    verifyToken,
    allowRoles("ADMIN"),
    csvUpload.single("file"),
    bulkUploadLeads
);

router.get(
    "/follow-ups",
    verifyToken,
    allowRoles("ADMIN"),
    getAllFollowUps
);


// ==========================================
// STAFF ROUTES
// ==========================================

// Staff views assigned leads
router.get(
    "/my-assigned",
    verifyToken,
    allowRoles("STAFF"),
    getMyAssignedLeads
);

// Staff records customer calls
router.post(
    "/calls",
    verifyToken,
    allowRoles("STAFF"),
    recordCall
);

// Staff views daily call performance
router.get(
    "/my-call-summary",
    verifyToken,
    allowRoles("STAFF"),
    getMyCallSummary
);

// Staff schedules a follow-up
router.post(
    "/follow-ups",
    verifyToken,
    allowRoles("STAFF"),
    scheduleFollowUp
);

// Staff views their follow-ups
router.get(
    "/my-follow-ups",
    verifyToken,
    allowRoles("STAFF"),
    getMyFollowUps
);

// Staff updates follow-up status
router.patch(
    "/follow-ups/:follow_up_id/status",
    verifyToken,
    allowRoles("STAFF"),
    updateFollowUpStatus
);

// Staff: View personal performance
router.get(
    "/my-performance",
    verifyToken,
    allowRoles("STAFF"),
    getMyPerformance
);


// ==========================================
// DOCUMENT MANAGEMENT ROUTES
// ==========================================

// Staff uploads a customer document
router.post(
    "/documents",
    verifyToken,
    allowRoles("STAFF"),
    upload.single("document"),
    uploadCustomerDocument
);

// Staff views their uploaded documents
router.get(
    "/my-documents",
    verifyToken,
    allowRoles("STAFF"),
    getMyDocuments
);

// Admin views all uploaded documents
router.get(
    "/documents",
    verifyToken,
    allowRoles("ADMIN"),
    getAllDocuments
);

// Admin verifies or rejects a document
router.patch(
    "/documents/:document_id/verify",
    verifyToken,
    allowRoles("ADMIN"),
    verifyCustomerDocument
);


module.exports = router;
