#!/bin/bash

# Test script for Character.AI to OpenAI API Proxy
# Replace YOUR_DEPLOYMENT_URL with your actual Vercel deployment URL

API_URL="${API_URL:-http://localhost:3000}"
TOKEN="4dc521360661063088e29f4fcbf46350db470923"
CHARACTER_ID="iV5qb8ttzD7Ytl69U_-ONcW2tW_lrFrOVKExyKJHlJM"

echo "Testing Character.AI to OpenAI API Proxy"
echo "=========================================="
echo ""

echo "1. Testing non-streaming request..."
curl -X POST "$API_URL/v1/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "model": "'"$CHARACTER_ID"'",
    "messages": [
      {"role": "user", "content": "Hello! What is your name?"}
    ],
    "stream": false
  }' | jq '.'

echo ""
echo ""
echo "2. Testing streaming request..."
curl -X POST "$API_URL/v1/chat/completions" \
  -H "Content-Type": application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "model": "'"$CHARACTER_ID"'",
    "messages": [
      {"role": "user", "content": "Tell me a short joke"}
    ],
    "stream": true
  }'

echo ""
echo ""
echo "3. Testing with conversation history..."
curl -X POST "$API_URL/v1/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "model": "'"$CHARACTER_ID"'",
    "messages": [
      {"role": "user", "content": "My name is Alex"},
      {"role": "assistant", "content": "Nice to meet you, Alex!"},
      {"role": "user", "content": "What is my name?"}
    ],
    "stream": false
  }' | jq '.'

echo ""
echo ""
echo "4. Testing error handling (invalid token)..."
curl -X POST "$API_URL/v1/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer invalid_token_12345" \
  -d '{
    "model": "'"$CHARACTER_ID"'",
    "messages": [
      {"role": "user", "content": "Hello"}
    ]
  }' | jq '.'

echo ""
echo ""
echo "Tests completed!"
