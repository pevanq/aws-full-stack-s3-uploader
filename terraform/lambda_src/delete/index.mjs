import { S3Client, DeleteObjectCommand } from "@aws-sdk/client-s3";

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
    const key = event.pathParameters?.key;

    if (!key) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "File key is required" }),
      };
    }

    // Decode the key (URL-encoded from path parameter)
    const decodedKey = decodeURIComponent(key);

    // Ownership check — key must belong to the authenticated user
    const expectedPrefix = `uploads/${sub}/`;
    if (!decodedKey.startsWith(expectedPrefix)) {
      return {
        statusCode: 403,
        headers,
        body: JSON.stringify({ error: "Access denied: you can only delete your own files" }),
      };
    }

    await s3.send(
      new DeleteObjectCommand({
        Bucket: BUCKET,
        Key: decodedKey,
      })
    );

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ message: "File deleted successfully", key: decodedKey }),
    };
  } catch (err) {
    console.error("Delete file error:", err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Failed to delete file" }),
    };
  }
};
