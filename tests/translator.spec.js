const { test, expect } = require('@playwright/test');
const scenarios = require('../test-data/scenarios.json');

test.describe('Swift Translator Automation Suite', () => {
    
    test.beforeEach(async ({ page }) => {
        // Step 1: Navigate to the site and wait for it to be ready
        await page.goto('https://www.swifttranslator.com/', { waitUntil: 'networkidle' });
        // Small additional wait for client-side scripts
        await page.waitForTimeout(1000);
    });

    for (const scenario of scenarios) {
        test(`${scenario.id}: ${scenario.name}`, async ({ page }) => {
            // Step 2: Locate the Singlish Input area
            const inputArea = page.locator('textarea[placeholder*="Singlish"]'); 
            
            // Step 3: Type the input sequentially to trigger real-time transliteration
            await inputArea.click();
            await inputArea.clear();
            await inputArea.pressSequentially(scenario.input, { delay: 30 });
            await page.keyboard.press('Space'); 

            // Step 4: Wait for the conversion to appear in the output area
            const outputArea = page.locator('.card:has-text("Sinhala") .whitespace-pre-wrap');
            
            // Wait for the text to contain non-empty content
            await expect(async () => {
                const text = await outputArea.innerText();
                expect(text.trim().length).toBeGreaterThan(0);
            }).toPass({ timeout: 10000 });

            // Step 5: Get the generated Sinhala text
            const actualOutput = await outputArea.innerText();

            // Step 6: Validate
            console.log(`Testing: ${scenario.input} -> Result: ${actualOutput}`);
            expect(actualOutput.trim()).toBe(scenario.expected);
        });
    }

    // Example UI Test
    test('Pos_UI_0001: Clear button functionality', async ({ page }) => {
        const inputArea = page.locator('textarea[placeholder*="Singlish"]');
        await inputArea.fill('Testing clear');
        
        // Find and click the main Clear button at the bottom
        await page.click('button:has-text("Clear")'); 
        
        await expect(inputArea).toBeEmpty();
    });
});
