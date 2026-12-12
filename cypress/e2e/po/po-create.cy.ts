describe('Purchase Order - Create', () => {
  it('Visits the /generator page and creates a purchase order', () => {
    cy.visit('/');
    cy.get('button').click();
    cy.contains('a', 'Generator').click();
    cy.wait(1000);
    cy.get('mat-select[formControlName=vendorId]').click().get('mat-option').contains('Rahul Krishna').click();
    cy.wait(1000);
    cy.get('mat-select[formControlName=productId]').click().get('mat-option').contains('Krishna Widget').click();
    cy.get('input[formControlName=quantity]').click().type('3');
    cy.get('button').contains('Update Purchase Order').click();
    cy.get('button').contains('Complete Purchase Order').click();
    cy.wait(1000);
    cy.contains('created');
  });
});
