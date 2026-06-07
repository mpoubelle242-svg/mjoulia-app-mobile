describe('Contacts management', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should add a new contact', async () => {
    await element(by.text('Contacts')).tap();
    await element(by.id('addContactButton')).tap();
    await element(by.id('contactNameInput')).typeText('Jean Dupont');
    await element(by.id('contactEmailInput')).typeText('jean@example.com');
    await element(by.id('contactPhoneInput')).typeText('0123456789');
    await element(by.text('Ajouter')).tap();
    await expect(element(by.text('Jean Dupont'))).toBeVisible();
  });

  it('should search for a contact', async () => {
    await element(by.text('Contacts')).tap();
    await element(by.id('searchInput')).typeText('Jean');
    await expect(element(by.text('Jean Dupont'))).toBeVisible();
  });

  it('should delete a contact', async () => {
    await element(by.text('Contacts')).tap();
    await element(by.text('Jean Dupont')).swipe('left');
    await element(by.text('Supprimer')).tap();
    await expect(element(by.text('Jean Dupont'))).not.toBeVisible();
  });
});