import { v2 as cloudinary } from "cloudinary";
import "dotenv/config";
cloudinary.config({
  secure: true,
});

export const generateUploadSignature = (folder = "vlogs") => {
  const timestamp = Math.round(Date.now() / 1000);

  const {
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  } = cloudinary.config();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary credentials are not configured");
  }

  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder },
    apiSecret,
  );

  return {
    signature,
    timestamp,
    cloudName,
    apiKey,
    folder,
  };
};

export const deleteVideo = async (publicId) => {
  if (!publicId) return null;

  return cloudinary.uploader.destroy(publicId, {
    resource_type: "video",
    invalidate: true,
  });
};

export default cloudinary;
