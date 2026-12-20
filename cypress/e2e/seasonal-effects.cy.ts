describe('Seasonal Effects', () => {
  const december = new Date(2026, 11, 20).getTime();

  beforeEach(() => {
    window.localStorage.setItem('CapacitorStorage.messuarement-system', 'Imperial');
    cy.clock(december, ['Date']);
  });

  it('Toggle off hides snowflakes on home, toggle on shows them again', () => {
    cy.visit('#/');
    cy.get('.snowflake').should('have.length.greaterThan', 0);

    cy.visit('#/user');
    cy.dataCy('menu-settings').click();
    cy.dataCy('toggle-seasonal-effects').should('be.checked');
    cy.dataCy('toggle-seasonal-effects').uncheck();

    cy.visit('#/');
    cy.get('header').should('contain.text', 'Home');
    cy.get('.snowflake').should('not.exist');

    cy.visit('#/user');
    cy.dataCy('menu-settings').click();
    cy.dataCy('toggle-seasonal-effects').should('not.be.checked');
    cy.dataCy('toggle-seasonal-effects').check();

    cy.visit('#/');
    cy.get('.snowflake').should('have.length.greaterThan', 0);
  });
});
