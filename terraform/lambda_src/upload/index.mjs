import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({});
const BUCKET = process.env.BUCKET_NAME;

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
};

export const handler = async (event) => {
  try {
    const sub = event.requestContext.authorizer.jwt.claims.sub;
    const body = JSON.parse(event.body);
    const { filename, contentType } = body;

    if (!filename || !contentType) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "filename and contentType are required" }),
      };
    }

    // Sanitize filename — remove path separators
    const sanitized = filename.replace(/[/\\]/g, "_");
    const key = `uploads/${sub}/${Date.now()}_${sanitized}`;

    const command = new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ uploadUrl, key }),
    };
  } catch (err) {
    console.error("Upload presign error:", err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Failed to generate upload URL" }),
    };
  }
};
