import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import fs from 'fs';

export async function uploadSingleImage(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file uploaded' });
    }

    if (isCloudinaryConfigured) {
      try {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'tinyhome',
          resource_type: 'image',
        });
        // Remove local file after successful upload to Cloudinary
        fs.unlink(req.file.path, () => {});
        return res.json({
          success: true,
          url: result.secure_url,
          public_id: result.public_id,
        });
      } catch (cloudinaryError) {
        console.warn('[Upload] Cloudinary upload error, using local path:', cloudinaryError.message);
      }
    }

    // Fallback to local URL
    const localUrl = `/uploads/${req.file.filename}`;
    return res.json({
      success: true,
      url: localUrl,
      filename: req.file.filename,
    });
  } catch (error) {
    next(error);
  }
}

export async function uploadMultipleImages(req, res, next) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No images uploaded' });
    }

    const uploadedUrls = [];

    for (const file of req.files) {
      if (isCloudinaryConfigured) {
        try {
          const result = await cloudinary.uploader.upload(file.path, {
            folder: 'tinyhome',
            resource_type: 'image',
          });
          fs.unlink(file.path, () => {});
          uploadedUrls.push(result.secure_url);
          continue;
        } catch (err) {
          console.warn('[Upload] Cloudinary error on file:', file.filename, err.message);
        }
      }
      uploadedUrls.push(`/uploads/${file.filename}`);
    }

    return res.json({
      success: true,
      urls: uploadedUrls,
    });
  } catch (error) {
    next(error);
  }
}
