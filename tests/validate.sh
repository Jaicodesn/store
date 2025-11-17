#!/bin/bash

# TrendPad E-commerce Site - Validation Script
# Tests all routes and features

echo "🧪 TrendPad - Feature Validation Test"
echo "======================================"
echo ""

BASE_URL="http://localhost:3000"
FAILED_TESTS=()
PASSED_TESTS=0
TOTAL_TESTS=0

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test a route
test_route() {
    local route=$1
    local description=$2
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    response=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}${route}")
    
    if [ "$response" = "200" ]; then
        echo -e "${GREEN}✅ PASS${NC} - ${description}: ${route}"
        PASSED_TESTS=$((PASSED_TESTS + 1))
    else
        echo -e "${RED}❌ FAIL${NC} - ${description}: ${route} (HTTP ${response})"
        FAILED_TESTS+=("${route} - Expected 200, got ${response}")
    fi
}

# Test redirect
test_redirect() {
    local route=$1
    local description=$2
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    response=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}${route}")
    
    if [ "$response" = "307" ] || [ "$response" = "200" ]; then
        echo -e "${GREEN}✅ PASS${NC} - ${description}: ${route}"
        PASSED_TESTS=$((PASSED_TESTS + 1))
    else
        echo -e "${RED}❌ FAIL${NC} - ${description}: ${route} (HTTP ${response})"
        FAILED_TESTS+=("${route} - Expected 307/200, got ${response}")
    fi
}

echo "📄 Testing Main Pages..."
echo "------------------------"
test_route "/en" "Homepage"
test_route "/en/about" "About Page"
test_route "/en/careers" "Careers Page"
test_route "/en/help" "Help Page"
test_route "/en/shipping" "Shipping Page"
test_route "/en/refunds" "Refunds Page"
test_route "/en/terms" "Terms Page"
test_route "/en/privacy" "Privacy Page"
test_route "/en/returns" "Returns Page"
echo ""

echo "🛍️  Testing Shop Pages..."
echo "------------------------"
test_route "/en/shop" "Main Shop"
test_route "/en/shop/women" "Women's Shop"
test_route "/en/shop/men" "Men's Shop"
test_route "/en/shop/kids" "Kids' Shop"
echo ""

echo "👗 Testing Women's Subcategories..."
echo "----------------------------------"
test_route "/en/shop/women/sarees" "Women Sarees"
test_route "/en/shop/women/silk-sarees" "Women Silk Sarees"
test_route "/en/shop/women/cotton-sarees" "Women Cotton Sarees"
test_route "/en/shop/women/designer-sarees" "Women Designer Sarees"
test_route "/en/shop/women/dresses" "Women Dresses"
test_route "/en/shop/women/tops" "Women Tops"
test_route "/en/shop/women/bottoms" "Women Bottoms"
test_route "/en/shop/women/outerwear" "Women Outerwear"
test_route "/en/shop/women/salwar-suits" "Women Salwar Suits"
test_route "/en/shop/women/salwar-kameez" "Women Salwar Kameez"
test_route "/en/shop/women/patiala-suits" "Women Patiala Suits"
test_route "/en/shop/women/lehengas-ghagras" "Women Lehengas & Ghagras"
test_route "/en/shop/women/kurtis-kurtas" "Women Kurtis & Kurtas"
test_route "/en/shop/women/dupattas-stoles" "Women Dupattas & Stoles"
test_route "/en/shop/women/ethnic-outerwear" "Women Ethnic Outerwear"
test_route "/en/shop/women/jewelry-accessories" "Women Jewelry & Accessories"
echo ""

echo "👔 Testing Men's Subcategories..."
echo "--------------------------------"
test_route "/en/shop/men/shirts" "Men Shirts"
test_route "/en/shop/men/pants" "Men Pants"
test_route "/en/shop/men/jackets" "Men Jackets"
test_route "/en/shop/men/shoes" "Men Shoes"
test_route "/en/shop/men/kurtas-sherwanis" "Men Kurtas & Sherwanis"
test_route "/en/shop/men/pathani-suits" "Men Pathani Suits"
test_route "/en/shop/men/nehru-jackets" "Men Nehru Jackets"
test_route "/en/shop/men/dhotis-mundus" "Men Dhotis & Mundus"
test_route "/en/shop/men/ethnic-pants" "Men Ethnic Pants"
test_route "/en/shop/men/traditional-shirts" "Men Traditional Shirts"
test_route "/en/shop/men/indo-western" "Men Indo-Western"
test_route "/en/shop/men/accessories" "Men Accessories"
echo ""

echo "👶 Testing Kids' Subcategories..."
echo "--------------------------------"
test_route "/en/shop/kids/boys" "Kids Boys"
test_route "/en/shop/kids/girls" "Kids Girls"
test_route "/en/shop/kids/baby" "Kids Baby"
test_route "/en/shop/kids/shoes" "Kids Shoes"
test_route "/en/shop/kids/boys-kurta-sets" "Kids Boys Kurta Sets"
test_route "/en/shop/kids/girls-lehengas" "Kids Girls Lehengas"
test_route "/en/shop/kids/ethnic-dresses" "Kids Ethnic Dresses"
test_route "/en/shop/kids/traditional-wear" "Kids Traditional Wear"
test_route "/en/shop/kids/festive-collections" "Kids Festive Collections"
test_route "/en/shop/kids/accessories" "Kids Accessories"
echo ""

echo "👤 Testing User Pages..."
echo "------------------------"
test_route "/en/account" "Account Page"
test_route "/en/cart" "Cart Page"
test_route "/en/wishlist" "Wishlist Page"
test_route "/en/orders" "Orders Page"
test_route "/en/admin" "Admin Page"
echo ""

echo "🌍 Testing Internationalization..."
echo "--------------------------------"
test_redirect "/" "Root Redirect"
test_redirect "/shop" "Shop Redirect"
test_redirect "/about" "About Redirect"
echo ""

echo "🔌 Testing API Endpoints..."
echo "--------------------------"
test_route "/api/health" "Health Check"
test_route "/api/ready" "Ready Check"
test_route "/api/metrics" "Metrics"
echo ""

echo "======================================"
echo "📊 Test Results Summary"
echo "======================================"
echo -e "Total Tests: ${TOTAL_TESTS}"
echo -e "${GREEN}Passed: ${PASSED_TESTS}${NC}"
echo -e "${RED}Failed: ${#FAILED_TESTS[@]}${NC}"
echo ""

if [ ${#FAILED_TESTS[@]} -gt 0 ]; then
    echo -e "${RED}Failed Tests:${NC}"
    for test in "${FAILED_TESTS[@]}"; do
        echo "  - ${test}"
    done
    echo ""
    exit 1
else
    echo -e "${GREEN}🎉 All tests passed!${NC}"
    exit 0
fi
