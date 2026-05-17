#!/bin/bash

echo "🧪 Testing Bulk SMS Backend Flow"
echo "================================"

BASE_URL="http://localhost:3000"

echo ""
echo "1️⃣  Testing Health Check..."
curl -X GET "$BASE_URL/health" -H "Content-Type: application/json"
echo ""

echo ""
echo "2️⃣  Testing Database Connection (Count Subscribers)..."
curl -X GET "$BASE_URL/test-db" -H "Content-Type: application/json"
echo ""

echo ""
echo "3️⃣  Creating a subscriber (Phone: 254712345678)..."
curl -X POST "$BASE_URL/subscribers" \
  -H "Content-Type: application/json" \
  -d '{"phone":"254712345678"}'
echo ""

echo ""
echo "4️⃣  Verifying subscriber was created..."
curl -X GET "$BASE_URL/test-db" -H "Content-Type: application/json"
echo ""

echo ""
echo "5️⃣  Sending SMS to all subscribers..."
curl -X POST "$BASE_URL/send-sms" \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello from your Bulk SMS System"}'
echo ""

echo ""
echo "✅ Test flow complete!"
echo "Check the smsWorker output to see if jobs were processed."
