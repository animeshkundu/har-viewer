#!/bin/bash

echo "================================"
echo "HAR Viewer - Comprehensive Test & Build Check"
echo "================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Run Tests
echo "Step 1: Running tests..."
echo "------------------------"
npm run test
TEST_EXIT=$?
echo ""

if [ $TEST_EXIT -eq 0 ]; then
    echo -e "${GREEN}✓ Tests passed${NC}"
else
    echo -e "${RED}✗ Tests failed${NC}"
fi
echo ""

# Step 2: Run Linter
echo "Step 2: Running linter..."
echo "------------------------"
npm run lint
LINT_EXIT=$?
echo ""

if [ $LINT_EXIT -eq 0 ]; then
    echo -e "${GREEN}✓ Linting passed${NC}"
else
    echo -e "${RED}✗ Linting failed${NC}"
fi
echo ""

# Step 3: Run Coverage
echo "Step 3: Running test coverage..."
echo "--------------------------------"
npm run test:coverage
COVERAGE_EXIT=$?
echo ""

if [ $COVERAGE_EXIT -eq 0 ]; then
    echo -e "${GREEN}✓ Coverage check passed${NC}"
else
    echo -e "${RED}✗ Coverage check failed${NC}"
fi
echo ""

# Step 4: Build
echo "Step 4: Running build..."
echo "------------------------"
npm run build
BUILD_EXIT=$?
echo ""

if [ $BUILD_EXIT -eq 0 ]; then
    echo -e "${GREEN}✓ Build passed${NC}"
else
    echo -e "${RED}✗ Build failed${NC}"
fi
echo ""

# Final Summary
echo "================================"
echo "Summary"
echo "================================"
echo -e "Tests:    $([ $TEST_EXIT -eq 0 ] && echo "${GREEN}✓${NC}" || echo "${RED}✗${NC}")"
echo -e "Linting:  $([ $LINT_EXIT -eq 0 ] && echo "${GREEN}✓${NC}" || echo "${RED}✗${NC}")"
echo -e "Coverage: $([ $COVERAGE_EXIT -eq 0 ] && echo "${GREEN}✓${NC}" || echo "${RED}✗${NC}")"
echo -e "Build:    $([ $BUILD_EXIT -eq 0 ] && echo "${GREEN}✓${NC}" || echo "${RED}✗${NC}")"
echo ""

# Exit with error if any step failed
if [ $TEST_EXIT -ne 0 ] || [ $LINT_EXIT -ne 0 ] || [ $COVERAGE_EXIT -ne 0 ] || [ $BUILD_EXIT -ne 0 ]; then
    exit 1
fi

exit 0
