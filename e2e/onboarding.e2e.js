describe('Onboarding flow', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should show welcome screen', async () => {
    await expect(element(by.text('Bienvenue'))).toBeVisible();
  });

  it('should navigate to create account screen', async () => {
    await element(by.text('Créer un compte')).tap();
    await expect(element(by.text('Création de compte'))).toBeVisible();
  });

  it('should fill registration form', async () => {
    await element(by.text('Créer un compte')).tap();
    await element(by.id('emailInput')).typeText('test@example.com');
    await element(by.id('passwordInput')).typeText('password123');
    await element(by.id('confirmPasswordInput')).typeText('password123');
    await element(by.text('S\'inscrire')).tap();
    await expect(element(by.text('Dashboard'))).toBeVisible();
  });
});
