const fs = require('fs');
const path = require('path');

/**
 * Slingshot Framework Configuration
 * A lightweight configuration and initialization framework
 * Created by Publicis Sapient
 */
class SlingshotConfig {
    constructor() {
        this.config = {
            app: {
                name: 'Slingshot App',
                version: '1.0.0',
                description: 'Application powered by Slingshot Framework',
                environment: process.env.NODE_ENV || 'development',
                author: 'Publicis Sapient'
            },
            server: {
                host: process.env.HOST || 'localhost',
                port: parseInt(process.env.PORT) || 3000,
                timeout: parseInt(process.env.SERVER_TIMEOUT) || 30000
            },
            security: {
                jwtSecret: process.env.JWT_SECRET || 'slingshot-default-secret-change-in-production',
                bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS) || 12,
                rateLimitWindow: parseInt(process.env.RATE_LIMIT_WINDOW) || 900000, // 15 minutes
                rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX) || 100
            },
            database: {
                url: process.env.DATABASE_URL || 'mongodb://localhost:27017/slingshot',
                options: {
                    useNewUrlParser: true,
                    useUnifiedTopology: true
                }
            },
            cache: {
                redis: {
                    host: process.env.REDIS_HOST || 'localhost',
                    port: parseInt(process.env.REDIS_PORT) || 6379,
                    password: process.env.REDIS_PASSWORD || null
                }
            },
            logging: {
                level: process.env.LOG_LEVEL || 'info',
                file: process.env.LOG_FILE || './logs/app.log',
                maxSize: process.env.LOG_MAX_SIZE || '10m',
                maxFiles: parseInt(process.env.LOG_MAX_FILES) || 5
            },
            monitoring: {
                healthCheck: {
                    enabled: process.env.HEALTH_CHECK_ENABLED !== 'false',
                    endpoint: process.env.HEALTH_CHECK_ENDPOINT || '/health'
                },
                metrics: {
                    enabled: process.env.METRICS_ENABLED === 'true',
                    endpoint: process.env.METRICS_ENDPOINT || '/metrics'
                },
                prometheus: {
                    enabled: process.env.PROMETHEUS_ENABLED === 'true',
                    port: parseInt(process.env.PROMETHEUS_PORT) || 9090
                }
            },
            cors: {
                enabled: process.env.CORS_ENABLED !== 'false',
                origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : ['http://localhost:3000'],
                credentials: process.env.CORS_CREDENTIALS === 'true'
            }
        };
        
        this.initialized = false;
        this.startTime = null;
    }

    /**
     * Initialize the Slingshot framework
     * @param {Object} customConfig - Custom configuration to merge
     * @returns {Promise<void>}
     */
    async initialize(customConfig = {}) {
        try {
            console.log('🚀 Initializing Slingshot Framework...');
            
            // Merge custom configuration
            this.config = this.deepMerge(this.config, customConfig);
            
            // Validate configuration
            this.validateConfig();
            
            // Create necessary directories
            await this.createDirectories();
            
            // Initialize logging
            await this.initializeLogging();
            
            // Initialize database (if configured)
            await this.initializeDatabase();
            
            // Initialize cache (if configured)
            await this.initializeCache();
            
            this.initialized = true;
            this.startTime = new Date();
            
            console.log('✅ Slingshot initialization complete');
            
        } catch (error) {
            console.error('❌ Slingshot initialization failed:', error.message);
            throw error;
        }
    }

    /**
     * Validate configuration
     */
    validateConfig() {
        // Validate required fields
        if (!this.config.app.name) {
            throw new Error('App name is required');
        }
        
        if (!this.config.server.port || this.config.server.port < 1 || this.config.server.port > 65535) {
            throw new Error('Valid server port is required (1-65535)');
        }
        
        // Production security checks
        if (this.config.app.environment === 'production') {
            if (this.config.security.jwtSecret === 'slingshot-default-secret-change-in-production') {
                console.warn('⚠️  WARNING: Using default JWT secret in production!');
            }
        }
    }

    /**
     * Create necessary directories
     */
    async createDirectories() {
        const directories = [
            './logs',
            './tmp',
            './uploads'
        ];
        
        for (const dir of directories) {
            try {
                if (!fs.existsSync(dir)) {
                    fs.mkdirSync(dir, { recursive: true });
                    console.log(`📁 Created directory: ${dir}`);
                }
            } catch (error) {
                console.warn(`⚠️  Could not create directory ${dir}:`, error.message);
            }
        }
    }

    /**
     * Initialize logging system
     */
    async initializeLogging() {
        console.log('📝 Initializing logging system...');
        // Basic logging setup - can be extended with winston, bunyan, etc.
        console.log('✅ Logging system initialized');
    }

    /**
     * Initialize database connection
     */
    async initializeDatabase() {
        if (this.config.database.url && this.config.database.url !== 'mongodb://localhost:27017/slingshot') {
            console.log('🗄️  Initializing database connection...');
            // Database initialization logic here
            console.log('✅ Database connection initialized');
        }
    }

    /**
     * Initialize cache system
     */
    async initializeCache() {
        if (this.config.cache.redis.host !== 'localhost' || process.env.REDIS_ENABLED === 'true') {
            console.log('🔄 Initializing cache system...');
            // Cache initialization logic here
            console.log('✅ Cache system initialized');
        }
    }

    /**
     * Deep merge two objects
     * @param {Object} target - Target object
     * @param {Object} source - Source object
     * @returns {Object} - Merged object
     */
    deepMerge(target, source) {
        const result = { ...target };
        
        for (const key in source) {
            if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                result[key] = this.deepMerge(result[key] || {}, source[key]);
            } else {
                result[key] = source[key];
            }
        }
        
        return result;
    }

    /**
     * Get current configuration
     * @returns {Object} - Current configuration
     */
    getConfig() {
        return this.config;
    }

    /**
     * Get framework information
     * @returns {Object} - Framework info
     */
    getInfo() {
        return {
            name: 'Slingshot Framework',
            version: '1.0.0',
            author: 'Publicis Sapient',
            initialized: this.initialized,
            uptime: this.startTime ? Math.floor((new Date() - this.startTime) / 1000) : 0,
            environment: this.config.app.environment
        };
    }

    /**
     * Get public configuration (without sensitive data)
     * @returns {Object} - Public configuration
     */
    getPublicConfig() {
        const publicConfig = { ...this.config };
        
        // Remove sensitive information
        delete publicConfig.security.jwtSecret;
        delete publicConfig.database.url;
        delete publicConfig.cache.redis.password;
        
        return publicConfig;
    }

    /**
     * Check if framework is initialized
     * @returns {boolean} - Initialization status
     */
    isInitialized() {
        return this.initialized;
    }
}

// Create singleton instance
const slingshotConfig = new SlingshotConfig();

// Export the instance
module.exports = slingshotConfig;