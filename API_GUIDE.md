# NumberSort Application - API Guide

## Overview

The NumberSort Application is a RESTful API service powered by the Slingshot framework, developed by Publicis Sapient. This application provides number sorting capabilities with multiple algorithms and comprehensive health monitoring.

**Version:** 1.0.0  
**Author:** Publicis Sapient  
**Framework:** Slingshot  

## Base URL
```
http://localhost:3000
```

## Available Endpoints

### 1. Root Endpoint (`/`)
**Method:** GET  
**Purpose:** Get basic application information and available endpoints

**Request:**
```bash
curl http://localhost:3000/
```

**Response:**
```json
{
  "message": "NumberSort Application - Powered by Slingshot",
  "author": "Publicis Sapient",
  "version": "1.0.0",
  "endpoints": {
    "health": "/health",
    "api": "/api",
    "sort": "/api/sort"
  },
  "timestamp": "2026-02-10T07:40:50.660Z"
}
```

### 2. Health Check Endpoint (`/health`)
**Method:** GET  
**Purpose:** Monitor application health and uptime

**Request:**
```bash
curl http://localhost:3000/health
```

**Response:**
```json
{
  "status": "UP",
  "timestamp": "2026-02-10T07:40:50.660Z",
  "uptime": "2h 15m 30s",
  "environment": "development",
  "version": "1.0.0",
  "memory": {
    "used": "45.2 MB",
    "total": "128 MB"
  },
  "system": {
    "platform": "darwin",
    "nodeVersion": "v22.20.0"
  }
}
```

**Health Status Indicators:**
- `UP`: Application is running normally
- `DOWN`: Application is experiencing issues
- `DEGRADED`: Application is running but with reduced performance

### 3. API Information Endpoint (`/api`)
**Method:** GET  
**Purpose:** Get detailed API documentation and endpoint information

**Request:**
```bash
curl http://localhost:3000/api
```

**Response:**
```json
{
  "name": "NumberSort API",
  "version": "1.0.0",
  "description": "RESTful API for sorting numbers with multiple algorithms",
  "endpoints": {
    "/api/sort": {
      "method": "POST",
      "description": "Sort an array of numbers",
      "parameters": {
        "numbers": "array of numbers (required)",
        "algorithm": "sorting algorithm (optional: quicksort, mergesort, bubblesort)",
        "order": "sort order (optional: asc, desc)"
      }
    }
  },
  "supportedAlgorithms": ["quicksort", "mergesort", "bubblesort"],
  "defaultAlgorithm": "quicksort",
  "defaultOrder": "asc"
}
```

### 4. Number Sorting Endpoint (`/api/sort`)
**Method:** POST  
**Purpose:** Sort an array of numbers using specified algorithm and order

**Request Format:**
```json
{
  "numbers": [64, 34, 25, 12, 22, 11, 90],
  "algorithm": "quicksort",
  "order": "asc"
}
```

**Parameters:**
- `numbers` (required): Array of numbers to sort
- `algorithm` (optional): Sorting algorithm - `quicksort`, `mergesort`, or `bubblesort` (default: `quicksort`)
- `order` (optional): Sort order - `asc` or `desc` (default: `asc`)

**Example Requests:**

#### Basic Sorting (Ascending Quicksort)
```bash
curl -X POST http://localhost:3000/api/sort \
  -H "Content-Type: application/json" \
  -d '{
    "numbers": [64, 34, 25, 12, 22, 11, 90]
  }'
```

#### Descending Mergesort
```bash
curl -X POST http://localhost:3000/api/sort \
  -H "Content-Type: application/json" \
  -d '{
    "numbers": [64, 34, 25, 12, 22, 11, 90],
    "algorithm": "mergesort",
    "order": "desc"
  }'
```

#### Bubblesort with Mixed Numbers
```bash
curl -X POST http://localhost:3000/api/sort \
  -H "Content-Type: application/json" \
  -d '{
    "numbers": [-5, 0, 42, -12, 7, 100, -3],
    "algorithm": "bubblesort",
    "order": "asc"
  }'
```

**Response Format:**
```json
{
  "success": true,
  "data": {
    "original": [64, 34, 25, 12, 22, 11, 90],
    "sorted": [11, 12, 22, 25, 34, 64, 90],
    "algorithm": "quicksort",
    "order": "asc",
    "executionTime": "2.45ms",
    "arraySize": 7
  },
  "timestamp": "2026-02-10T07:40:50.660Z"
}
```

## Error Handling

### Common Error Responses

#### 400 Bad Request - Invalid Input
```json
{
  "success": false,
  "error": {
    "code": "INVALID_INPUT",
    "message": "Numbers array is required and must contain at least one number",
    "details": {
      "field": "numbers",
      "received": "undefined",
      "expected": "array of numbers"
    }
  },
  "timestamp": "2026-02-10T07:40:50.660Z"
}
```

#### 400 Bad Request - Invalid Algorithm
```json
{
  "success": false,
  "error": {
    "code": "INVALID_ALGORITHM",
    "message": "Unsupported sorting algorithm",
    "details": {
      "field": "algorithm",
      "received": "invalidalgorithm",
      "supported": ["quicksort", "mergesort", "bubblesort"]
    }
  },
  "timestamp": "2026-02-10T07:40:50.660Z"
}
```

#### 404 Not Found
```json
{
  "success": false,
  "error": {
    "code": "ENDPOINT_NOT_FOUND",
    "message": "The requested endpoint does not exist",
    "details": {
      "path": "/invalid/endpoint",
      "method": "GET",
      "availableEndpoints": ["/", "/health", "/api", "/api/sort"]
    }
  },
  "timestamp": "2026-02-10T07:40:50.660Z"
}
```

#### 500 Internal Server Error
```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "An unexpected error occurred while processing the request",
    "details": {
      "requestId": "req-123456789"
    }
  },
  "timestamp": "2026-02-10T07:40:50.660Z"
}
```

## Input Validation Rules

### Numbers Array
- **Required:** Yes
- **Type:** Array
- **Min Length:** 1
- **Max Length:** 10,000 (configurable)
- **Element Type:** Number (integers and floats)
- **Special Values:** Supports negative numbers, zero, and decimals
- **Invalid Values:** `null`, `undefined`, `NaN`, `Infinity`, strings, objects

### Algorithm Parameter
- **Required:** No
- **Type:** String
- **Valid Values:** `quicksort`, `mergesort`, `bubblesort`
- **Default:** `quicksort`
- **Case Sensitivity:** Case-insensitive

### Order Parameter
- **Required:** No
- **Type:** String
- **Valid Values:** `asc`, `desc`, `ascending`, `descending`
- **Default:** `asc`
- **Case Sensitivity:** Case-insensitive

## Algorithm Performance Characteristics

| Algorithm | Best Case | Average Case | Worst Case | Space Complexity | Stable |
|-----------|-----------|--------------|------------|------------------|--------|
| Quicksort | O(n log n) | O(n log n) | O(n²) | O(log n) | No |
| Mergesort | O(n log n) | O(n log n) | O(n log n) | O(n) | Yes |
| Bubblesort | O(n) | O(n²) | O(n²) | O(1) | Yes |

**Recommendations:**
- **Quicksort:** Best for general-purpose sorting, fastest average performance
- **Mergesort:** Best for stable sorting and guaranteed O(n log n) performance
- **Bubblesort:** Educational purposes only, not recommended for large datasets

## Testing Examples

### Quick Test Script
Create a file `test-api.sh`:

```bash
#!/bin/bash

echo "Testing NumberSort API..."
echo "========================"

# Test health endpoint
echo "1. Testing Health Endpoint:"
curl -s http://localhost:3000/health | jq .
echo ""

# Test API info
echo "2. Testing API Info:"
curl -s http://localhost:3000/api | jq .
echo ""

# Test basic sorting
echo "3. Testing Basic Sorting:"
curl -s -X POST http://localhost:3000/api/sort \
  -H "Content-Type: application/json" \
  -d '{"numbers": [64, 34, 25, 12, 22, 11, 90]}' | jq .
echo ""

# Test with different algorithm
echo "4. Testing Mergesort:"
curl -s -X POST http://localhost:3000/api/sort \
  -H "Content-Type: application/json" \
  -d '{"numbers": [5, 2, 8, 1, 9], "algorithm": "mergesort", "order": "desc"}' | jq .
echo ""

echo "All tests completed!"
```

Run with: `chmod +x test-api.sh && ./test-api.sh`

### Postman Collection
Import this JSON into Postman:

```json
{
  "info": {
    "name": "NumberSort API",
    "description": "Collection for testing NumberSort Application endpoints"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "header": [],
        "url": "http://localhost:3000/health"
      }
    },
    {
      "name": "API Information",
      "request": {
        "method": "GET",
        "header": [],
        "url": "http://localhost:3000/api"
      }
    },
    {
      "name": "Sort Numbers - Basic",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"numbers\": [64, 34, 25, 12, 22, 11, 90]\n}"
        },
        "url": "http://localhost:3000/api/sort"
      }
    },
    {
      "name": "Sort Numbers - Mergesort Descending",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"numbers\": [5, 2, 8, 1, 9],\n  \"algorithm\": \"mergesort\",\n  \"order\": \"desc\"\n}"
        },
        "url": "http://localhost:3000/api/sort"
      }
    }
  ]
}
```

## Troubleshooting

### Application Not Starting
1. Check if port 3000 is available: `lsof -i :3000`
2. Verify Node.js version: `node --version` (requires v14+)
3. Install dependencies: `npm install`
4. Check application logs for errors

### Connection Refused
1. Ensure the application is running: `npm start`
2. Check if the server is listening: `netstat -an | grep 3000`
3. Verify firewall settings

### Invalid JSON Responses
1. Ensure Content-Type header is set to `application/json`
2. Validate JSON syntax using a JSON validator
3. Check for trailing commas or invalid characters

### Performance Issues
- Use quicksort for large datasets (> 1000 elements)
- Avoid bubblesort for arrays larger than 100 elements
- Monitor memory usage with the `/health` endpoint

## Support

For issues or questions:
- Check the application logs
- Use the `/health` endpoint to verify system status
- Review this documentation for proper request formats
- Contact: Publicis Sapient Development Team

---

**Last Updated:** February 10, 2026  
**API Version:** 1.0.0  
**Documentation Version:** 1.0.0