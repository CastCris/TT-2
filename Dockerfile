FROM ubuntu:latest
LABEL author=CastCris

WORKDIR /TT-2

RUN apt-get update && apt install -y    \
    build-essential                     \
    curl                                \
    sqlite3

# Install nvm(from https://github.com/nvm-sh/nvm)
# Use bash for the shell
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

# Create a script file sourced by both interactive and non-interactive bash shells
ENV BASH_ENV="${HOME:-/root}/.bash_env"
RUN touch "${BASH_ENV}"
RUN echo '. "${BASH_ENV}"' >> ~/.bashrc

# Download and install nvm
RUN curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.41.0/install.sh | PROFILE="${BASH_ENV}" bash
RUN echo node > .nvmrc
RUN nvm install --lts

# Install dependencies
RUN npm install -g -D @angular/cli debug express http-errors morgan pug sqlite typeorm reflect-metadata @types/node typescript

COPY ./TT-2 .
