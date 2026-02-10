# NumberSort Application

**Powered by Slingshot Framework**  
**Author:** Publicis Sapient  
**Version:** 1.0.0

## Overview

NumberSort is a full-stack web application that provides number sorting functionality with multiple algorithm options. The application features both a REST API backend and a modern web-based user interface.

## Features

### Backend API
- **Health Check Endpoint** (`/health`) - Server status and uptime monitoring
- **API Information** (`/api`) - API version and endpoint documentation
- **Number Sorting** (`/api/sort`) - Sort arrays with multiple algorithm options:
  - Quick Sort
  - Merge Sort
  - Bubble Sort

### Frontend UI
- **Responsive Web Interface** - Modern, clean design
- **Real-time Sorting** - Interactive number input and sorting
- **Algorithm Selection** - Choose from multiple sorting algorithms
- **Error Handling** - User-friendly error messages and validation
- **Loading States** - Visual feedback during API operations

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd NumberSort
```

2. Install dependencies:
```bash
npm install
```

3. Start the application:
```bash
npm start
```

4. Open your browser and navigate to:
```
http://localhost:3000
```

## API Documentation

### Endpoints

#### GET `/`
Returns application information and available endpoints.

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
  "timestamp": "2026-02-10T07:58:53.470Z"
}
```

#### GET `/health`
Returns server health status and uptime information.

#### GET `/api`
Returns API version and endpoint documentation.

#### POST `/api/sort`
Sorts an array of numbers using the specified algorithm.

**Request Body:**
```json
{
  "numbers": [3, 1, 4, 1, 5, 9, 2, 6],
  "algorithm": "quicksort"
}
```

**Available Algorithms:**
- `quicksort` (default)
- `mergesort`
- `bubblesort`

**Response:**
```json
{
  "original": [3, 1, 4, 1, 5, 9, 2, 6],
  "sorted": [1, 1, 2, 3, 4, 5, 6, 9],
  "algorithm": "quicksort",
  "timestamp": "2026-02-10T07:58:53.470Z"
}
```

## Project Structure

```
NumberSort/
├── index.js                 # Main server application
├── package.json            # Project configuration
├── slingshot.config.js     # Slingshot framework configuration
├── syntax-checker.js       # Syntax validation utility
├── test-api.sh            # API testing script
├── public/                # Frontend assets
│   ├── index.html         # Main HTML page
│   ├── scripts/           # JavaScript modules
│   │   ├── app.js         # Main application logic
│   │   ├── ui.js          # UI components
│   │   └── api.js         # API communication
│   └── styles/            # CSS styling
│       └── main.css       # Main stylesheet
├── tmp/                   # Temporary files
├── uploads/               # File uploads
└── docs/                  # Documentation
    ├── API_GUIDE.md       # Comprehensive API guide
    ├── NumberSort_Assessment_Report.md
    └── UI_CLIENT_SUCCESS_REPORT.md
```

## Testing

### API Testing
Use the included test script to validate all endpoints:

```bash
chmod +x test-api.sh
./test-api.sh
```

### Manual Testing
Test individual endpoints using curl:

```bash
# Health check
curl http://localhost:3000/health

# Sort numbers
curl -X POST http://localhost:3000/api/sort \
  -H "Content-Type: application/json" \
  -d '{"numbers":[3,1,4,1,5,9],"algorithm":"quicksort"}'
```

## Development

### Technology Stack
- **Backend:** Node.js, Express.js, Slingshot Framework
- **Frontend:** Vanilla JavaScript, HTML5, CSS3
- **Testing:** Bash scripting, curl

### Configuration
- Server configuration: `slingshot.config.js`
- Package management: `package.json`
- Syntax validation: `syntax-checker.js`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is developed by Publicis Sapient.

## Support

For questions or issues, please refer to the comprehensive documentation in the `docs/` directory or contact the development team.
