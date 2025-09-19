#!/bin/bash
set -e

echo "---- Running BeforeInstall ----"

# Create directory if missing
if [ ! -d /var/www/html/BELLAGENT_FE2 ]; then
  echo "Creating target directory..."
  sudo mkdir -p /var/www/html/BELLAGENT_FE2
  sudo chown -R ubuntu:ubuntu /var/www/html/BELLAGENT_FE2
fi

# Clean up old files
echo "Cleaning up old files..."
rm -rf /var/www/html/BELLAGENT_FE2/*

echo "BeforeInstall completed."
