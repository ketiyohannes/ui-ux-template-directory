# UI/UX Testing Environment
FROM mcr.microsoft.com/playwright:v1.40.0-jammy

WORKDIR /app

# Copy package files
COPY repository_before/package*.json ./repository_before/
COPY repository_after/package*.json ./repository_after/

# Install dependencies for both repositories
RUN cd repository_before && npm install
RUN cd repository_after && npm install

# Copy source code
COPY repository_before/ ./repository_before/
COPY repository_after/ ./repository_after/
COPY instances/ ./instances/
COPY evaluation/ ./evaluation/

# Install Python for evaluation script
RUN apt-get update && apt-get install -y python3 python3-pip && rm -rf /var/lib/apt/lists/*

# Set environment variables
ENV CI=true

# Default command keeps container alive or ready for interactive use
CMD ["/bin/bash"]
