#!/bin/bash

EMAIL="hr-$(date +%s)@acme.com"
PASS="Test123!@#"

echo "Registering: $EMAIL"
echo ""

curl -s -X POST http://localhost:8000/api/apps/hrms/auth/register \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"HR Test\",
    \"email\": \"$EMAIL\",
    \"password\": \"$PASS\",
    \"organizationName\": \"Acme HR Ltd\"
  }" | python3 -m json.tool | head -25

echo ""
echo "═══════════════════════════════════════════"
echo "  HRMS Login Credentials"
echo "═══════════════════════════════════════════"
echo "  URL:      http://localhost:5173/apps/hrms/login"
echo "  Email:    $EMAIL"
echo "  Password: $PASS"
echo "═══════════════════════════════════════════"
