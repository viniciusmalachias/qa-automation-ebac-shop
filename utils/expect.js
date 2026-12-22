const { expect } = require('@playwright/test');

module.exports = { expect: expect.configure({ timeout: 10 * 1000 }) };
