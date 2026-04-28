# Use the official Node.js 18 Alpine image for a lightweight footprint
FROM node:18-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy package files first to leverage Docker layer caching for npm install
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production

# Copy the rest of the application code
COPY . .

# Ensure the uploads directory exists and give ownership to the node user
RUN mkdir -p uploads && chown -R node:node uploads

# Expose the standard port (Railway will inject its own PORT env variable, overriding this internally if needed)
EXPOSE 3000

# Run the container as the non-root 'node' user for enhanced security
USER node

# Start the application
CMD ["npm", "start"]
