describe('Vendor - Delete', () => {
  it('Visits the /vendors page and deletes a vendor', () => {
    cy.visit('/');
    cy.get('button').click();
    cy.contains('a', 'Vendors').click();
    cy.wait(1000);

    // 1. Grab the text of the first vendor row BEFORE deleting it
    cy.get('mat-list-item').first().invoke('text').as('vendorText');

    // 2. Click the first vendor row to open the details view
    cy.get('mat-list-item').first().click();
    cy.wait(1000);

    // 3. Click the Delete button
    cy.get('button').contains('Delete').click();
    cy.wait(1000);
  });
});
