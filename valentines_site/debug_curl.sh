#!/bin/bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjp7ImlkIjoiNjk4ZDliMjYyNDljMWQ4ZmNlNTExMGQ0In0sImlhdCI6MTc3MDg4Nzk3NSwiZXhwIjoxNzcwODkxNTc1fQ.mubIs5PKZXoOA3hfjVJX94k2qiRaYdiLThutVNzlH9g"
RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" -H "x-auth-token: $TOKEN" -d '{"message":"test delete"}' http://localhost:3000/api/proposals)
echo "Create Response: $RESPONSE"
ID=$(echo $RESPONSE | grep -o '"_id":"[^"]*' | cut -d'"' -f4)
echo "ID: $ID"
curl -v -X DELETE -H "x-auth-token: $TOKEN" http://localhost:3000/api/proposals/$ID
