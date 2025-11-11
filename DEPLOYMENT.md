# Docker Deployment Guide

This project uses Docker with GCP Artifact Registry for deployment.

## Prerequisites

1. **Docker** installed on your machine
2. **gcloud CLI** installed and configured
3. **GCP Project** with Artifact Registry enabled
4. **Service Account** with permissions:
   - Artifact Registry Writer
   - Storage Admin (if using Cloud Storage)

## Quick Start

### 1. Create Environment File

Create your environment file at `.envs/<client-name>/<env-name>.env`:

```bash
mkdir -p .envs/my-client/production
```

Add the following variables to `.envs/my-client/production.env`:

```env
# GCP Configuration
google_key_base64=<your-base64-encoded-service-account-key>
project_id=<your-gcp-project-id>

# Next.js Environment Variables
NEXT_PUBLIC_APP_URL=https://api.example.com/api/v1
NEXT_PUBLIC_CLIENT=my-client
```

### 2. Prepare GCP Service Account Key

If you have a JSON service account key, encode it to base64:

**Linux/Mac:**
```bash
base64 -i path/to/service-account-key.json
```

**Windows (PowerShell):**
```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("path\to\service-account-key.json"))
```

Copy the output and paste it as the value for `google_key_base64` in your `.env` file.

### 3. Create GCP Artifact Registry Repository

```bash
gcloud artifacts repositories create docsctribe-frontend-<client-name> \
  --repository-format=docker \
  --location=asia-south2 \
  --description="Frontend Docker repository for <client-name>"
```

### 4. Deploy

Make the deployment script executable (Linux/Mac):
```bash
chmod +x deploy_docker_compose.sh
```

Run the deployment:
```bash
./deploy_docker_compose.sh my-client production
```

## Deployment Architecture

### Multi-Stage Docker Build

**Stage 1: Build**
- Base: `node:20-alpine`
- Installs dependencies with `--legacy-peer-deps`
- Builds Next.js application with environment variables baked in
- Creates optimized production build

**Stage 2: Production**
- Base: `node:20-alpine`
- Copies only necessary files from build stage
- Runs Next.js in production mode on port 3000
- Smaller final image size

### Environment Variables

The deployment uses **Next.js environment variables** with the `NEXT_PUBLIC_*` prefix:

- `NEXT_PUBLIC_APP_URL` - API base URL
- `NEXT_PUBLIC_CLIENT` - Client identifier

These are baked into the build at build time and cannot be changed at runtime.

### Repository Naming Convention

- **Repository**: `docsctribe-frontend-<client-name>`
- **Image**: `docsctribe-frontend-app-<client-name>:latest`
- **Full Path**: `asia-south2-docker.pkg.dev/<project-id>/docsctribe-frontend-<client-name>/docsctribe-frontend-app-<client-name>:latest`

## File Structure

```
.
├── deploy_docker_compose.sh    # Main deployment script
├── Dockerfile                  # Multi-stage Docker build
├── nginx.conf                  # Nginx configuration (not used in current setup)
└── .envs/                      # Environment files directory
    ├── example/
    │   └── production.env      # Example configuration
    └── <client-name>/
        ├── production.env      # Production environment
        ├── staging.env         # Staging environment
        └── development.env     # Development environment
```

## Deployment Script Workflow

1. **Load Environment**: Reads variables from `.envs/<client>/<env>.env`
2. **Validate**: Checks all required variables are present
3. **Authenticate GCP**: Decodes and uses service account key
4. **Configure Docker**: Sets up Docker authentication for GCP Artifact Registry
5. **Build Image**: Creates Docker image with environment variables
6. **Push to Registry**: Uploads image to GCP Artifact Registry
7. **Cleanup**: Removes service account key file

## Troubleshooting

### Error: "Environment file not found"
Make sure the file exists at `.envs/<client>/<env>.env` and the path is correct.

### Error: "Failed to decode google_key_base64"
The service account key must be base64-encoded. Re-encode your JSON key file.

### Error: "docker push" fails
Ensure your service account has the "Artifact Registry Writer" role and the repository exists in GCP.

### Build fails with dependency errors
Check your `package.json` dependencies. You may need to update the `--legacy-peer-deps` flag or Node version in the Dockerfile.

## Security Best Practices

- ✅ Never commit actual `.env` files (only `.envs/example/*.env`)
- ✅ Service account keys are cleaned up after deployment
- ✅ Use minimal service account permissions
- ✅ Rotate service account keys regularly
- ✅ Use different service accounts per environment

## Multi-Client Support

This setup supports deploying multiple client instances:

```bash
# Deploy client A to production
./deploy_docker_compose.sh client-a production

# Deploy client B to staging
./deploy_docker_compose.sh client-b staging
```

Each client gets:
- Separate Artifact Registry repository
- Separate Docker image
- Independent environment configuration

## Port Configuration

The containerized Next.js app runs on **port 3000**.

When deploying to Cloud Run or Kubernetes, map this port accordingly:
- Cloud Run: Automatically detects port 3000
- Kubernetes: Set `containerPort: 3000` in your deployment manifest
