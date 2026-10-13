describe('Vendor - Update', () => {
  it('Visits the /vendors page and updates a vendor', () => {
    cy.visit('/');
    cy.get('button').click();
    cy.contains('a', 'Vendors').click();
    cy.wait(1000);
    cy.get('mat-list-item').first().click();
    cy.wait(1000);
    cy.get('input[formcontrolname=name]').clear();
    cy.get('input[formcontrolname=name]').click({ force: true }).type('Updated Vendor');
    cy.get('button').contains('Save').click();
    cy.wait(1000);
    cy.contains('Updated Vendor');
  });
});
