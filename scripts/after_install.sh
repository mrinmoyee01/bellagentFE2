#!/bin/bash
set -e

echo "---- Running AfterInstall ----"

# Ensure correct permissions
sudo chown -R www-data:www-data /var/www/html/BELLAGENT_FE2
sudo chmod -R 755 /var/www/html/BELLAGENT_FE2

# Restart nginx if running
if systemctl is-active --quiet nginx; then
  echo "Restarting Nginx..."
  sudo systemctl restart nginx
else
  echo "Nginx is not running, skipping restart."
fi

echo "AfterInstall completed."
