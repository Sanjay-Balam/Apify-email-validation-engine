# Use official Apify SDK image with Node 20
FROM apify/actor-node:20

# Copy package files
COPY package*.json ./

# Install all dependencies (including devDependencies for build)
RUN npm install

# Copy the rest of the Actor's source code
COPY . ./

# Build the TypeScript code
RUN npm run build

# Remove devDependencies to keep the image small
RUN npm prune --production

# Run the Actor
CMD npm start

