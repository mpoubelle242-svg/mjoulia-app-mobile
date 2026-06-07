describe('Dark/light mode toggle', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should switch between light and dark mode', async () => {
    await element(by.text('Paramètres')).tap();
    await expect(element(by.text('Mode sombre'))).toBeVisible();
    
    // Toggle dark mode
    await element(by.id('darkModeSwitch')).tap();
    await expect(element(by.id('darkModeSwitch'))).toHaveToggleValue(true);
    
    // Check if theme changed (by checking background color or text style)
    // This is a simple check - in real tests you'd verify actual styling
    await expect(element(by.text('Mode sombre activé'))).toBeVisible();
    
    // Toggle back to light mode
    await element(by.id('darkModeSwitch')).tap();
    await expect(element(by.id('darkModeSwitch'))).toHaveToggleValue(false);
  });
});