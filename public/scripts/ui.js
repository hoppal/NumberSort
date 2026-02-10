/**
 * NumberSort UI Module
 * Handles user interface interactions, form validation, and dynamic UI updates
 * Provides seamless integration with the NumberSort backend endpoints
 */

/**
 * UI Manager class for NumberSort application
 */
class NumberSortUI {
    constructor() {
        this.elements = {};
        this.state = {
            isLoading: false,
            lastSortResult: null,
            formData: {
                numbers: '',
                algorithm: 'quicksort',
                order: 'asc'
            }
        };
        this.validators = new FormValidators();
        this.toastManager = new ToastManager();
        this.modalManager = new ModalManager();
        
        this.init();
    }

    /**
     * Initialize UI components and event listeners
     */
    init() {
        console.log('[UI] Initializing NumberSort UI...');
        
        // Cache DOM elements
        this.cacheElements();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Initialize application state
        this.initializeApp();
        
        console.log('[UI] NumberSort UI initialized successfully');
    }

    /**
     * Cache frequently used DOM elements
     */
    cacheElements() {
        this.elements = {
            // Form elements
            sortForm: document.getElementById('sort-form'),
            numbersInput: document.getElementById('numbers-input'),
            numbersError: document.getElementById('numbers-error'),
            sortBtn: document.getElementById('sort-btn'),
            
            // Status elements
            appStatus: document.getElementById('app-status'),
            healthStatus: document.getElementById('health-status'),
            healthCheckBtn: document.getElementById('health-check-btn'),
            
            // Results elements
            resultsSection: document.getElementById('results-section'),
            inputNumbers: document.getElementById('input-numbers'),
            outputNumbers: document.getElementById('output-numbers'),
            inputCount: document.getElementById('input-count'),
            usedAlgorithm: document.getElementById('used-algorithm'),
            usedOrder: document.getElementById('used-order'),
            processingTime: document.getElementById('processing-time'),
            
            // Action buttons
            copyResultsBtn: document.getElementById('copy-results-btn'),
            clearResultsBtn: document.getElementById('clear-results-btn'),
            sortAgainBtn: document.getElementById('sort-again-btn'),
            
            // Footer buttons
            apiInfoBtn: document.getElementById('api-info-btn'),
            aboutBtn: document.getElementById('about-btn'),
            
            // Overlay elements
            loadingOverlay: document.getElementById('loading-overlay'),
            toastContainer: document.getElementById('toast-container'),
            modalOverlay: document.getElementById('modal-overlay'),
            modalTitle: document.getElementById('modal-title'),
            modalDescription: document.getElementById('modal-description'),
            modalClose: document.getElementById('modal-close'),
            modalCancel: document.getElementById('modal-cancel'),
            modalConfirm: document.getElementById('modal-confirm')
        };
    }

    /**
     * Setup event listeners for UI interactions
     */
    setupEventListeners() {
        // Form submission
        if (this.elements.sortForm) {
            this.elements.sortForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        // Input validation
        if (this.elements.numbersInput) {
            this.elements.numbersInput.addEventListener('input', () => this.validateNumbersInput());
            this.elements.numbersInput.addEventListener('blur', () => this.validateNumbersInput());
        }

        // Health check
        if (this.elements.healthCheckBtn) {
            this.elements.healthCheckBtn.addEventListener('click', () => this.performHealthCheck());
        }

        // Result actions
        if (this.elements.copyResultsBtn) {
            this.elements.copyResultsBtn.addEventListener('click', () => this.copyResults());
        }
        if (this.elements.clearResultsBtn) {
            this.elements.clearResultsBtn.addEventListener('click', () => this.clearResults());
        }
        if (this.elements.sortAgainBtn) {
            this.elements.sortAgainBtn.addEventListener('click', () => this.sortAgain());
        }

        // Footer actions
        if (this.elements.apiInfoBtn) {
            this.elements.apiInfoBtn.addEventListener('click', () => this.showAPIInfo());
        }
        if (this.elements.aboutBtn) {
            this.elements.aboutBtn.addEventListener('click', () => this.showAbout());
        }

        // Modal events
        if (this.elements.modalClose) {
            this.elements.modalClose.addEventListener('click', () => this.modalManager.close());
        }
        if (this.elements.modalCancel) {
            this.elements.modalCancel.addEventListener('click', () => this.modalManager.close());
        }
        if (this.elements.modalOverlay) {
            this.elements.modalOverlay.addEventListener('click', (e) => {
                if (e.target === this.elements.modalOverlay) {
                    this.modalManager.close();
                }
            });
        }

        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));

        // Form field changes
        document.addEventListener('change', (e) => {
            if (e.target.name === 'algorithm' || e.target.name === 'order') {
                this.updateFormData();
            }
        });
    }

    /**
     * Initialize application state
     */
    async initializeApp() {
        this.showLoading(true);
        this.updateAppStatus('Connecting to NumberSort API...', 'loading');
        
        try {
            // Check API availability
            const apiStatus = await numberSortAPI.getAPIStatus();
            
            if (apiStatus.available) {
                this.updateAppStatus('✅ Connected to NumberSort API', 'success');
                this.toastManager.show('success', 'Connection Established', 'Successfully connected to NumberSort API');
            } else {
                this.updateAppStatus('❌ Failed to connect to API', 'error');
                this.toastManager.show('error', 'Connection Failed', 'Unable to connect to NumberSort API');
            }
        } catch (error) {
            console.error('[UI] Failed to initialize app:', error);
            this.updateAppStatus('❌ Connection error', 'error');
            this.toastManager.show('error', 'Initialization Error', 'Failed to initialize application');
        } finally {
            this.showLoading(false);
        }
    }

    /**
     * Handle form submission
     * @param {Event} event - Form submit event
     */
    async handleFormSubmit(event) {
        event.preventDefault();
        
        if (this.state.isLoading) {
            return;
        }

        // Validate form
        if (!this.validateForm()) {
            return;
        }

        this.showLoading(true);
        this.setButtonLoading(this.elements.sortBtn, true);
        
        try {
            // Get form data
            const formData = this.getFormData();
            const numbers = NumberSortAPI.parseNumbers(formData.numbers);
            
            console.log('[UI] Sorting numbers:', { numbers, algorithm: formData.algorithm, order: formData.order });
            
            // Call API
            const response = await numberSortAPI.sortNumbers(numbers, formData.algorithm, formData.order);
            
            // Display results
            this.displayResults(response.data);
            this.state.lastSortResult = response.data;
            
            // Show success toast
            this.toastManager.show('success', 'Sort Complete', 
                `Successfully sorted ${numbers.length} numbers using ${NumberSortAPI.getAlgorithmDisplayName(formData.algorithm)}`);
            
        } catch (error) {
            console.error('[UI] Sort failed:', error);
            this.handleAPIError(error);
        } finally {
            this.showLoading(false);
            this.setButtonLoading(this.elements.sortBtn, false);
        }
    }

    /**
     * Validate the entire form
     * @returns {boolean} - True if form is valid
     */
    validateForm() {
        let isValid = true;
        
        // Validate numbers input
        if (!this.validateNumbersInput()) {
            isValid = false;
        }
        
        return isValid;
    }

    /**
     * Validate numbers input field
     * @returns {boolean} - True if valid
     */
    validateNumbersInput() {
        const input = this.elements.numbersInput.value.trim();
        const errorElement = this.elements.numbersError;
        
        // Clear previous error
        this.clearFieldError(this.elements.numbersInput, errorElement);
        
        // Check if empty
        if (!input) {
            this.showFieldError(this.elements.numbersInput, errorElement, 'Please enter some numbers to sort');
            return false;
        }
        
        // Parse and validate numbers
        const numbers = NumberSortAPI.parseNumbers(input);
        
        if (numbers.length === 0) {
            this.showFieldError(this.elements.numbersInput, errorElement, 'Please enter valid numbers separated by commas');
            return false;
        }
        
        if (numbers.length > 10000) {
            this.showFieldError(this.elements.numbersInput, errorElement, 'Too many numbers. Please enter fewer than 10,000 numbers');
            return false;
        }
        
        return true;
    }

    /**
     * Show field validation error
     * @param {HTMLElement} field - Input field element
     * @param {HTMLElement} errorElement - Error message element
     * @param {string} message - Error message
     */
    showFieldError(field, errorElement, message) {
        field.classList.add('form-input--error');
        field.setAttribute('aria-invalid', 'true');
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
    }

    /**
     * Clear field validation error
     * @param {HTMLElement} field - Input field element
     * @param {HTMLElement} errorElement - Error message element
     */
    clearFieldError(field, errorElement) {
        field.classList.remove('form-input--error');
        field.setAttribute('aria-invalid', 'false');
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.style.display = 'none';
        }
    }

    /**
     * Get form data
     * @returns {Object} - Form data object
     */
    getFormData() {
        const formData = new FormData(this.elements.sortForm);
        return {
            numbers: this.elements.numbersInput.value.trim(),
            algorithm: formData.get('algorithm') || 'quicksort',
            order: formData.get('order') || 'asc'
        };
    }

    /**
     * Update form data state
     */
    updateFormData() {
        this.state.formData = this.getFormData();
    }

    /**
     * Display sorting results
     * @param {Object} result - Sort result from API
     */
    displayResults(result) {
        // Show results section
        if (this.elements.resultsSection) {
            this.elements.resultsSection.style.display = 'block';
            this.elements.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        // Display input numbers
        if (this.elements.inputNumbers && result.input) {
            this.elements.inputNumbers.textContent = NumberSortAPI.formatNumbers(result.input);
        }

        // Display output numbers
        if (this.elements.outputNumbers && result.output) {
            this.elements.outputNumbers.textContent = NumberSortAPI.formatNumbers(result.output);
        }

        // Display metadata
        if (this.elements.inputCount && result.count) {
            this.elements.inputCount.textContent = result.count.toLocaleString();
        }
        if (this.elements.usedAlgorithm && result.algorithm) {
            this.elements.usedAlgorithm.textContent = NumberSortAPI.getAlgorithmDisplayName(result.algorithm);
        }
        if (this.elements.usedOrder && result.order) {
            this.elements.usedOrder.textContent = NumberSortAPI.getOrderDisplayName(result.order);
        }
        if (this.elements.processingTime && result.processingTime) {
            this.elements.processingTime.textContent = result.processingTime;
        }
    }

    /**
     * Handle API errors
     * @param {Error} error - API error
     */
    handleAPIError(error) {
        let title = 'Sort Failed';
        let message = 'An error occurred while sorting numbers';
        
        if (error instanceof APIError) {
            if (error.status >= 400 && error.status < 500) {
                title = 'Invalid Input';
                message = error.message;
            } else if (error.status >= 500) {
                title = 'Server Error';
                message = 'The server encountered an error. Please try again later.';
            }
        } else if (error.message.includes('timeout')) {
            title = 'Request Timeout';
            message = 'The request took too long to complete. Please try again.';
        } else if (error.message.includes('network')) {
            title = 'Network Error';
            message = 'Unable to connect to the server. Please check your internet connection.';
        }
        
        this.toastManager.show('error', title, message);
    }

    /**
     * Perform health check
     */
    async performHealthCheck() {
        if (this.elements.healthStatus) {
            this.elements.healthStatus.textContent = 'Checking...';
        }
        
        try {
            const response = await numberSortAPI.getHealthStatus();
            const health = response.data;
            
            if (this.elements.healthStatus) {
                this.elements.healthStatus.textContent = `✅ ${health.status} (${health.uptime}s uptime)`;
            }
            
            this.toastManager.show('success', 'Health Check', 'API is healthy and responding');
        } catch (error) {
            if (this.elements.healthStatus) {
                this.elements.healthStatus.textContent = '❌ Unhealthy';
            }
            
            this.toastManager.show('error', 'Health Check Failed', 'API is not responding');
        }
    }

    /**
     * Copy results to clipboard
     */
    async copyResults() {
        if (!this.state.lastSortResult) {
            this.toastManager.show('warning', 'No Results', 'No results to copy');
            return;
        }
        
        try {
            const result = this.state.lastSortResult;
            const text = `Input: ${NumberSortAPI.formatNumbers(result.input)}\nOutput: ${NumberSortAPI.formatNumbers(result.output)}\nAlgorithm: ${result.algorithm}\nOrder: ${result.order}\nProcessing Time: ${result.processingTime}`;
            
            await navigator.clipboard.writeText(text);
            this.toastManager.show('success', 'Copied', 'Results copied to clipboard');
        } catch (error) {
            console.error('[UI] Failed to copy results:', error);
            this.toastManager.show('error', 'Copy Failed', 'Failed to copy results to clipboard');
        }
    }

    /**
     * Clear results
     */
    clearResults() {
        if (this.elements.resultsSection) {
            this.elements.resultsSection.style.display = 'none';
        }
        this.state.lastSortResult = null;
        this.toastManager.show('success', 'Cleared', 'Results cleared');
    }

    /**
     * Sort again with same parameters
     */
    sortAgain() {
        if (this.elements.sortForm) {
            this.elements.sortForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        if (this.elements.numbersInput) {
            this.elements.numbersInput.focus();
        }
    }

    /**
     * Show API information
     */
    async showAPIInfo() {
        try {
            const apiStatus = await numberSortAPI.getAPIStatus();
            
            let content = '<div class="api-info">';
            
            if (apiStatus.available) {
                content += `
                    <h4>Application Information</h4>
                    <p><strong>Name:</strong> ${apiStatus.app?.message || 'NumberSort'}</p>
                    <p><strong>Version:</strong> ${apiStatus.app?.version || 'Unknown'}</p>
                    <p><strong>Author:</strong> ${apiStatus.app?.author || 'Publicis Sapient'}</p>
                    
                    <h4>Health Status</h4>
                    <p><strong>Status:</strong> ${apiStatus.health?.status || 'Unknown'}</p>
                    <p><strong>Uptime:</strong> ${apiStatus.health?.uptime || 'Unknown'}s</p>
                    <p><strong>Environment:</strong> ${apiStatus.health?.environment || 'Unknown'}</p>
                    
                    <h4>Available Endpoints</h4>
                    <ul>
                        <li><code>GET /</code> - Application information</li>
                        <li><code>GET /health</code> - Health check</li>
                        <li><code>GET /api</code> - API information</li>
                        <li><code>POST /api/sort</code> - Sort numbers</li>
                    </ul>
                `;
            } else {
                content += '<p class="text-error">API is currently unavailable</p>';
            }
            
            content += '</div>';
            
            this.modalManager.show('API Information', content);
        } catch (error) {
            this.toastManager.show('error', 'API Info Failed', 'Failed to retrieve API information');
        }
    }

    /**
     * Show about information
     */
    showAbout() {
        const content = `
            <div class="about-info">
                <h4>NumberSort Application</h4>
                <p>A powerful utility for sorting numbers with various algorithms and options.</p>
                
                <h4>Features</h4>
                <ul>
                    <li>Multiple sorting algorithms (Quick Sort, Merge Sort, Bubble Sort)</li>
                    <li>Ascending and descending order options</li>
                    <li>Real-time input validation</li>
                    <li>Performance metrics</li>
                    <li>Responsive design</li>
                    <li>Accessibility support</li>
                </ul>
                
                <h4>Technology Stack</h4>
                <ul>
                    <li><strong>Frontend:</strong> HTML5, CSS3, JavaScript (ES6+)</li>
                    <li><strong>Backend:</strong> Node.js, Express.js</li>
                    <li><strong>Framework:</strong> Slingshot by Publicis Sapient</li>
                </ul>
                
                <p class="text-muted">© 2024 Publicis Sapient. All rights reserved.</p>
            </div>
        `;
        
        this.modalManager.show('About NumberSort', content);
    }

    /**
     * Handle keyboard navigation
     * @param {KeyboardEvent} event - Keyboard event
     */
    handleKeyDown(event) {
        // ESC key closes modals
        if (event.key === 'Escape') {
            this.modalManager.close();
        }
        
        // Enter key on sort button submits form
        if (event.key === 'Enter' && event.target === this.elements.sortBtn) {
            event.preventDefault();
            this.elements.sortForm.dispatchEvent(new Event('submit'));
        }
    }

    /**
     * Update application status
     * @param {string} message - Status message
     * @param {string} type - Status type ('loading', 'success', 'error')
     */
    updateAppStatus(message, type = 'info') {
        if (!this.elements.appStatus) return;
        
        const statusCard = this.elements.appStatus;
        const iconElement = statusCard.querySelector('.status-card__icon');
        const textElement = statusCard.querySelector('.status-card__text');
        
        // Remove existing status classes
        statusCard.classList.remove('status-card--success', 'status-card--error', 'status-card--loading');
        
        // Add new status class
        if (type !== 'info') {
            statusCard.classList.add(`status-card--${type}`);
        }
        
        // Update icon
        if (iconElement) {
            const icons = {
                loading: '⏳',
                success: '✅',
                error: '❌',
                info: 'ℹ️'
            };
            iconElement.textContent = icons[type] || icons.info;
        }
        
        // Update text
        if (textElement) {
            textElement.textContent = message;
        }
    }

    /**
     * Show/hide loading overlay
     * @param {boolean} show - Whether to show loading
     */
    showLoading(show) {
        this.state.isLoading = show;
        
        if (this.elements.loadingOverlay) {
            this.elements.loadingOverlay.setAttribute('aria-hidden', (!show).toString());
        }
    }

    /**
     * Set button loading state
     * @param {HTMLElement} button - Button element
     * @param {boolean} loading - Loading state
     */
    setButtonLoading(button, loading) {
        if (!button) return;
        
        if (loading) {
            button.classList.add('btn--loading');
            button.disabled = true;
        } else {
            button.classList.remove('btn--loading');
            button.disabled = false;
        }
    }
}

/**
 * Form validation utilities
 */
class FormValidators {
    /**
     * Validate email format
     * @param {string} email - Email address
     * @returns {boolean} - True if valid
     */
    static isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Validate number range
     * @param {number} value - Number value
     * @param {number} min - Minimum value
     * @param {number} max - Maximum value
     * @returns {boolean} - True if valid
     */
    static isInRange(value, min = -Infinity, max = Infinity) {
        return value >= min && value <= max;
    }

    /**
     * Validate required field
     * @param {string} value - Field value
     * @returns {boolean} - True if not empty
     */
    static isRequired(value) {
        return value && value.trim().length > 0;
    }
}

/**
 * Toast notification manager
 */
class ToastManager {
    constructor() {
        this.container = document.getElementById('toast-container');
        this.toasts = new Map();
        this.nextId = 1;
    }

    /**
     * Show toast notification
     * @param {string} type - Toast type ('success', 'error', 'warning', 'info')
     * @param {string} title - Toast title
     * @param {string} message - Toast message
     * @param {number} duration - Auto-hide duration in ms (0 = no auto-hide)
     */
    show(type = 'info', title = '', message = '', duration = 5000) {
        if (!this.container) return;

        const toastId = this.nextId++;
        const toast = this.createToastElement(toastId, type, title, message);
        
        this.container.appendChild(toast);
        this.toasts.set(toastId, toast);

        // Trigger animation
        setTimeout(() => {
            toast.classList.add('toast--show');
        }, 10);

        // Auto-hide
        if (duration > 0) {
            setTimeout(() => {
                this.hide(toastId);
            }, duration);
        }

        return toastId;
    }

    /**
     * Create toast element
     * @param {number} id - Toast ID
     * @param {string} type - Toast type
     * @param {string} title - Toast title
     * @param {string} message - Toast message
     * @returns {HTMLElement} - Toast element
     */
    createToastElement(id, type, title, message) {
        const toast = document.createElement('div');
        toast.className = `toast toast--${type}`;
        toast.setAttribute('role', 'alert');
        toast.setAttribute('aria-live', 'assertive');
        
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };

        toast.innerHTML = `
            <span class="toast__icon">${icons[type] || icons.info}</span>
            <div class="toast__content">
                ${title ? `<div class="toast__title">${this.escapeHtml(title)}</div>` : ''}
                ${message ? `<p class="toast__message">${this.escapeHtml(message)}</p>` : ''}
            </div>
            <button type="button" class="toast__close" aria-label="Close notification">
                <span aria-hidden="true">×</span>
            </button>
        `;

        // Add close event listener
        const closeBtn = toast.querySelector('.toast__close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hide(id));
        }

        return toast;
    }

    /**
     * Hide toast notification
     * @param {number} id - Toast ID
     */
    hide(id) {
        const toast = this.toasts.get(id);
        if (!toast) return;

        toast.classList.remove('toast--show');
        
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
            this.toasts.delete(id);
        }, 300);
    }

    /**
     * Clear all toasts
     */
    clear() {
        this.toasts.forEach((_, id) => this.hide(id));
    }

    /**
     * Escape HTML to prevent XSS
     * @param {string} text - Text to escape
     * @returns {string} - Escaped text
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

/**
 * Modal dialog manager
 */
class ModalManager {
    constructor() {
        this.overlay = document.getElementById('modal-overlay');
        this.title = document.getElementById('modal-title');
        this.description = document.getElementById('modal-description');
        this.confirmBtn = document.getElementById('modal-confirm');
        this.isOpen = false;
    }

    /**
     * Show modal dialog
     * @param {string} title - Modal title
     * @param {string} content - Modal content (HTML)
     * @param {Object} options - Modal options
     */
    show(title = '', content = '', options = {}) {
        if (!this.overlay) return;

        const {
            showConfirm = false,
            confirmText = 'OK',
            onConfirm = null
        } = options;

        // Set content
        if (this.title) {
            this.title.textContent = title;
        }
        if (this.description) {
            this.description.innerHTML = content;
        }

        // Configure confirm button
        if (this.confirmBtn) {
            this.confirmBtn.style.display = showConfirm ? 'block' : 'none';
            this.confirmBtn.textContent = confirmText;
            
            // Remove existing listeners
            this.confirmBtn.replaceWith(this.confirmBtn.cloneNode(true));
            this.confirmBtn = document.getElementById('modal-confirm');
            
            if (onConfirm) {
                this.confirmBtn.addEventListener('click', () => {
                    onConfirm();
                    this.close();
                });
            }
        }

        // Show modal
        this.overlay.setAttribute('aria-hidden', 'false');
        this.isOpen = true;

        // Focus management
        const firstFocusable = this.overlay.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (firstFocusable) {
            firstFocusable.focus();
        }
    }

    /**
     * Close modal dialog
     */
    close() {
        if (!this.overlay || !this.isOpen) return;

        this.overlay.setAttribute('aria-hidden', 'true');
        this.isOpen = false;
    }

    /**
     * Check if modal is open
     * @returns {boolean} - True if open
     */
    isModalOpen() {
        return this.isOpen;
    }
}

// Initialize UI when DOM is loaded
let numberSortUI;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        numberSortUI = new NumberSortUI();
    });
} else {
    numberSortUI = new NumberSortUI();
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { NumberSortUI, FormValidators, ToastManager, ModalManager };
} else {
    // Browser environment
    window.NumberSortUI = NumberSortUI;
    window.FormValidators = FormValidators;
    window.ToastManager = ToastManager;
    window.ModalManager = ModalManager;
    window.numberSortUI = numberSortUI;
}
