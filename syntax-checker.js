const fs = require('fs');
const path = require('path');

/**
 * Syntax Checker Utility
 * Identifies and reports JavaScript syntax errors in project files
 */
class SyntaxChecker {
    constructor() {
        this.errors = [];
        this.checkedFiles = [];
    }

    /**
     * Check all JavaScript files in the project for syntax errors
     * @param {string} directory - Directory to scan
     * @returns {Promise<Object>} - Scan results
     */
    async scanProject(directory = '.') {
        console.log('🔍 Scanning project for syntax errors...\n');
        
        try {
            await this.scanDirectory(directory);
            
            if (this.errors.length === 0) {
                console.log('✅ No syntax errors found');
                return {
                    success: true,
                    filesChecked: this.checkedFiles.length,
                    errors: []
                };
            } else {
                console.log(`❌ Found ${this.errors.length} syntax error(s):`);
                this.errors.forEach((error, index) => {
                    console.log(`\n${index + 1}. ${error.file}:`);
                    console.log(`   Error: ${error.message}`);
                    console.log(`   Line: ${error.line || 'Unknown'}`);
                });
                
                return {
                    success: false,
                    filesChecked: this.checkedFiles.length,
                    errors: this.errors
                };
            }
        } catch (error) {
            console.error('❌ Scan failed:', error.message);
            throw error;
        }
    }

    /**
     * Recursively scan directory for JavaScript files
     * @param {string} directory - Directory path
     */
    async scanDirectory(directory) {
        const items = fs.readdirSync(directory);
        
        for (const item of items) {
            const fullPath = path.join(directory, item);
            const stat = fs.statSync(fullPath);
            
            if (stat.isDirectory() && !this.shouldSkipDirectory(item)) {
                await this.scanDirectory(fullPath);
            } else if (stat.isFile() && this.isJavaScriptFile(item)) {
                await this.checkFile(fullPath);
            }
        }
    }

    /**
     * Check if directory should be skipped
     * @param {string} dirname - Directory name
     * @returns {boolean} - Should skip
     */
    shouldSkipDirectory(dirname) {
        const skipDirs = ['node_modules', '.git', 'coverage', 'dist', 'build'];
        return skipDirs.includes(dirname);
    }

    /**
     * Check if file is a JavaScript file
     * @param {string} filename - File name
     * @returns {boolean} - Is JavaScript file
     */
    isJavaScriptFile(filename) {
        return filename.endsWith('.js') || filename.endsWith('.mjs');
    }

    /**
     * Check individual file for syntax errors
     * @param {string} filePath - File path
     */
    async checkFile(filePath) {
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            this.checkedFiles.push(filePath);
            
            this.checkBasicSyntax(filePath, content);
            

            try {
                new Function(content);
            } catch (syntaxError) {
                this.errors.push({
                    file: filePath,
                    message: syntaxError.message,
                    line: this.extractLineNumber(syntaxError.message),
                    type: 'syntax'
                });
            }
            
        } catch (error) {
            this.errors.push({
                file: filePath,
                message: `Cannot read file: ${error.message}`,
                type: 'file'
            });
        }
    }

    /**
     * Check for basic syntax issues
     * @param {string} filePath - File path
     * @param {string} content - File content
     */
    checkBasicSyntax(filePath, content) {
        const lines = content.split('\n');
        
        
        let braceCount = 0;
        let parenCount = 0;
        let bracketCount = 0;
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            

            for (const char of line) {
                switch (char) {
                    case '{':
                        braceCount++;
                        break;
                    case '}':
                        braceCount--;
                        break;
                    case '(':
                        parenCount++;
                        break;
                    case ')':
                        parenCount--;
                        break;
                    case '[':
                        bracketCount++;
                        break;
                    case ']':
                        bracketCount--;
                        break;
                }
            }

        }
        
        if (braceCount !== 0) {
            this.errors.push({
                file: filePath,
                message: `Unmatched braces: ${braceCount > 0 ? 'missing closing' : 'extra closing'} brace(s)`,
                type: 'structure'
            });
        }
        
        if (parenCount !== 0) {
            this.errors.push({
                file: filePath,
                message: `Unmatched parentheses: ${parenCount > 0 ? 'missing closing' : 'extra closing'} parenthesis`,
                type: 'structure'
            });
        }
        
        if (bracketCount !== 0) {
            this.errors.push({
                file: filePath,
                message: `Unmatched brackets: ${bracketCount > 0 ? 'missing closing' : 'extra closing'} bracket(s)`,
                type: 'structure'
            });
        }
    }

    /**
     * Extract line number from error message
     * @param {string} message - Error message
     * @returns {number|null} - Line number
     */
    extractLineNumber(message) {
        const match = message.match(/line (\d+)/i);
        return match ? parseInt(match[1]) : null;
    }

    /**
     * Fix common syntax issues automatically
     * @param {string} filePath - File path
     * @returns {boolean} - Whether file was fixed
     */
    async autoFix(filePath) {
        try {
            let content = fs.readFileSync(filePath, 'utf8');
            let modified = false;
            
            const trailingCommaRegex = /,(\s*[}\]])/g;
            if (trailingCommaRegex.test(content)) {
                content = content.replace(trailingCommaRegex, '$1');
                modified = true;
            }
            


            if (modified) {
                const backup = `${filePath}.backup`;
                fs.writeFileSync(backup, fs.readFileSync(filePath));
                fs.writeFileSync(filePath, content);

                console.log(`✅ Auto-fixed ${filePath} (backup saved as ${backup})`);
                return true;
            }
            
            return false;
        } catch (error) {
            console.error(`❌ Failed to auto-fix ${filePath}:`, error.message);
            return false;
        }
    }
}

// CLI interface
if (require.main === module) {
    const args = process.argv.slice(2);
    const command = args[0] || 'scan';
    const fs = require('fs');
const path = require('path');

class SyntaxChecker {
    constructor() {
        this.errors = [];
        this.checkedFiles = [];
    }

    async scanProject(directory = '.') {
        console.log('🔍 Scanning project for syntax errors...\n');
        
        try {
            await this.scanDirectory(directory);
            
            if (this.errors.length === 0) {
                console.log('✅ No syntax errors found');
                return {
                    success: true,
                    filesChecked: this.checkedFiles.length,
                    errors: []
                };
            } else {
                console.log(`❌ Found ${this.errors.length} syntax error(s):`);
                this.errors.forEach((error, index) => {
                    console.log(`\n${index + 1}. ${error.file}:`);
                    console.log(`   Error: ${error.message}`);
                    console.log(`   Line: ${error.line || 'Unknown'}`);
                });
                
                return {
                    success: false,
                    filesChecked: this.checkedFiles.length,
                    errors: this.errors
                };
            }
        } catch (error) {
            console.error('❌ Scan failed:', error.message);
            throw error;
        }
    }

    async scanDirectory(directory) {
        const items = fs.readdirSync(directory);
        
        for (const item of items) {
            const fullPath = path.join(directory, item);
            const stat = fs.statSync(fullPath);
            
            if (stat.isDirectory() && !this.shouldSkipDirectory(item)) {
                await this.scanDirectory(fullPath);
            } else if (stat.isFile() && this.isJavaScriptFile(item)) {
                await this.checkFile(fullPath);
            }
        }
    }

    shouldSkipDirectory(dirname) {
        const skipDirs = ['node_modules', '.git', 'coverage', 'dist', 'build'];
        return skipDirs.includes(dirname);
    }

    isJavaScriptFile(filename) {
        return filename.endsWith('.js') || filename.endsWith('.mjs');
    }

    async checkFile(filePath) {
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            this.checkedFiles.push(filePath);
            
            this.checkBasicSyntax(filePath, content);
            
            try {
                new Function(content);
            } catch (syntaxError) {
                this.errors.push({
                    file: filePath,
                    message: syntaxError.message,
                    line: this.extractLineNumber(syntaxError.message),
                    type: 'syntax'
                });
            }
            
        } catch (error) {
            this.errors.push({
                file: filePath,
                message: `Cannot read file: ${error.message}`,
                type: 'file'
            });
        }
    }

    checkBasicSyntax(filePath, content) {
        const lines = content.split('\n');
        
        let braceCount = 0;
        let parenCount = 0;
        let bracketCount = 0;
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            
            for (const char of line) {
                switch (char) {
                    case '{':
                        braceCount++;
                        break;
                    case '}':
                        braceCount--;
                        break;
                    case '(':
                        parenCount++;
                        break;
                    case ')':
                        parenCount--;
                        break;
                    case '[':
                        bracketCount++;
                        break;
                    case ']':
                        bracketCount--;
                        break;
                }
            }
        }
        
        if (braceCount !== 0) {
            this.errors.push({
                file: filePath,
                message: `Unmatched braces: ${braceCount > 0 ? 'missing closing' : 'extra closing'} brace(s)`,
                type: 'structure'
            });
        }
        
        if (parenCount !== 0) {
            this.errors.push({
                file: filePath,
                message: `Unmatched parentheses: ${parenCount > 0 ? 'missing closing' : 'extra closing'} parenthesis`,
                type: 'structure'
            });
        }
        
        if (bracketCount !== 0) {
            this.errors.push({
                file: filePath,
                message: `Unmatched brackets: ${bracketCount > 0 ? 'missing closing' : 'extra closing'} bracket(s)`,
                type: 'structure'
            });
        }
    }

    extractLineNumber(message) {
        const match = message.match(/line (\d+)/i);
        return match ? parseInt(match[1]) : null;
    }

    async autoFix(filePath) {
        try {
            let content = fs.readFileSync(filePath, 'utf8');
            let modified = false;
            
            const trailingCommaRegex = /,(\s*[}\]])/g;
            if (trailingCommaRegex.test(content)) {
                content = content.replace(trailingCommaRegex, '$1');
                modified = true;
            }
            
            if (modified) {
                const backup = `${filePath}.backup`;
                fs.writeFileSync(backup, fs.readFileSync(filePath));
                fs.writeFileSync(filePath, content);
                console.log(`✅ Auto-fixed ${filePath} (backup saved as ${backup})`);
                return true;
            }
            
            return false;
        } catch (error) {
            console.error(`❌ Failed to auto-fix ${filePath}:`, error.message);
            return false;
        }
    }
}

if (require.main === module) {
    const args = process.argv.slice(2);
    const command = args[0] || 'scan';
    
    const checker = new SyntaxChecker();
    
    switch (command) {
        case 'scan':
            checker.scanProject(args[1] || '.')
                .then(result => {
                    process.exit(result.success ? 0 : 1);
                })
                .catch(error => {
                    console.error('❌ Scan failed:', error.message);
                    process.exit(1);
                });
            break;
            
        case 'fix':
            const filePath = args[1];
            if (!filePath) {
                console.error('❌ Please specify a file to fix');
                process.exit(1);
            }
            
            checker.autoFix(filePath)
                .then(fixed => {
                    console.log(fixed ? '✅ File fixed' : 'ℹ️ No fixes needed');
                    process.exit(0);
                })
                .catch(error => {
                    console.error('❌ Fix failed:', error.message);
                    process.exit(1);
                });
            break;
            
        default:
            console.log('Usage:');
            console.log('  node syntax-checker.js scan [directory]');
            console.log('  node syntax-checker.js fix <file>');
            process.exit(1);
    }
}

module.exports = SyntaxChecker;
    const checker = new SyntaxChecker();
    
    switch (command) {
        case 'scan':
            checker.scanProject(args[1] || '.')
                .then(result => {
                    process.exit(result.success ? 0 : 1);
                })
                .catch(error => {
                    console.error('❌ Scan failed:', error.message);
                    process.exit(1);
                });
            break;
            
        case 'fix':
            const filePath = args[1];
            if (!filePath) {
                console.error('❌ Please specify a file to fix');
                process.exit(1);
            }
            
            checker.autoFix(filePath)
                .then(fixed => {
                    console.log(fixed ? '✅ File fixed' : 'ℹ️ No fixes needed');
                    process.exit(0);
                })
                .catch(error => {
                    console.error('❌ Fix failed:', error.message);
                    process.exit(1);
                });
            break;
            
        default:
            console.log('Usage:');
            console.log('  node syntax-checker.js scan [directory]');
            console.log('  node syntax-checker.js fix <file>');
            process.exit(1);
    }
}

module.exports = SyntaxChecker;
