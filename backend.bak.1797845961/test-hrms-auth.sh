#!/bin/bash
# HRMS auth test — no zsh escaping needed

EMAIL="hr-$(date +%s)@acme.com"
PASSWORD="Test123!@#"
ORG="Acme Corp 2"

echo "Testing with: $EMAIL"
echo ""

# ─── REGISTER ───
echo "═══ REGISTER ═══"
REGISTER_RESPONSE=$(curl -s -X POST http://localhost:8000/api/apps/hrms/auth/register \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Test HR Manager\",
    \"email\": \"$EMAIL\",
    \"password\": \"$PASSWORD\",
    \"organizationName\": \"$ORG\"
  }")

echo "$REGISTER_RESPONSE" | python3 -c "
import sys, json
d = json.load(sys.stdin)
print('success:', d.get('success'))
print('message:', d.get('message'))
if d.get('data', {}).get('user'):
    u = d['data']['user']
    print('role:', u.get('role'))
    print('isOwner:', u.get('isOwner'))
    print('tenant:', d['data']['tenant']['name'])
    print('tenantSlug:', d['data']['tenant']['slug'])
    print('trialEnd:', d.get('data', {}).get('trialEnd'))
"

echo ""
echo "═══ LOGIN ═══"
curl -s -X POST http://localhost:8000/api/apps/hrms/auth/login \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$EMAIL\",
    \"password\": \"$PASSWORD\"
  }" | python3 -c "
import sys, json
d = json.load(sys.stdin)
print('success:', d.get('success'))
print('message:', d.get('message'))
if d.get('data', {}).get('token'):
    print('token:', d['data']['token'][:50] + '...')
    print('user:', d['data']['user']['name'], '| role:', d['data']['user']['role'])
"
