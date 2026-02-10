/**
 * NumberSort API Client Module
 * Handles all API communication with the NumberSort backend
 * Provides robust error handling, loading states, and response processing
 */

// API Configuration
const API_CONFIG = {
    baseURL: window.location.origin,
    timeout: 30000, // 30 seconds
    retryAttempts: 3,
    retryDelay: 1000 // 1 second
};

// API Response Types
const API_RESPONSE_TYPES = {
    SUCCESS: 'success',
    ERROR: 'error',
    TIMEOUT: 'timeout',
    NETWORK_ERROR: 'network_error'
};

/**
 * Custom error class for API errors
 */
class APIError extends Error {
    constructor(message, status = null, response = null) {
        super(message);
        this.name = 'APIError';
        this.status = status;
        this.response = response;
        this.timestamp = new Date().toISOString();
    }
}

/**
 * API Client class for NumberSort application
 */
class NumberSortAPI {
    constructor(config = {}) {
        this.config = { ...API_CONFIG, ...config };
        this.abortController = null;
    }

    /**
     * Make HTTP request with retry logic and error handling
     * @param {string} endpoint - API endpoint
     * @param {Object} options - Request options
     * @returns {Promise<Object>} - API response
     */
    async makeRequest(endpoint, options = {}) {
        const url = `${this.config.baseURL}${endpoint}`;
        const requestOptions = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            ...options
        };

        // Create abort controller for request cancellation
        this.abortController = new AbortController();
        requestOptions.signal = this.abortController.signal;

        // Set timeout
        const timeoutId = setTimeout(() => {
            this.abortController.abort();
        }, this.config.timeout);

        let lastError = null;

        // Retry logic
        for (let attempt = 1; attempt <= this.config.retryAttempts; attempt++) {
            try {
                console.log(`[API] Attempt ${attempt}/${this.config.retryAttempts} - ${requestOptions.method} ${url}`);
                
                const response = await fetch(url, requestOptions);
                clearTimeout(timeoutId);

                // Handle HTTP errors
                if (!response.ok) {
                    const errorData = await this.parseErrorResponse(response);
                    throw new APIError(
                        errorData.message || `HTTP ${response.status}: ${response.statusText}`,
                        response.status,
                        errorData
                    );
                }

                // Parse successful response
                const data = await response.json();
                console.log(`[API] Success - ${requestOptions.method} ${url}`, data);
                
                return {
                    type: API_RESPONSE_TYPES.SUCCESS,
                    data,
                    status: response.status,
                    timestamp: new Date().toISOString()
                };

            } catch (error) {
                clearTimeout(timeoutId);
                lastError = error;

                // Handle different error types
                if (error.name === 'AbortError') {
                    console.error(`[API] Request timeout - ${url}`);
                    throw new APIError('Request timeout', null, { type: API_RESPONSE_TYPES.TIMEOUT });
                }

                if (error instanceof APIError) {
                    // Don't retry on client errors (4xx)
                    if (error.status >= 400 && error.status < 500) {
                        throw error;
                    }
                }

                console.warn(`[API] Attempt ${attempt} failed:`, error.message);

                // Wait before retry (except on last attempt)
                if (attempt < this.config.retryAttempts) {
                    await this.delay(this.config.retryDelay * attempt);
                    
                    // Create new abort controller for retry
                    this.abortController = new AbortController();
                    requestOptions.signal = this.abortController.signal;
                }
            }
        }

        // All attempts failed
        console.error(`[API] All ${this.config.retryAttempts} attempts failed for ${url}`);
        throw lastError || new APIError('Network error', null, { type: API_RESPONSE_TYPES.NETWORK_ERROR });
    }

    /**
     * Parse error response from API
     * @param {Response} response - Fetch response object
     * @returns {Promise<Object>} - Parsed error data
     */
    async parseErrorResponse(response) {
        try {
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                return await response.json();
            } else {
                const text = await response.text();
                return { message: text || `HTTP ${response.status}` };
            }
        } catch (error) {
            return { message: `HTTP ${response.status}: ${response.statusText}` };
        }
    }

    /**
     * Delay function for retry logic
     * @param {number} ms - Milliseconds to delay
     * @returns {Promise<void>}
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Cancel ongoing request
     */
    cancelRequest() {
        if (this.abortController) {
            this.abortController.abort();
            console.log('[API] Request cancelled');
        }
    }

    // ==========================================================================
    // API Endpoint Methods
    // ==========================================================================

    /**
     * Get application information
     * @returns {Promise<Object>} - Application info
     */
    async getAppInfo() {
        try {
            return await this.makeRequest('/');
        } catch (error) {
            console.error('[API] Failed to get app info:', error);
            throw error;
        }
    }

    /**
     * Get health status
     * @returns {Promise<Object>} - Health status
     */
    async getHealthStatus() {
        try {
            return await this.makeRequest('/health');
        } catch (error) {
            console.error('[API] Failed to get health status:', error);
            throw error;
        }
    }

    /**
     * Get API information
     * @returns {Promise<Object>} - API info
     */
    async getAPIInfo() {
        try {
            return await this.makeRequest('/api');
        } catch (error) {
            console.error('[API] Failed to get API info:', error);
            throw error;
        }
    }

    /**
     * Sort numbers using specified algorithm
     * @param {Array<number>} numbers - Array of numbers to sort
     * @param {string} algorithm - Sorting algorithm ('quicksort', 'mergesort', 'bubblesort')
     * @param {string} order - Sort order ('asc' or 'desc')
     * @returns {Promise<Object>} - Sorted numbers result
     */
    async sortNumbers(numbers, algorithm = 'quicksort', order = 'asc') {
        try {
            // Validate input
            if (!Array.isArray(numbers)) {
                throw new APIError('Numbers must be an array', 400);
            }

            if (numbers.length === 0) {
                throw new APIError('Numbers array cannot be empty', 400);
            }

            // Validate numbers
            const invalidNumbers = numbers.filter(num => typeof num !== 'number' || isNaN(num));
            if (invalidNumbers.length > 0) {
                throw new APIError('All elements must be valid numbers', 400);
            }

            // Validate algorithm
            const validAlgorithms = ['quicksort', 'mergesort', 'bubblesort'];
            if (!validAlgorithms.includes(algorithm.toLowerCase())) {
                throw new APIError(`Invalid algorithm. Must be one of: ${validAlgorithms.join(', ')}`, 400);
            }

            // Validate order
            const validOrders = ['asc', 'desc'];
            if (!validOrders.includes(order.toLowerCase())) {
                throw new APIError(`Invalid order. Must be one of: ${validOrders.join(', ')}`, 400);
            }

            const requestBody = {
                numbers,
                algorithm: algorithm.toLowerCase(),
                order: order.toLowerCase()
            };

            return await this.makeRequest('/api/sort', {
                method: 'POST',
                body: JSON.stringify(requestBody)
            });
        } catch (error) {
            console.error('[API] Failed to sort numbers:', error);
            throw error;
        }
    }

    // ==========================================================================
    // Utility Methods
    // ==========================================================================

    /**
     * Check if API is available
     * @returns {Promise<boolean>} - True if API is available
     */
    async isAPIAvailable() {
        try {
            await this.getHealthStatus();
            return true;
        } catch (error) {
            console.warn('[API] API not available:', error.message);
            return false;
        }
    }

    /**
     * Get API status with detailed information
     * @returns {Promise<Object>} - API status object
     */
    async getAPIStatus() {
        try {
            const [appInfo, healthStatus, apiInfo] = await Promise.allSettled([
                this.getAppInfo(),
                this.getHealthStatus(),
                this.getAPIInfo()
            ]);

            return {
                available: true,
                app: appInfo.status === 'fulfilled' ? appInfo.value.data : null,
                health: healthStatus.status === 'fulfilled' ? healthStatus.value.data : null,
                api: apiInfo.status === 'fulfilled' ? apiInfo.value.data : null,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            return {
                available: false,
                error: error.message,
                timestamp: new Date().toISOString()
            };
        }
    }

    /**
     * Parse numbers from string input
     * @param {string} input - String containing numbers
     * @returns {Array<number>} - Parsed numbers array
     */
    static parseNumbers(input) {
        if (!input || typeof input !== 'string') {
            return [];
        }

        // Split by common delimiters and filter valid numbers
        const numbers = input
            .split(/[,\s\n\r\t;]+/)
            .map(str => str.trim())
            .filter(str => str.length > 0)
            .map(str => {
                const num = parseFloat(str);
                return isNaN(num) ? null : num;
            })
            .filter(num => num !== null);

        return numbers;
    }

    /**
     * Format numbers for display
     * @param {Array<number>} numbers - Array of numbers
     * @param {Object} options - Formatting options
     * @returns {string} - Formatted numbers string
     */
    static formatNumbers(numbers, options = {}) {
        if (!Array.isArray(numbers)) {
            return '';
        }

        const {
            separator = ', ',
            precision = null,
            maxLength = 1000
        } = options;

        let formatted = numbers
            .map(num => precision !== null ? num.toFixed(precision) : num.toString())
            .join(separator);

        // Truncate if too long
        if (formatted.length > maxLength) {
            formatted = formatted.substring(0, maxLength - 3) + '...';
        }

        return formatted;
    }

    /**
     * Validate sorting algorithm
     * @param {string} algorithm - Algorithm name
     * @returns {boolean} - True if valid
     */
    static isValidAlgorithm(algorithm) {
        const validAlgorithms = ['quicksort', 'mergesort', 'bubblesort'];
        return validAlgorithms.includes(algorithm?.toLowerCase());
    }

    /**
     * Validate sort order
     * @param {string} order - Sort order
     * @returns {boolean} - True if valid
     */
    static isValidOrder(order) {
        const validOrders = ['asc', 'desc'];
        return validOrders.includes(order?.toLowerCase());
    }

    /**
     * Get algorithm display name
     * @param {string} algorithm - Algorithm name
     * @returns {string} - Display name
     */
    static getAlgorithmDisplayName(algorithm) {
        const displayNames = {
            quicksort: 'Quick Sort',
            mergesort: 'Merge Sort',
            bubblesort: 'Bubble Sort'
        };
        return displayNames[algorithm?.toLowerCase()] || algorithm;
    }

    /**
     * Get order display name
     * @param {string} order - Sort order
     * @returns {string} - Display name
     */
    static getOrderDisplayName(order) {
        const displayNames = {
            asc: 'Ascending (Low to High)',
            desc: 'Descending (High to Low)'
        };
        return displayNames[order?.toLowerCase()] || order;
    }
}

// Create global API instance
const numberSortAPI = new NumberSortAPI();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { NumberSortAPI, APIError, numberSortAPI };
} else {
    // Browser environment
    window.NumberSortAPI = NumberSortAPI;
    window.APIError = APIError;
    window.numberSortAPI = numberSortAPI;
}

// Log initialization
console.log('[API] NumberSort API client initialized');
