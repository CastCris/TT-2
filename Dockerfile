FROM ubuntu:24.04
LABEL author=CastCris

ENV DEBIAN_FRONTEND=noninteractive
ENV NVM_DIR=/usr/local/nvm
ENV NODE_VERSION=22

WORKDIR /TT-2

ENV NVM_SYMLINK_CURRENT=true

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    ca-certificates \
    curl \
    python3 \
    sqlite3 \
    && rm -rf /var/lib/apt/lists/*

SHELL ["/bin/bash", "-o", "pipefail", "-c"]

# Install nvm and Node.js
RUN mkdir -p "${NVM_DIR}" \
    && curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.41.0/install.sh | bash \
    && source "${NVM_DIR}/nvm.sh" \
    && nvm install "${NODE_VERSION}" \
    && nvm alias default "${NODE_VERSION}" \
    && nvm use default

# Expose node/npm/npx to all subsequent RUN commands and CMD
ENV PATH="${NVM_DIR}/current/bin:${PATH}"

# Copy dependency manifests first for better layer caching
COPY ./TT-2/package*.json ./
RUN npm ci

# Copy the rest of the application
COPY ./TT-2 .

EXPOSE 3000
CMD ["npm", "start"]
