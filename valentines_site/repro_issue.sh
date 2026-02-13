#!/bin/bash
# 1. Register/Login to get Token
echo "Logging in..."
AUTH_RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" -d '{"username":"debug_user','password':"password"}' http://localhost:3000/api/auth/register)

# Check if register failed (maybe user exists), try login
if [[ $AUTH_RESPONSE != *"token"* ]]; then
    echo "Register failed, trying login..."
    AUTH_RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" -d '{"username":"debug_user","password":"password"}' http://localhost:3000/api/auth/login)
fi

TOKEN=$(echo $AUTH_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "Token: $TOKEN"

if [ -z "$TOKEN" ]; then
    echo "Failed to get token. Response: $AUTH_RESPONSE"
    exit 1
fi

# 2. Create Proposal
echo "Creating Proposal..."
CREATE_RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" -H "x-auth-token: $TOKEN" -d '{"message":"test proposal"}' http://localhost:3000/api/proposals)
echo "Create Response: $CREATE_RESPONSE"

ID=$(echo $CREATE_RESPONSE | grep -o '"_id":"[^"]*' | cut -d'"' -f4)
echo "Proposal ID: $ID"

if [ -z "$ID" ]; then
    echo "Failed to create proposal."
    exit 1
fi

# 3. Delete Proposal
echo "Deleting Proposal..."
DELETE_RESPONSE=$(curl -s -X DELETE -H "x-auth-token: $TOKEN" http://localhost:3000/api/proposals/$ID)
echo "Delete Response: $DELETE_RESPONSE"
