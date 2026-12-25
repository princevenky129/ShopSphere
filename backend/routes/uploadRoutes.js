const express = require("express");
const router = express.Router();

const { uploadImage } = require("../controllers/uploadController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.post("/", protect, (req, res) => {
    upload.single("image")(req, res, (error) => {
        if (error) {
            if (error.code === "LIMIT_FILE_SIZE") {
                return res.status(413).json({
                    message: "Image must be smaller than 5 MB",
                });
            }

            return res.status(400).json({
                message: "Invalid image upload. Use JPG, PNG or WEBP.",
            });
        }

        return uploadImage(req, res);
    });
});

module.exports = router;