describe('Dashboard navigation', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should display main tabs', async () => {
    await expect(element(by.text('Dashboard'))).toBeVisible();
    await expect(element(by.text('Tâches'))).toBeVisible();
    await expect(element(by.text('Contacts'))).toBeVisible();
    await expect(element(by.text('Paramètres'))).toBeVisible();
  });

  it('should switch between tabs', async () => {
    await element(by.text('Tâches')).tap();
    await expect(element(by.text('Liste des tâches'))).toBeVisible();
    await element(by.text('Contacts')).tap();
    await expect(element(by.text('Liste des contacts'))).toBeVisible();
    await element(by.text('Paramètres')).tap();
    await expect(element(by.text('Préférences'))).toBeVisible();
    await element(by.text('Dashboard')).tap();
    await expect(element(by.text('Dashboard'))).toBeVisible();
  });
});