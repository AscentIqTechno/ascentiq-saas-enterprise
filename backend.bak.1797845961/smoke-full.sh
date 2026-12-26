#!/usr/bin/env bash
set -u
BASE="http://localhost:8000"
PASS=0; FAIL=0
check() {
  local name="$1" expected="$2" actual="$3"
  if [[ "$actual" == "$expected" ]]; then
    echo "  ✅ $name ($actual)"; ((PASS++))
  else
    echo "  ❌ $name — expected $expected, got $actual"; ((FAIL++))
  fi
}
code() { curl -s -o /dev/null -w "%{http_code}" "$@"; }

echo ""
echo "══ AscentIQ Smoke Test ══"
echo ""
echo "── Public ──"
check "GET /health"                    200 "$(code $BASE/health)"
check "GET /api"                       200 "$(code $BASE/api)"
check "GET /api/public/config"         200 "$(code $BASE/api/public/config)"
check "GET /api/products"              200 "$(code $BASE/api/products)"
check "GET /api/products/categories"   200 "$(code $BASE/api/products/categories)"
check "GET /api/products/builder"      200 "$(code $BASE/api/products/builder)"
echo ""
echo "── Auth public ──"
check "POST login (bad creds)"         401 "$(code -X POST $BASE/api/auth/login -H 'Content-Type: application/json' -d '{\"email\":\"x@x.com\",\"password\":\"bad\"}')"

MASTER_TOKEN=$(curl -s -X POST $BASE/api/auth/login -H "Content-Type: application/json" -d '{"email":"ascentiqtechno@gmail.com","password":"admin123"}' | python3 -c "import sys,json; print(json.load(sys.stdin).get('data',{}).get('accessToken',''))")
if [[ -z "$MASTER_TOKEN" ]]; then echo "❌ Master login failed"; exit 1; fi
echo "  ✅ Master login OK (${MASTER_TOKEN:0:24}...)"
A="Authorization: Bearer $MASTER_TOKEN"

echo ""
echo "── Auth protected ──"
check "GET /auth/me"                   200 "$(code $BASE/api/auth/me -H "$A")"
check "GET /auth/me (no token)"        401 "$(code $BASE/api/auth/me)"
check "GET /auth/sessions"             200 "$(code $BASE/api/auth/sessions -H "$A")"
echo ""
echo "── Admin ──"
check "GET /admin/settings"            200 "$(code $BASE/api/admin/settings -H "$A")"
check "GET /admin/settings (no token)" 401 "$(code $BASE/api/admin/settings)"
echo ""
echo "── CMS ──"
check "GET /cms"                       200 "$(code $BASE/api/cms -H "$A")"
check "GET /cms/homepage"              200 "$(code $BASE/api/cms/homepage -H "$A")"
check "GET /cms/homepage (no token)"   401 "$(code $BASE/api/cms/homepage)"
echo ""
echo "── Products admin ──"
check "GET /products/admin/all"        200 "$(code $BASE/api/products/admin/all -H "$A")"
echo ""
echo "── Tenants ──"
check "GET /tenants"                   200 "$(code $BASE/api/tenants -H "$A")"
check "GET /tenants/apps/available"    200 "$(code $BASE/api/tenants/apps/available -H "$A")"
echo ""
echo "── 404 ──"
check "GET /api/unknown"               404 "$(code $BASE/api/unknown)"
echo ""
echo "════════════════════════════════════════"
echo "  Result: $PASS passed, $FAIL failed"
echo "════════════════════════════════════════"
echo ""
exit $FAIL
