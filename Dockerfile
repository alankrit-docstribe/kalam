# Step 1: Build the Next.js application
FROM node:20-alpine AS build
WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./

# Clean npm cache and remove node_modules
RUN npm cache clean --force
RUN rm -rf node_modules

# Build arguments for Next.js environment variables (NEXT_PUBLIC_* prefix)
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_CLIENT

# Set environment variables for build time
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_CLIENT=$NEXT_PUBLIC_CLIENT

# Log environment variables for debugging
RUN echo "NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL"
RUN echo "NEXT_PUBLIC_CLIENT=$NEXT_PUBLIC_CLIENT"

# Install dependencies with legacy-peer-deps flag
RUN npm install --legacy-peer-deps

# Copy the rest of the application
COPY . /app

# Run the Next.js static export build
RUN npm run build

# Step 2: Serve the application with Node.js
FROM node:20-alpine
WORKDIR /app

# Copy built application
COPY --from=build /app/.next ./.next
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/public ./public

# Expose port 3000
EXPOSE 3000

# Start the Next.js production server
CMD ["npm", "start"]