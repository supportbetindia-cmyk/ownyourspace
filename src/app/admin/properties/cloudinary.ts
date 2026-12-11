"use server";

import crypto from "crypto";

import { requireAdmin } from "@/lib/auth";

const FOLDER = "ownyourspace/properties";

type UploadSignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
};

/**
 * Returns a short-lived signature the browser uses to upload one file straight
 * to Cloudinary. Gated by requireAdmin, so only an admin session can mint one —
 * that keeps the account's upload quota from being abused by anyone who reads
 * the client bundle. The API secret never leaves the server.
 */
export async function signUpload(): Promise<UploadSignature> {
  await requireAdmin();

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.",
    );
  }

  const timestamp = Math.round(Date.now() / 1000);
  // Cloudinary signs the upload params in alphabetical order, joined by '&',
  // with the secret appended, hashed SHA-1. We only send folder + timestamp.
  const signature = crypto
    .createHash("sha1")
    .update(`folder=${FOLDER}&timestamp=${timestamp}${apiSecret}`)
    .digest("hex");

  return { cloudName, apiKey, timestamp, folder: FOLDER, signature };
}
