const cloudinary = require("../config/cloudinary");
const sharp = require("sharp");

const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "No file uploaded",
      });
    }

    let imageBuffer;

    try {
      const image = sharp(req.file.buffer, {
        limitInputPixels: 25000000,
      });

      const metadata = await image.metadata();

      if (!["jpeg", "png", "webp"].includes(metadata.format)) {
        return res.status(400).json({
          message: "Unsupported image format",
        });
      }

      imageBuffer = await image
        .rotate()
        .resize({
          width: 800,
          height: 800,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 85 })
        .toBuffer();

    } catch (error) {
      return res.status(400).json({
        message: "Invalid or unsupported image",
      });
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "shopsphere-products",
          resource_type: "image",
          allowed_formats: ["webp"],
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );

      stream.on("error", reject);
      stream.end(imageBuffer);
    });

    return res.json({
      url: result.secure_url,
    });

  } catch (error) {
    console.error("Image upload failed:", error.message);

    return res.status(500).json({
      message: "Image upload failed. Please try again.",
    });
  }
};

module.exports = { uploadImage };