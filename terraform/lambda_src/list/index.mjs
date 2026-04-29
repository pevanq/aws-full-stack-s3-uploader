import { S3Client, ListObjectsV2Command, GetObjectCommand } from "@aws-sdk/client-s3";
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
    const prefix = `uploads/${sub}/`;

    const listCommand = new ListObjectsV2Command({
      Bucket: BUCKET,
      Prefix: prefix,
    });

    const response = await s3.send(listCommand);
    const contents = response.Contents || [];

    // Generate presigned download URLs for each file
    const files = await Promise.all(
      contents.map(async (obj) => {
        const downloadUrl = await getSignedUrl(
          s3,
          new GetObjectCommand({ Bucket: BUCKET, Key: obj.Key }),
          { expiresIn: 3600 }
        );

        // Extract display name: remove prefix and timestamp
        const rawName = obj.Key.replace(prefix, "");
        const displayName = rawName.replace(/^\d+_/, "");

        return {
          key: obj.Key,
          filename: displayName,
          size: obj.Size,
          lastModified: obj.LastModified.toISOString(),
          downloadUrl,
        };
      })
    );

    // Sort by lastModified descending (newest first)
    files.sort((a, b) => new Date(b.lastModified) - new Date(a.lastModified));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ files }),
    };
  } catch (err) {
    console.error("List files error:", err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Failed to list files" }),
    };
  }
};
