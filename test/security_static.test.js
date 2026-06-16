const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

describe('Security Configuration (Static Check)', () => {
    const htmlPath = path.join(__dirname, '../index.html');
    const htmlContent = fs.readFileSync(htmlPath, 'utf8');

    it('should NOT have frame-ancestors in CSP meta tag', () => {
        const cspMatch = htmlContent.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
        assert.ok(cspMatch, 'CSP meta tag not found');
        const cspContent = cspMatch[1];
        assert.strictEqual(cspContent.includes('frame-ancestors'), false, 'CSP should not contain frame-ancestors directive');
    });

    it('should have basic CSP directives', () => {
        const cspMatch = htmlContent.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
        const cspContent = cspMatch[1];
        assert.ok(cspContent.includes("default-src 'self'"), 'Missing default-src self');
        assert.ok(cspContent.includes("script-src 'self'"), 'Missing script-src self');
        assert.ok(cspContent.includes("object-src 'none'"), 'Missing object-src none');
    });

    it('should have JS-based frame busting', () => {
        assert.ok(htmlContent.includes('window.top !== window.self'), 'Missing frame busting logic');
    });
});
