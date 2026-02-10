const slingshot = require('./slingshot.config');
const express = require('express');

/**
 * NumberSort Application Entry Point
 * Created by Publicis Sapient using Slingshot Framework
 */
class NumberSortApp {
    constructor() {
        this.app = null;
        this.server = null;
        this.initialized = false;
    }

    /**
     * Initialize and start the application
     */
    async start() {
        try {
            console.log('🎯 Starting NumberSort Application...');
            
            // Initialize Slingshot framework
            await this.initializeSlingshot();
            
        // Create Express application
        await this.createExpressApp();
        
        // Start server
        await this.startServer();
            
            this.initialized = true;
            console.log('✅ NumberSort application started successfully');
            
        } catch (error) {
            console.error('❌ Failed to start NumberSort application:', error.message);
            process.exit(1);
        }
    }

    /**
     * Initialize Slingshot framework
     */
    async initializeSlingshot() {
        console.log('🚀 Initializing Slingshot framework...');
        
        const customConfig = {
            app: {
                name: 'NumberSort',
                description: 'A utility for sorting numbers with various algorithms and options'
            }
        };
        
        await slingshot.initialize(customConfig);
        console.log('✅ Slingshot framework initialized');
    }

    /**
     * Create and configure Express application
     */
    async createExpressApp() {
        console.log('🌐 Creating Express application...');
        
        const config = slingshot.getConfig();
        this.app = express();
        
        // Middleware
        this.app.use(express.json({ limit: '10mb' }));
        this.app.use(express.urlencoded({ extended: true }));
        
        // Serve static files from public directory
        const path = require('path');
        const publicPath = path.join(__dirname, 'public');
        console.log(`Setting up static file serving from: ${publicPath}`);
        this.app.use(express.static(publicPath, {
            maxAge: '1d', // Cache static files for 1 day
            etag: true,
            lastModified: true,
            index: false // Disable automatic index.html serving to handle it manually
        }));
        
        // Security headers
        this.app.use((req, res, next) => {
            res.setHeader('X-Content-Type-Options', 'nosniff');
            res.setHeader('X-Frame-Options', 'DENY');
            res.setHeader('X-XSS-Protection', '1; mode=block');
            res.setHeader('X-Powered-By', 'Slingshot/Publicis Sapient');
            next();
        });
        
        // Request logging
        this.app.use((req, res, next) => {
            const timestamp = new Date().toISOString();
            console.log(`[${timestamp}] ${req.method} ${req.url} - ${req.ip}`);
            next();
        });
        
        // Health check endpoint
        this.app.get('/health', (req, res) => {
            const slingshotInfo = slingshot.getInfo();
            res.status(200).json({
                status: 'UP',
                application: 'NumberSort',
                framework: 'Slingshot',
                author: 'Publicis Sapient',
                timestamp: new Date().toISOString(),
                uptime: process.uptime(),
                environment: config.app.environment,
                version: config.app.version,
                slingshot: {
                    version: slingshotInfo.version,
                    initialized: slingshotInfo.initialized,
                    uptime: slingshotInfo.uptime
                }
            });
        });
        
        // Root endpoint - serve web interface or API info based on Accept header
        this.app.get('/', (req, res) => {
            const acceptsHtml = req.headers.accept && req.headers.accept.includes('text/html');
            
            if (acceptsHtml) {
                // Serve the web interface
                const path = require('path');
                const indexPath = path.join(__dirname, 'public', 'index.html');
                console.log(`Serving HTML file from: ${indexPath}`);
                res.sendFile(indexPath, (err) => {
                    if (err) {
                        console.error('Error serving index.html:', err);
                        res.status(500).json({
                            error: 'Failed to serve web interface',
                            message: err.message,
                            timestamp: new Date().toISOString()
                        });
                    }
                });
            } else {
                // Serve API information for programmatic access
                res.json({
                    message: 'NumberSort Application - Powered by Slingshot',
                    author: 'Publicis Sapient',
                    version: config.app.version,
                    endpoints: {
                        health: '/health',
                        api: '/api',
                        sort: '/api/sort',
                        web: '/ (with Accept: text/html header)'
                    },
                    timestamp: new Date().toISOString()
                });
            }
        });
        
        // API routes
        this.app.get('/api', (req, res) => {
            res.json({
                message: 'NumberSort API',
                version: config.app.version,
                framework: 'Slingshot by Publicis Sapient',
                endpoints: [
                    'GET /health - Health check',
                    'GET /api - API information',
                    'POST /api/sort - Sort numbers'
                ]
            });
        });
        
        // Number sorting endpoint
        this.app.post('/api/sort', (req, res) => {
            try {
                const { numbers, algorithm = 'quicksort', order = 'asc' } = req.body;
                
                // Validate input
                if (!Array.isArray(numbers)) {
                    return res.status(400).json({
                        error: 'Invalid input',
                        message: 'Numbers must be an array',
                        timestamp: new Date().toISOString()
                    });
                }
                
                if (!numbers.every(num => typeof num === 'number' && !isNaN(num))) {
                    return res.status(400).json({
                        error: 'Invalid input',
                        message: 'All elements must be valid numbers',
                        timestamp: new Date().toISOString()
                    });
                }
                
                // Sort numbers
                const startTime = Date.now();
                const sortedNumbers = this.sortNumbers(numbers, algorithm, order);
                const processingTime = Date.now() - startTime;
                
                res.json({
                    input: numbers,
                    output: sortedNumbers,
                    algorithm,
                    order,
                    count: numbers.length,
                    processingTime: `${processingTime}ms`,
                    timestamp: new Date().toISOString()
                });
                
            } catch (error) {
                console.error('Sort API error:', error);
                res.status(500).json({
                    error: 'Internal server error',
                    message: 'Failed to sort numbers',
                    timestamp: new Date().toISOString()
                });
            }
        });
        
        // 404 handler
        // 404 handler
        this.app.use('*', (req, res) => {
            res.status(404).json({
                error: 'Not Found',
                message: `Route ${req.originalUrl} not found`,
                timestamp: new Date().toISOString()
            });
        });
        
        // Global error handler
        this.app.use((err, req, res, next) => {
            console.error(`[ERROR] ${err.stack}`);
            
            const config = slingshot.getConfig();
            res.status(err.status || 500).json({
                error: config.app.environment === 'production' ? 'Internal Server Error' : err.message,
                timestamp: new Date().toISOString(),
                ...(config.app.environment !== 'production' && { stack: err.stack })
            });
        });
        
        console.log('✅ Express application configured');
    }

    /**
     * Sort numbers using specified algorithm
     * @param {number[]} numbers - Array of numbers to sort
     * @param {string} algorithm - Sorting algorithm
     * @param {string} order - Sort order (asc/desc)
     * @returns {number[]} - Sorted array
     */
    sortNumbers(numbers, algorithm, order) {
        let sorted = [...numbers];
        
        switch (algorithm.toLowerCase()) {
            case 'quicksort':
                sorted = this.quickSort(sorted);
                break;
            case 'mergesort':
                sorted = this.mergeSort(sorted);
                break;
            case 'bubblesort':
                sorted = this.bubbleSort(sorted);
                break;
            default:
                sorted = sorted.sort((a, b) => a - b);
        }
        
        return order === 'desc' ? sorted.reverse() : sorted;
    }

    /**
     * Quick sort implementation
     * @param {number[]} arr - Array to sort
     * @returns {number[]} - Sorted array
     */
    quickSort(arr) {
        if (arr.length <= 1) return arr;
        
        const pivot = arr[Math.floor(arr.length / 2)];
        const left = arr.filter(x => x < pivot);
        const middle = arr.filter(x => x === pivot);
        const right = arr.filter(x => x > pivot);
        
        return [...this.quickSort(left), ...middle, ...this.quickSort(right)];
    }

    /**
     * Merge sort implementation
     * @param {number[]} arr - Array to sort
     * @returns {number[]} - Sorted array
     */
    mergeSort(arr) {
        if (arr.length <= 1) return arr;
        
        const mid = Math.floor(arr.length / 2);
        const left = this.mergeSort(arr.slice(0, mid));
        const right = this.mergeSort(arr.slice(mid));
        
        return this.merge(left, right);
    }

    /**
     * Merge two sorted arrays
     * @param {number[]} left - Left array
     * @param {number[]} right - Right array
     * @returns {number[]} - Merged array
     */
    merge(left, right) {
        const result = [];
        let leftIndex = 0;
        let rightIndex = 0;
        
        while (leftIndex < left.length && rightIndex < right.length) {
            if (left[leftIndex] < right[rightIndex]) {
                result.push(left[leftIndex]);
                leftIndex++;
            } else {
                result.push(right[rightIndex]);
                rightIndex++;
            }
        }
        
        return result.concat(left.slice(leftIndex)).concat(right.slice(rightIndex));
    }

    /**
     * Bubble sort implementation
     * @param {number[]} arr - Array to sort
     * @returns {number[]} - Sorted array
     */
    bubbleSort(arr) {
        const sorted = [...arr];
        const n = sorted.length;
        
        for (let i = 0; i < n - 1; i++) {
            for (let j = 0; j < n - i - 1; j++) {
                if (sorted[j] > sorted[j + 1]) {
                    [sorted[j], sorted[j + 1]] = [sorted[j + 1], sorted[j]];
                }
            }
        }
        
        return sorted;
    }

    /**
     * Start the HTTP server
     */
    async startServer() {
        const config = slingshot.getConfig();
        const { host, port } = config.server;
        
        return new Promise((resolve, reject) => {
            this.server = this.app.listen(port, host, (err) => {
                if (err) {
                    reject(err);
                    return;
                }
                
                console.log(`🚀 NumberSort server started successfully`);
                console.log(`📍 Server running at http://${host}:${port}`);
                console.log(`🌍 Environment: ${config.app.environment}`);
                console.log(`⏰ Started at: ${new Date().toISOString()}`);
                resolve();
            });
        });
    }

    /**
     * Graceful shutdown
     */
    async shutdown() {
        if (this.server) {
            console.log('🛑 Shutting down NumberSort application...');
            
            return new Promise((resolve) => {
                this.server.close(() => {
                    console.log('✅ NumberSort application shut down successfully');
                    resolve();
                });
            });
        }
    }
}

// Graceful shutdown handling
const app = new NumberSortApp();

const gracefulShutdown = async (signal) => {
    console.log(`\n📡 Received ${signal}. Starting graceful shutdown...`);
    
    try {
        await app.shutdown();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
    }
};

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    console.error('💥 Uncaught Exception:', err);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});

// Start the application
if (require.main === module) {
    app.start();
}

module.exports = NumberSortApp;
