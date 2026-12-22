describe('Login screen', () => {
  beforeEach(() => {
    cy.visit('/login');
  });

  it('renders the login form', () => {
    cy.get('[data-testid="email-input"]').should('exist');
    cy.get('[data-testid="password-input"]').should('exist');
    cy.get('[data-testid="login-button"]').should('exist');
  });

  it('shows account details and logs out only after confirmation', () => {
    // Replace with your Supabase test credentials before running this test
    const testEmail = 'test@example.com';
    const testPassword = 'password123';

    cy.get('[data-testid="email-input"]').type(testEmail);
    cy.get('[data-testid="password-input"]').type(testPassword);
    cy.get('[data-testid="login-button"]').click();

    cy.url().should('include', '/');
    cy.get('[data-testid="settings-button"]').should('be.visible');
    cy.get('[data-testid="logout-button"]').should('not.exist');

    // Story_008: opens Settings before exercising the confirmed logout flow.
    cy.get('[data-testid="settings-button"]').click();
    cy.url().should('include', '/settings');
    cy.contains('ACCOUNT').should('be.visible');
    cy.contains(testEmail).should('be.visible');
    cy.contains('App version').should('be.visible');
    cy.readFile('app.json').then((config: { expo: { version: string } }) => {
      cy.contains(config.expo.version).should('be.visible');
    });

    // Story_009: trimmed names control saving, and photo choices remain inline and dismissible.
    cy.get('[data-testid="profile-first-name"]').invoke('val').then((value) => {
      const currentName = String(value ?? '');
      cy.get('[data-testid="profile-first-name"]')
        .clear()
        .type(` ${currentName.trim()} `);
      cy.get('[data-testid="save-profile-names"]')
        .should('have.attr', 'aria-disabled', 'true');

      cy.get('[data-testid="profile-first-name"]')
        .clear()
        .type(`${currentName.trim()} changed`);
      cy.get('[data-testid="save-profile-names"]')
        .should('not.have.attr', 'aria-disabled', 'true');

      cy.get('[data-testid="profile-first-name"]').clear();
      if (currentName.length > 0) {
        cy.get('[data-testid="profile-first-name"]').type(currentName);
      }
      cy.get('[data-testid="save-profile-names"]')
        .should('have.attr', 'aria-disabled', 'true');
    });

    cy.get('[aria-label="Change profile photo"]').click();
    cy.get('[data-testid="take-profile-photo"]').should('be.visible');
    cy.get('[data-testid="choose-profile-photo"]').should('be.visible');
    cy.contains('Cancel').click();
    cy.get('[data-testid="take-profile-photo"]').should('not.exist');

    cy.get('[data-testid="logout-button"]').click();
    cy.contains('Log out of Eaves?').should('be.visible');
    cy.contains('Cancel').click();
    cy.contains('Log out of Eaves?').should('not.exist');
    cy.url().should('include', '/settings');

    cy.get('[data-testid="logout-button"]').click();
    cy.get('[data-testid="confirm-logout-button"]').click();
    cy.url().should('include', '/login');
  });
});
