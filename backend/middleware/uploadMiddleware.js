
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

// Document upload directory
const uploadDirectory = path.join(
    __dirname,
    "..",
    "uploads",
    "documents"
);

// Create folder automatically
if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

// Configure file storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();

        const uniqueName = `${crypto.randomUUID()}${extension}`;

        cb(null, uniqueName);
    }
});

// Allowed file types
const allowedFiles = {
    ".pdf": ["application/pdf"],
    ".jpg": ["image/jpeg"],
    ".jpeg": ["image/jpeg"],
    ".png": ["image/png"]
};

// Validate uploaded file
const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const allowedMimes = allowedFiles[extension];

    if (!allowedMimes || !allowedMimes.includes(file.mimetype)) {
        return cb(
            new Error("Only PDF, JPG, JPEG and PNG files are allowed.")
        );
    }

    cb(null, true);
};

// Configure Multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

module.exports = upload;
