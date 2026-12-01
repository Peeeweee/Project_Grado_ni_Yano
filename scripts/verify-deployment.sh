#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${1:-http://localhost:8080}"

echo "=== Verifying Grado ni Yano Deployment at $BASE_URL ==="

echo -e "\n1. Checking Docker containers..."
docker compose ps

echo -e "\n2. Testing GET $BASE_URL/api/health ..."
curl -fsS "$BASE_URL/api/health"
echo ""

echo -e "\n3. Testing GET $BASE_URL/api/colleges ..."
curl -fsS "$BASE_URL/api/colleges" | head -c 300
echo -e "\n..."

echo -e "\n4. Testing POST /api/records (PostgreSQL write)..."
CREATED=$(curl -fsS -X POST "$BASE_URL/api/records" \
  -H "Content-Type: application/json" \
  -d '{
    "studentName":"ICE415 Verification Test",
    "campus":"Obrero Campus (Main)",
    "collegeName":"College of Information and Computing",
    "programName":"BS in Computer Science (Specialization: Data Science)",
    "termName":"First Year - 1st Semester",
    "gwa":1.25,
    "totalUnits":23,
    "totalWeightedPoints":28.75,
    "remarks":"PASSED",
    "honorStatus":"University Scholar",
    "items":[{"code":"GE 111","title":"Purposive Communication","unit":3,"grade":"1.25","product":3.75}]
  }')
echo "$CREATED"

RECORD_ID=$(echo "$CREATED" | sed -n 's/.*"id":\([0-9]*\).*/\1/p')
echo "Created record ID: $RECORD_ID"

echo -e "\n5. Cleaning up test record..."
curl -fsS -X DELETE "$BASE_URL/api/records/$RECORD_ID"
echo -e "\n\nAll deployment checks PASSED!"
