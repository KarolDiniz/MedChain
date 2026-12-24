/* global describe, it, cy */
describe('Cadastro médico', () => {
  it('informa conflito ao reutilizar CRM com outro e-mail', () => {
    cy.newDoctor().then(doctor => {
      cy.createDoctor(doctor)
      cy.registerDoctor({ ...doctor, email: `other-${doctor.email}` })
        .its('statusCode').should('eq', 409)
      cy.get('[data-cy=auth-error]').should('be.visible').and('contain', 'CRM')
      cy.location('pathname').should('eq', '/')
    })
  })
})
