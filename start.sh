#!/bin/bash
# Move to the script's directory
cd "$(dirname "$0")"

echo "========================================="
echo "  Booting Santosh's Portfolio Website"
echo "  Access at: http://localhost:8000"
echo "========================================="

# Start standard Python HTTP server
python3 -m http.server 8000
