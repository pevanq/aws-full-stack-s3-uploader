# S3 Uploader (AWS)

A serverless file uploader built on AWS with a React frontend, Cognito auth, API Gateway, Lambda, and S3. The frontend is hosted on Amplify, sourced from a CodeCommit repository created by Terraform.

## Architecture
- S3 for file storage
- Lambda for upload/list/delete APIs
- API Gateway HTTP API with JWT authorizer
- Cognito User Pool for authentication
- Amplify for frontend hosting
- CodeCommit as the Amplify source repo

## Prerequisites
- AWS account with permissions to create IAM, S3, Lambda, API Gateway, Cognito, Amplify, and CodeCommit resources
- Terraform >= 1.0
- Node.js 18+ for building the frontend
- AWS credentials available via your default AWS config/credentials, or set `aws_profile` in `terraform.tfvars`

## Quick Start
1) Configure Terraform variables:

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars
```

2) (Optional) Configure a remote backend:

```bash
cp backend.tf.example backend.tf
```

3) Initialize and deploy:

```bash
terraform init
terraform apply
```

4) Configure frontend environment variables:

```bash
cd ../frontend
cp .env.example .env
```

Fill in values using Terraform outputs:

```bash
cd ../terraform
terraform output -raw cognito_user_pool_id
terraform output -raw cognito_client_id
terraform output -raw api_endpoint
```

Set `VITE_AWS_REGION` to match `aws_region` in `terraform/terraform.tfvars`.

5) Push the frontend to the CodeCommit repo created by Terraform:

```bash
cd ../frontend
npm ci
npm run build

git remote add codecommit <codecommit_clone_url_http>
git push codecommit main
```

Get the CodeCommit clone URL from:

```bash
cd ../terraform
terraform output codecommit_clone_url_http
```

Amplify will build and deploy the frontend after the push completes.

## Destroy
```bash
cd terraform
terraform destroy
```

## Configuration
- `random_suffix_bytes` adds a stable random suffix to avoid name collisions.
- Names follow this pattern:
  `<project_name>-<random_suffix>`

Edit variables in `terraform/terraform.tfvars` to customize names and region.

## Notes
- Terraform state is local by default and ignored by git.
- If you want remote state, copy `backend.tf.example` to `backend.tf` and edit the values.
- Some resources (S3 bucket and Cognito domain) are globally unique; the random suffix prevents collisions.
- This repo is intended for self-deployments. You are responsible for AWS costs.
