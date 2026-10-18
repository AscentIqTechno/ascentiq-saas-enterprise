#!/bin/bash

BASE="http://localhost:8000"
EMAIL="hr-1791099733@acme.com"
PASSWORD="Test123!@#"

TOKEN=$(curl -s -X POST "$BASE/api/apps/hrms/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}" \
  | python3 -c "import sys,json; print(json.load(sys.stdin).get('data',{}).get('token',''))" 2>/dev/null)

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed"
  exit 1
fi

echo "✅ Token acquired: ${TOKEN:0:30}..."
echo ""

for endpoint in \
  /api/apps/hrms/dashboard \
  /api/apps/hrms/employees \
  /api/apps/hrms/departments \
  /api/apps/hrms/attendance \
  /api/apps/hrms/leaves \
  /api/apps/hrms/salary-slips \
  /api/apps/hrms/settings \
  /api/apps/hrms/auth/me \
; do
  http_code=$(curl -s -o /dev/null -w "%{http_code}" \
    -H "Authorization: Bearer $TOKEN" \
    "$BASE$endpoint")
  echo "  $http_code  $endpoint"
done
