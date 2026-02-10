/**
 * NumberSort Application Main Module
 * Entry point for the NumberSort client-side application
 * Coordinates between UI components and API integration
 */

/**
 * Main Application class
 */
class NumberSortApp {
    constructor() {
        this.version = '1.0.0';
        this.initialized = false;
        this.components = {
            api: null,
            ui: null
        };
        this.config = {
            enableServiceWorker: true,
            enableAnalytics: false,
            debugMode: false
        };
        
        this.init();
    }

    /**
     * Initialize the application
     */
    async init() {
        try {
            console.log(`[APP] Initializing NumberSort Application v${this.version}...`);
            
            // Set debug mode based on environment
            this.config.debugMode = this.isDebugMode();
            
            // Initialize error handling
            this.setupErrorHandling();
            
            // Initialize components
            await this.initializeComponents();
            
            // Setup application event listeners
            this.setupApplicationEvents();
            
            // Perform initial health check
            await this.performInitialHealthCheck();
            
            // Mark as initialized
            this.initialized = true;
            
            console.log('[APP] NumberSort Application initialized successfully');
            
            // Dispatch initialization event
            this.dispatchEvent('app:initialized', {
                version: this.version,
                timestamp: new Date().toISOString()
            });
            
        } catch (error) {
            console.error('[APP] Failed to initialize application:', error);
            this.handleInitializationError(error);
        }
    }

    /**
     * Initialize application components
     */
    async initializeComponents() {
        console.log('[APP] Initializing components...');
        
        // API component should already be initialized
        if (typeof numberSortAPI !== 'undefined') {
            this.components.api = numberSortAPI;
            console.log('[APP] API component ready');
        } else {
            throw new Error('API component not available');
        }
        
        // UI component should be initialized
        if (typeof numberSortUI !== 'undefined') {
            this.components.ui = numberSortUI;
            console.log('[APP] UI component ready');
        } else {
            console.warn('[APP] UI component not available, will initialize manually');
            // UI will be initialized by ui.js when DOM is ready
        }
    }

    /**
     * Setup application-level event listeners
     */
    setupApplicationEvents() {
        // Handle page visibility changes
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                console.log('[APP] Application hidden');
                this.dispatchEvent('app:hidden');
            } else {
                console.log('[APP] Application visible');
                this.dispatchEvent('app:visible');
                // Refresh health status when page becomes visible
                this.refreshHealthStatus();
            }
        });

        // Handle online/offline status
        window.addEventListener('online', () => {
            console.log('[APP] Application online');
            this.dispatchEvent('app:online');
            this.refreshHealthStatus();
        });

        window.addEventListener('offline', () => {
            console.log('[APP] Application offline');
            this.dispatchEvent('app:offline');
        });

        // Handle beforeunload
        window.addEventListener('beforeunload', (event) => {
            this.handleBeforeUnload(event);
        });

        // Handle resize for responsive adjustments
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                this.handleResize();
            }, 250);
        });

        // Custom application events
        document.addEventListener('app:sort:start', (event) => {
            console.log('[APP] Sort operation started', event.detail);
        });

        document.addEventListener('app:sort:complete', (event) => {
            console.log('[APP] Sort operation completed', event.detail);
        });

        document.addEventListener('app:sort:error', (event) => {
            console.error('[APP] Sort operation failed', event.detail);
        });
    }

    /**
     * Setup global error handling
     */
    setupErrorHandling() {
        // Handle unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            console.error('[APP] Unhandled promise rejection:', event.reason);
            
            // Prevent default browser behavior
            event.preventDefault();
            
            // Report error
            this.reportError(event.reason, 'unhandledrejection');
        });

        // Handle uncaught errors
        window.addEventListener('error', (event) => {
            console.error('[APP] Uncaught error:', event.error);
            
            // Report error
            this.reportError(event.error, 'uncaught');
        });
    }

    /**
     * Perform initial health check
     */
    async performInitialHealthCheck() {
        try {
            console.log('[APP] Performing initial health check...');
            
            if (this.components.api) {
                const isAvailable = await this.components.api.isAPIAvailable();
                
                if (isAvailable) {
                    console.log('[APP] API health check passed');
                    this.dispatchEvent('app:health:ok');
                } else {
                    console.warn('[APP] API health check failed');
                    this.dispatchEvent('app:health:error');
                }
            }
        } catch (error) {
            console.error('[APP] Initial health check failed:', error);
            this.dispatchEvent('app:health:error', { error: error.message });
        }
    }

    /**
     * Refresh health status
     */
    async refreshHealthStatus() {
        if (!this.components.api) return;
        
        try {
            const isAvailable = await this.components.api.isAPIAvailable();
            this.dispatchEvent('app:health:refresh', { available: isAvailable });
        } catch (error) {
            console.error('[APP] Health status refresh failed:', error);
        }
    }

    /**
     * Handle initialization errors
     * @param {Error} error - Initialization error
     */
    handleInitializationError(error) {
        // Show user-friendly error message
        const errorMessage = document.createElement('div');
        errorMessage.className = 'app-error';
        errorMessage.innerHTML = `
            <div class="app-error__content">
                <h2>Application Error</h2>
                <p>Failed to initialize NumberSort application.</p>
                <p class="app-error__details">${error.message}</p>
                <button type="button" class="btn btn--primary" onclick="window.location.reload()">
                    Reload Application
                </button>
            </div>
        `;
        
        // Add error styles
        const errorStyles = document.createElement('style');
        errorStyles.textContent = `
            .app-error {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: #f8fafc;
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 9999;
            }
            .app-error__content {
                text-align: center;
                padding: 2rem;
                max-width: 500px;
            }
            .app-error__details {
                color: #64748b;
                font-size: 0.875rem;
                margin: 1rem 0;
            }
        `;
        
        document.head.appendChild(errorStyles);
        document.body.appendChild(errorMessage);
        
        // Report error
        this.reportError(error, 'initialization');
    }

    /**
     * Handle before unload event
     * @param {BeforeUnloadEvent} event - Before unload event
     */
    handleBeforeUnload(event) {
        // Cancel any ongoing API requests
        if (this.components.api && typeof this.components.api.cancelRequest === 'function') {
            this.components.api.cancelRequest();
        }
        
        // Log application shutdown
        console.log('[APP] Application shutting down');
        
        // Don't show confirmation dialog unless there's unsaved work
        // event.preventDefault();
        // event.returnValue = '';
    }

    /**
     * Handle window resize
     */
    handleResize() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        
        console.log(`[APP] Window resized: ${width}x${height}`);
        
        this.dispatchEvent('app:resize', { width, height });
        
        // Update viewport meta tag for mobile devices
        this.updateViewport();
    }

    /**
     * Update viewport meta tag
     */
    updateViewport() {
        let viewport = document.querySelector('meta[name="viewport"]');
        if (!viewport) {
            viewport = document.createElement('meta');
            viewport.name = 'viewport';
            document.head.appendChild(viewport);
        }
        
        // Set responsive viewport
        viewport.content = 'width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes';
    }

    /**
     * Report error to logging system
     * @param {Error} error - Error to report
     * @param {string} type - Error type
     */
    reportError(error, type = 'unknown') {
        const errorReport = {
            message: error.message,
            stack: error.stack,
            type,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href,
            version: this.version
        };
        
        // Log to console
        console.error('[APP] Error Report:', errorReport);
        
        // In a real application, you would send this to an error tracking service
        // Example: Sentry, LogRocket, Bugsnag, etc.
        
        // For now, store in sessionStorage for debugging
        try {
            const errors = JSON.parse(sessionStorage.getItem('app_errors') || '[]');
            errors.push(errorReport);
            
            // Keep only last 10 errors
            if (errors.length > 10) {
                errors.splice(0, errors.length - 10);
            }
            
            sessionStorage.setItem('app_errors', JSON.stringify(errors));
        } catch (storageError) {
            console.warn('[APP] Failed to store error report:', storageError);
        }
    }

    /**
     * Dispatch custom application event
     * @param {string} eventName - Event name
     * @param {Object} detail - Event detail data
     */
    dispatchEvent(eventName, detail = {}) {
        const event = new CustomEvent(eventName, {
            detail: {
                ...detail,
                timestamp: new Date().toISOString(),
                source: 'NumberSortApp'
            }
        });
        
        document.dispatchEvent(event);
    }

    /**
     * Check if debug mode is enabled
     * @returns {boolean} - True if debug mode
     */
    isDebugMode() {
        return (
            window.location.hostname === 'localhost' ||
            window.location.hostname === '127.0.0.1' ||
            window.location.search.includes('debug=true') ||
            localStorage.getItem('debug') === 'true'
        );
    }

    /**
     * Get application information
     * @returns {Object} - Application info
     */
    getInfo() {
        return {
            name: 'NumberSort',
            version: this.version,
            initialized: this.initialized,
            debugMode: this.config.debugMode,
            components: {
                api: !!this.components.api,
                ui: !!this.components.ui
            },
            browser: {
                userAgent: navigator.userAgent,
                language: navigator.language,
                cookieEnabled: navigator.cookieEnabled,
                onLine: navigator.onLine
            },
            viewport: {
                width: window.innerWidth,
                height: window.innerHeight,
                devicePixelRatio: window.devicePixelRatio
            }
        };
    }

    /**
     * Get error reports from session storage
     * @returns {Array} - Array of error reports
     */
    getErrorReports() {
        try {
            return JSON.parse(sessionStorage.getItem('app_errors') || '[]');
        } catch (error) {
            console.warn('[APP] Failed to retrieve error reports:', error);
            return [];
        }
    }

    /**
     * Clear error reports
     */
    clearErrorReports() {
        try {
            sessionStorage.removeItem('app_errors');
            console.log('[APP] Error reports cleared');
        } catch (error) {
            console.warn('[APP] Failed to clear error reports:', error);
        }
    }

    /**
     * Enable debug mode
     */
    enableDebugMode() {
        this.config.debugMode = true;
        localStorage.setItem('debug', 'true');
        console.log('[APP] Debug mode enabled');
    }

    /**
     * Disable debug mode
     */
    disableDebugMode() {
        this.config.debugMode = false;
        localStorage.removeItem('debug');
        console.log('[APP] Debug mode disabled');
    }

    /**
     * Restart application
     */
    restart() {
        console.log('[APP] Restarting application...');
        window.location.reload();
    }

    /**
     * Get application metrics
     * @returns {Object} - Application metrics
     */
    getMetrics() {
        const performance = window.performance;
        const timing = performance.timing;
        
        return {
            loadTime: timing.loadEventEnd - timing.navigationStart,
            domReady: timing.domContentLoadedEventEnd - timing.navigationStart,
            firstPaint: performance.getEntriesByType('paint').find(entry => entry.name === 'first-paint')?.startTime || null,
            firstContentfulPaint: performance.getEntriesByType('paint').find(entry => entry.name === 'first-contentful-paint')?.startTime || null,
            memory: performance.memory ? {
                used: performance.memory.usedJSHeapSize,
                total: performance.memory.totalJSHeapSize,
                limit: performance.memory.jsHeapSizeLimit
            } : null,
            navigation: {
                type: performance.navigation.type,
                redirectCount: performance.navigation.redirectCount
            }
        };
    }
}

/**
 * Application utilities
 */
class AppUtils {
    /**
     * Debounce function calls
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in milliseconds
     * @param {boolean} immediate - Execute immediately
     * @returns {Function} - Debounced function
     */
    static debounce(func, wait, immediate = false) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                timeout = null;
                if (!immediate) func.apply(this, args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func.apply(this, args);
        };
    }

    /**
     * Throttle function calls
     * @param {Function} func - Function to throttle
     * @param {number} limit - Limit in milliseconds
     * @returns {Function} - Throttled function
     */
    static throttle(func, limit) {
        let inThrottle;
        return function executedFunction(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * Generate unique ID
     * @returns {string} - Unique ID
     */
    static generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    /**
     * Format file size
     * @param {number} bytes - Size in bytes
     * @returns {string} - Formatted size
     */
    static formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    /**
     * Copy text to clipboard
     * @param {string} text - Text to copy
     * @returns {Promise<boolean>} - Success status
     */
    static async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (error) {
            console.warn('[UTILS] Clipboard API failed, using fallback');
            return AppUtils.fallbackCopyToClipboard(text);
        }
    }

    /**
     * Fallback copy to clipboard
     * @param {string} text - Text to copy
     * @returns {boolean} - Success status
     */
    static fallbackCopyToClipboard(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
            const successful = document.execCommand('copy');
            document.body.removeChild(textArea);
            return successful;
        } catch (error) {
            document.body.removeChild(textArea);
            return false;
        }
    }
}

// Initialize application
let numberSortApp;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        numberSortApp = new NumberSortApp();
    });
} else {
    numberSortApp = new NumberSortApp();
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { NumberSortApp, AppUtils };
} else {
    // Browser environment
    window.NumberSortApp = NumberSortApp;
    window.AppUtils = AppUtils;
    window.numberSortApp = numberSortApp;
}

// Global debug helpers (only in debug mode)
if (numberSortApp && numberSortApp.config.debugMode) {
    window.appDebug = {
        getInfo: () => numberSortApp.getInfo(),
        getMetrics: () => numberSortApp.getMetrics(),
        getErrors: () => numberSortApp.getErrorReports(),
        clearErrors: () => numberSortApp.clearErrorReports(),
        restart: () => numberSortApp.restart()
    };
    
    console.log('[APP] Debug helpers available at window.appDebug');
}

console.log('[APP] NumberSort Application main module loaded');
