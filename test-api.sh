#!/bin/bash

# NumberSort API Testing Script
# This script tests all endpoints and validates responses

echo "🧪 Testing NumberSort API..."
echo "============================"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counter
TEST_COUNT=0
PASS_COUNT=0
FAIL_COUNT=0

# Function to run test and check result
run_test() {
    local test_name="$1"
    local command="$2"
    local expected_pattern="$3"
    
    TEST_COUNT=$((TEST_COUNT + 1))
    echo -e "${BLUE}Test $TEST_COUNT: $test_name${NC}"
    echo "Command: $command"
    
    response=$(eval "$command")
    echo "Response: $response"
    
    if echo "$response" | grep -q "$expected_pattern"; then
        echo -e "${GREEN}✅ PASS${NC}"
        PASS_COUNT=$((PASS_COUNT + 1))
    else
        echo -e "${RED}❌ FAIL - Expected pattern '$expected_pattern' not found${NC}"
        FAIL_COUNT=$((FAIL_COUNT + 1))
    fi
    echo ""
}

# Test 1: Health endpoint
run_test "Health Check Endpoint" \
    "curl -s http://localhost:3000/health" \
    '"status":"UP"'

# Test 2: API information endpoint
run_test "API Information Endpoint" \
    "curl -s http://localhost:3000/api" \
    '"message":"NumberSort API"'

# Test 3: Root endpoint
run_test "Root Endpoint" \
    "curl -s http://localhost:3000/" \
    '"message":"NumberSort Application - Powered by Slingshot"'

# Test 4: Basic sorting (default quicksort, ascending)
run_test "Basic Sorting - Quicksort Ascending" \
    "curl -s -X POST http://localhost:3000/api/sort -H 'Content-Type: application/json' -d '{\"numbers\": [64, 34, 25, 12, 22, 11, 90]}'" \
    '"output":\[11,12,22,25,34,64,90\]'

# Test 5: Mergesort descending
run_test "Mergesort Descending" \
    "curl -s -X POST http://localhost:3000/api/sort -H 'Content-Type: application/json' -d '{\"numbers\": [5, 2, 8, 1, 9], \"algorithm\": \"mergesort\", \"order\": \"desc\"}'" \
    '"output":\[9,8,5,2,1\]'

# Test 6: Bubblesort with negative numbers
run_test "Bubblesort with Negative Numbers" \
    "curl -s -X POST http://localhost:3000/api/sort -H 'Content-Type: application/json' -d '{\"numbers\": [-5, 0, 42, -12, 7, 100, -3], \"algorithm\": \"bubblesort\", \"order\": \"asc\"}'" \
    '"output":\[-12,-5,-3,0,7,42,100\]'

# Test 7: Error handling - empty request
run_test "Error Handling - Empty Request" \
    "curl -s -X POST http://localhost:3000/api/sort -H 'Content-Type: application/json' -d '{}'" \
    '"error"'

# Test 8: Error handling - invalid algorithm
run_test "Error Handling - Invalid Algorithm" \
    "curl -s -X POST http://localhost:3000/api/sort -H 'Content-Type: application/json' -d '{\"numbers\": [1, 2, 3], \"algorithm\": \"invalidalgorithm\"}'" \
    '"error"'

# Test 9: Error handling - 404 endpoint
run_test "Error Handling - 404 Not Found" \
    "curl -s http://localhost:3000/nonexistent" \
    '"error":"Not Found"'

# Test 10: Large array sorting
run_test "Large Array Sorting" \
    "curl -s -X POST http://localhost:3000/api/sort -H 'Content-Type: application/json' -d '{\"numbers\": [100, 50, 75, 25, 90, 10, 80, 30, 70, 40, 60, 20, 85, 15, 95, 5]}'" \
    '"count":16'

# Test 11: Single number array
run_test "Single Number Array" \
    "curl -s -X POST http://localhost:3000/api/sort -H 'Content-Type: application/json' -d '{\"numbers\": [42]}'" \
    '"output":\[42\]'

# Test 12: Decimal numbers
run_test "Decimal Numbers Sorting" \
    "curl -s -X POST http://localhost:3000/api/sort -H 'Content-Type: application/json' -d '{\"numbers\": [3.14, 2.71, 1.41, 1.73]}'" \
    '"output":\[1.41,1.73,2.71,3.14\]'

echo "============================"
echo -e "${BLUE}📊 Test Summary${NC}"
echo "============================"
echo -e "Total Tests: ${YELLOW}$TEST_COUNT${NC}"
echo -e "Passed: ${GREEN}$PASS_COUNT${NC}"
echo -e "Failed: ${RED}$FAIL_COUNT${NC}"

if [ $FAIL_COUNT -eq 0 ]; then
    echo -e "${GREEN}🎉 All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}❌ Some tests failed. Please check the API implementation.${NC}"
    exit 1
fi