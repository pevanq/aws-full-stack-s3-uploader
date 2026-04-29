# =============================================================================
# Lambda Functions — Upload, List, Delete
# =============================================================================

# -----------------------------------------------------------------------------
# Shared: CloudWatch Logs Policy
# -----------------------------------------------------------------------------

data "aws_iam_policy_document" "lambda_assume_role" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

data "aws_iam_policy_document" "lambda_logs" {
  statement {
    actions = [
      "logs:CreateLogGroup",
      "logs:CreateLogStream",
      "logs:PutLogEvents",
    ]
    resources = ["arn:aws:logs:*:*:*"]
  }
}

# -----------------------------------------------------------------------------
# Lambda: Upload (Presigned URL)
# -----------------------------------------------------------------------------

data "archive_file" "upload" {
  type        = "zip"
  source_file = "${path.module}/lambda_src/upload/index.mjs"
  output_path = "${path.module}/lambda_zip/upload.zip"
}

resource "aws_iam_role" "upload" {
  name               = "${local.name_prefix}-upload-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume_role.json
}

resource "aws_iam_role_policy" "upload_logs" {
  name   = "logs"
  role   = aws_iam_role.upload.id
  policy = data.aws_iam_policy_document.lambda_logs.json
}

resource "aws_iam_role_policy" "upload_s3" {
  name = "s3-put"
  role = aws_iam_role.upload.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["s3:PutObject"]
      Resource = "${aws_s3_bucket.files.arn}/uploads/*"
    }]
  })
}

resource "aws_lambda_function" "upload" {
  function_name    = "${local.name_prefix}-upload"
  role             = aws_iam_role.upload.arn
  handler          = "index.handler"
  runtime          = "nodejs24.x"
  memory_size      = 128
  timeout          = 30
  filename         = data.archive_file.upload.output_path
  source_code_hash = data.archive_file.upload.output_base64sha256

  environment {
    variables = {
      BUCKET_NAME = aws_s3_bucket.files.id
    }
  }
}

# -----------------------------------------------------------------------------
# Lambda: List Files
# -----------------------------------------------------------------------------

data "archive_file" "list" {
  type        = "zip"
  source_file = "${path.module}/lambda_src/list/index.mjs"
  output_path = "${path.module}/lambda_zip/list.zip"
}

resource "aws_iam_role" "list" {
  name               = "${local.name_prefix}-list-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume_role.json
}

resource "aws_iam_role_policy" "list_logs" {
  name   = "logs"
  role   = aws_iam_role.list.id
  policy = data.aws_iam_policy_document.lambda_logs.json
}

resource "aws_iam_role_policy" "list_s3" {
  name = "s3-read"
  role = aws_iam_role.list.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = ["s3:ListBucket"]
        Resource = aws_s3_bucket.files.arn
        Condition = {
          StringLike = {
            "s3:prefix" = ["uploads/*"]
          }
        }
      },
      {
        Effect   = "Allow"
        Action   = ["s3:GetObject"]
        Resource = "${aws_s3_bucket.files.arn}/uploads/*"
      }
    ]
  })
}

resource "aws_lambda_function" "list" {
  function_name    = "${local.name_prefix}-list"
  role             = aws_iam_role.list.arn
  handler          = "index.handler"
  runtime          = "nodejs24.x"
  memory_size      = 128
  timeout          = 30
  filename         = data.archive_file.list.output_path
  source_code_hash = data.archive_file.list.output_base64sha256

  environment {
    variables = {
      BUCKET_NAME = aws_s3_bucket.files.id
    }
  }
}

# -----------------------------------------------------------------------------
# Lambda: Delete File
# -----------------------------------------------------------------------------

data "archive_file" "delete" {
  type        = "zip"
  source_file = "${path.module}/lambda_src/delete/index.mjs"
  output_path = "${path.module}/lambda_zip/delete.zip"
}

resource "aws_iam_role" "delete" {
  name               = "${local.name_prefix}-delete-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume_role.json
}

resource "aws_iam_role_policy" "delete_logs" {
  name   = "logs"
  role   = aws_iam_role.delete.id
  policy = data.aws_iam_policy_document.lambda_logs.json
}

resource "aws_iam_role_policy" "delete_s3" {
  name = "s3-delete"
  role = aws_iam_role.delete.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["s3:DeleteObject"]
      Resource = "${aws_s3_bucket.files.arn}/uploads/*"
    }]
  })
}

resource "aws_lambda_function" "delete" {
  function_name    = "${local.name_prefix}-delete"
  role             = aws_iam_role.delete.arn
  handler          = "index.handler"
  runtime          = "nodejs24.x"
  memory_size      = 128
  timeout          = 30
  filename         = data.archive_file.delete.output_path
  source_code_hash = data.archive_file.delete.output_base64sha256

  environment {
    variables = {
      BUCKET_NAME = aws_s3_bucket.files.id
    }
  }
}
