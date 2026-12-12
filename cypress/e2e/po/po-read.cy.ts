describe('Purchase Order - View', () => {
  it('Visits the /viewer page and finds a purchase order', () => {
    cy.visit('/');
    cy.get('button').click();
    cy.contains('a', 'Viewer').click();
    cy.wait(1000);
    cy.get('mat-select[formControlName=vendor]').click().get('mat-option').contains('Rahul Krishna').click();
    cy.wait(1000);
    cy.get('mat-select[formControlName=purchaseOrder]').click().get('mat-option').last().click();
    cy.contains('P-04');
  });
});
