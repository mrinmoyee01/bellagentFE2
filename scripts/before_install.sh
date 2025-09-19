#!/bin/bash
set -e

echo "---- Running BeforeInstall ----"

# Clean up old files
if [ -d /var/www/html/BELLAGENT_FE2 ]; then
  echo "Cleaning up old files..."
  rm -rf /var/www/html/BELLAGENT_FE2/*
fi

echo "BeforeInstall completed."
