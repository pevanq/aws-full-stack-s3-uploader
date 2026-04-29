# =============================================================================
# Amplify — Frontend Hosting (Static SPA)
# =============================================================================

# IAM Role for Amplify to access CodeCommit
resource "aws_iam_role" "amplify" {
  name = "${local.name_prefix}-amplify-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Principal = {
        Service = "amplify.amazonaws.com"
      }
      Action = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy" "amplify_codecommit" {
  name = "codecommit-access"
  role = aws_iam_role.amplify.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = [
        "codecommit:GitPull",
      ]
      Resource = aws_codecommit_repository.frontend.arn
    }]
  })
}

resource "aws_amplify_app" "frontend" {
  name       = local.name_prefix
  repository = aws_codecommit_repository.frontend.clone_url_http
  platform   = "WEB"

  iam_service_role_arn = aws_iam_role.amplify.arn

  build_spec = <<-EOT
    version: 1
    frontend:
      phases:
        preBuild:
          commands:
            - npm ci
        build:
          commands:
            - npm run build
      artifacts:
        baseDirectory: dist
        files:
          - '**/*'
      cache:
        paths:
          - node_modules/**/*
  EOT

  environment_variables = {
    VITE_AWS_REGION            = var.aws_region
    VITE_COGNITO_USER_POOL_ID  = aws_cognito_user_pool.users.id
    VITE_COGNITO_CLIENT_ID     = aws_cognito_user_pool_client.spa.id
    VITE_API_ENDPOINT          = aws_apigatewayv2_api.main.api_endpoint
  }

  # SPA: redirect all paths to index.html
  custom_rule {
    source = "</^[^.]+$|\\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp)$)([^.]+$)/>"
    target = "/index.html"
    status = "200"
  }
}

resource "aws_amplify_branch" "main" {
  app_id      = aws_amplify_app.frontend.id
  branch_name = "main"

  enable_auto_build = true

  framework = "React"
  stage     = "PRODUCTION"
}

resource "aws_codecommit_repository" "frontend" {
  repository_name = "${local.name_prefix}-frontend"
}
