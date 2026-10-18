#!/bin/bash

EMAIL="hr-1791099733@acme.com"
PASSWORD="Test123!@#"

echo "Logging in..."
TOKEN=$(curl -s -X POST http://localhost:8000/api/apps/hrms/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}" \
  | python3 -c "import sys,json; print(json.load(sys.stdin).get('data',{}).get('token',''))" 2>/dev/null)

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed — check credentials"
  exit 1
fi

echo "✅ Token: ${TOKEN:0:30}..."
echo ""

# Test endpoints — NOTE: variable renamed from PATH to ENDPOINT_PATH
for ep in \
  "GET /apps/hrms/dashboard" \
  "GET /apps/hrms/employees" \
  "GET /apps/hrms/departments" \
  "GET /apps/hrms/attendance" \
  "GET /apps/hrms/leaves" \
  "GET /apps/hrms/salary-slips" \
  "GET /apps/hrms/settings" \
; do
  METHOD=$(echo "$ep" | cut -d' ' -f1)
  ENDPOINT_PATH=$(echo "$ep" | cut -d' ' -f2)
  STATUS=$(curl -s -o /dev/null -w "%{http_code}" \
    -X "$METHOD" "http://localhost:8000$ENDPOINT_PATH" \
    -H "Authorization: Bearer $TOKEN")
  
  if [ "$STATUS" = "200" ]; then
    echo "  ✅ $METHOD $ENDPOINT_PATH → $STATUS"
  else
    echo "  ❌ $METHOD $ENDPOINT_PATH → $STATUS"
  fi
done
