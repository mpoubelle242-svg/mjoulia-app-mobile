describe('Task management', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should create a new task', async () => {
    await element(by.text('Tâches')).tap();
    await element(by.id('addTaskButton')).tap();
    await element(by.id('taskTitleInput')).typeText('Nouvelle tâche E2E');
    await element(by.id('taskDescriptionInput')).typeText('Description test');
    await element(by.text('Enregistrer')).tap();
    await expect(element(by.text('Nouvelle tâche E2E'))).toBeVisible();
  });

  it('should edit an existing task', async () => {
    await element(by.text('Tâches')).tap();
    await element(by.text('Nouvelle tâche E2E')).tap();
    await element(by.id('editTaskButton')).tap();
    await element(by.id('taskTitleInput')).replaceText('Tâche modifiée');
    await element(by.text('Sauvegarder')).tap();
    await expect(element(by.text('Tâche modifiée'))).toBeVisible();
  });

  it('should mark task as completed', async () => {
    await element(by.text('Tâches')).tap();
    await element(by.id('taskCheckbox')).atIndex(0).tap();
    await expect(element(by.id('completedBadge'))).toBeVisible();
  });
});