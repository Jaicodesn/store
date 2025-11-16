#!/bin/bash

# Automated Feature Testing Script
# Tests all major features of the e-commerce platform

set -e

echo "🧪 Starting Automated Feature Tests..."
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:3000"
API_URL="$BASE_URL/api"

# Test counter
PASSED=0
FAILED=0

# Function to test HTTP endpoint
test_endpoint() {
    local name=$1
    local url=$2
    local expected_status=${3:-200}
    
    echo -n "Testing: $name ... "
    
    status=$(curl -s -o /dev/null -w "%{http_code}" "$url")
    
    if [ "$status" -eq "$expected_status" ]; then
        echo -e "${GREEN}✓ PASSED${NC} (HTTP $status)"
        ((PASSED++))
    else
        echo -e "${RED}✗ FAILED${NC} (Expected $expected_status, got $status)"
        ((FAILED++))
    fi
}

# Function to test API endpoint with JSON
test_api_endpoint() {
    local name=$1
    local url=$2
    local method=${3:-GET}
    
    echo -n "Testing API: $name ... "
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "\n%{http_code}" "$url")
        status=$(echo "$response" | tail -n1)
        body=$(echo "$response" | sed \$d)
    else
        response=$(curl -s -w "\n%{http_code}" -X "$method" "$url" -H "Content-Type: application/json")
        status=$(echo "$response" | tail -n1)
        body=$(echo "$response" | sed \$d)
    fi
    
    if [ "$status" -eq 200 ] || [ "$status" -eq 201 ]; then
        echo -e "${GREEN}✓ PASSED${NC} (HTTP $status)"
        ((PASSED++))
    else
        echo -e "${RED}✗ FAILED${NC} (HTTP $status)"
        echo "  Response: $body"
        ((FAILED++))
    fi
}

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Testing Core Application"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Test main pages
test_endpoint "Homepage" "$BASE_URL"
test_endpoint "English homepage" "$BASE_URL/en"
test_endpoint "Spanish homepage" "$BASE_URL/es"
test_endpoint "French homepage" "$BASE_URL/fr"
test_endpoint "Cart page" "$BASE_URL/en/cart"
test_endpoint "Returns page" "$BASE_URL/en/returns"
test_endpoint "Admin page" "$BASE_URL/admin"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Testing API Endpoints"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Test API endpoints
test_api_endpoint "Products API" "$API_URL/products"
test_api_endpoint "Health check" "$API_URL/health"
test_api_endpoint "Readiness check" "$API_URL/ready"
test_api_endpoint "Metrics endpoint" "$API_URL/metrics"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Testing Database Connection"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Test database via health endpoint
echo -n "Testing database connectivity ... "
health_response=$(curl -s "$API_URL/health")
if echo "$health_response" | grep -q '"status":"healthy"'; then
    echo -e "${GREEN}✓ PASSED${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ FAILED${NC}"
    echo "  Response: $health_response"
    ((FAILED++))
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Testing Multi-Language Support"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Test language redirects
languages=("en" "es" "fr" "de" "it" "pt" "ja" "zh" "ar" "hi" "ru")
for lang in "${languages[@]}"; do
    test_endpoint "Language: $lang" "$BASE_URL/$lang"
done

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Testing Docker Services"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Check Docker services
echo -n "Checking PostgreSQL ... "
if docker-compose ps postgres | grep -q "Up"; then
    echo -e "${GREEN}✓ RUNNING${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ NOT RUNNING${NC}"
    ((FAILED++))
fi

echo -n "Checking Redis ... "
if docker-compose ps redis | grep -q "Up"; then
    echo -e "${GREEN}✓ RUNNING${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ NOT RUNNING${NC}"
    ((FAILED++))
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Testing Performance"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Test response time
echo -n "Testing homepage response time ... "
start_time=$(date +%s%N)
curl -s "$BASE_URL" > /dev/null
end_time=$(date +%s%N)
elapsed=$((($end_time - $start_time) / 1000000))

if [ $elapsed -lt 1000 ]; then
    echo -e "${GREEN}✓ PASSED${NC} (${elapsed}ms)"
    ((PASSED++))
elif [ $elapsed -lt 2000 ]; then
    echo -e "${YELLOW}⚠ SLOW${NC} (${elapsed}ms)"
    ((PASSED++))
else
    echo -e "${RED}✗ TOO SLOW${NC} (${elapsed}ms)"
    ((FAILED++))
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Test Summary"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

TOTAL=$((PASSED + FAILED))
echo "Total tests: $TOTAL"
echo -e "${GREEN}Passed: $PASSED${NC}"
echo -e "${RED}Failed: $FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 All tests passed!${NC}"
    echo ""
    echo "Your application is working correctly!"
    echo ""
    echo "Next steps:"
    echo "  1. Test features manually in browser"
    echo "  2. Try a test payment with Stripe"
    echo "  3. Test AI chat functionality"
    echo "  4. Check admin dashboard"
    echo ""
    exit 0
else
    echo -e "${RED}⚠️  Some tests failed.${NC}"
    echo ""
    echo "Common issues:"
    echo "  - Check if all Docker services are running: docker-compose ps"
    echo "  - Check if .env file is configured correctly"
    echo "  - Check if database is initialized: npx prisma db push"
    echo "  - Check application logs: docker-compose logs app"
    echo ""
    exit 1
fi
