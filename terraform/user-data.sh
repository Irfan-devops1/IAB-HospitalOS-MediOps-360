#!/bin/bash

set -e

apt-get update -y
apt-get upgrade -y

# Install basic utilities
apt-get install -y \
    curl \
    wget \
    git \
    unzip \
    vim \
    jq \
    ca-certificates \
    gnupg \
    lsb-release

# Set timezone
timedatectl set-timezone Asia/Kolkata

# Set hostname
hostnamectl set-hostname mediops360-server

echo "MediOps 360 EC2 initialization completed"