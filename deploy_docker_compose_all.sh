#!/bin/bash
set -e

# Function to print error and exit
error_exit() {
  echo "Error: $1"
  exit 1
}

# Check if the correct number of arguments were passed
if [ "$#" -ne 2 ]; then
  error_exit "Usage: $0 <client-name> <env-name>"
fi

CLIENT_NAME=$1
ENV_NAME=$2

# Load environment variables
ENV_FILE=".envs/$CLIENT_NAME/$ENV_NAME.env"
if [ -f "$ENV_FILE" ]; then
  export $(cat "$ENV_FILE" | xargs)
else
  error_exit "Environment file $CLIENT_NAME/$ENV_NAME.env not found."
fi

# Ensure required environment variables are set
: "${google_key_base64:?google_key_base64 environment variable is required.}"
: "${project_id:?project_id environment variable is required.}"
: "${NEXT_PUBLIC_APP_URL:?NEXT_PUBLIC_APP_URL environment variable is required.}"
: "${NEXT_PUBLIC_CLIENT:?NEXT_PUBLIC_CLIENT environment variable is required.}"
: "${REPO_NAME:?REPO_NAME environment variable is required.}"

# Define the service and repository names
APP_SERVICE_NAME="kalam-frontend-app"
REPO_NAME="$REPO_NAME"

# Decode and save the GCP service account key
echo "Decoding the Google Cloud key..."
if ! echo "$google_key_base64" | base64 --decode > gcp-key.json; then
  error_exit "Failed to decode google_key_base64. Ensure it's a valid base64 string."
fi

# Authenticate with Google Cloud
echo "Authenticating with Google Cloud..."
gcloud auth activate-service-account --key-file gcp-key.json

# Configure Docker for GCP Artifact Registry
echo "Configuring Docker for GCP Artifact Registry..."
gcloud config set project "$project_id"
gcloud auth configure-docker asia-south1-docker.pkg.dev

# Build and push Docker images
echo "Building Docker image..."
docker build \
  --platform linux/amd64 \
  --no-cache \
  --build-arg NEXT_PUBLIC_APP_URL="$NEXT_PUBLIC_APP_URL" \
  --build-arg NEXT_PUBLIC_CLIENT="$NEXT_PUBLIC_CLIENT" \
  -t asia-south1-docker.pkg.dev/"$project_id"/"$REPO_NAME"/"$APP_SERVICE_NAME":latest \
  -f Dockerfile .

echo "Pushing Docker image..."
docker push asia-south1-docker.pkg.dev/"$project_id"/"$REPO_NAME"/"$APP_SERVICE_NAME":latest

# Cleanup
echo "Cleaning up..."
rm -f gcp-key.json

echo "Deployment completed successfully!"
