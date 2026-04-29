# =============================================================================
# Outputs
# =============================================================================

output "cognito_user_pool_id" {
  description = "Cognito User Pool ID"
  value       = aws_cognito_user_pool.users.id
}

output "cognito_client_id" {
  description = "Cognito App Client ID"
  value       = aws_cognito_user_pool_client.spa.id
}

output "api_endpoint" {
  description = "API Gateway HTTP API endpoint"
  value       = aws_apigatewayv2_api.main.api_endpoint
}

output "s3_bucket_name" {
  description = "S3 bucket for file storage"
  value       = aws_s3_bucket.files.id
}

output "amplify_app_url" {
  description = "Amplify app default URL"
  value       = "https://${aws_amplify_app.frontend.default_domain}"
}

output "amplify_branch_url" {
  description = "Amplify production branch URL"
  value       = "https://main.${aws_amplify_app.frontend.id}.amplifyapp.com"
}

output "codecommit_clone_url_http" {
  description = "CodeCommit HTTPS clone URL"
  value       = aws_codecommit_repository.frontend.clone_url_http
}

output "codecommit_clone_url_ssh" {
  description = "CodeCommit SSH clone URL"
  value       = aws_codecommit_repository.frontend.clone_url_ssh
}
