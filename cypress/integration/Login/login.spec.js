/* global describe, it, cy, expect */
describe('Login médico', () => {
  it('abre o painel do mesmo médico após cadastro e novo login', () => {
    cy.newDoctor().then(doctor => {
      cy.registerDoctor(doctor).then(({ statusCode, body }) => {
        expect(statusCode).to.eq(201)
        const id = body.user.public_id
        expect(id).to.be.a('string').and.not.be.empty
        cy.location('pathname').should('eq', '/doctor')
        cy.get('[data-cy=dashboard-stats]').should('be.visible')
        cy.clearLocalStorage()
        cy.intercept('GET', `**/doctors/${id}/dashboard-stats`).as('stats')
        cy.login(doctor).then(response => {
          expect(response.statusCode).to.eq(200)
          expect(response.body.user.public_id).to.eq(id)
        })
        cy.wait('@stats').its('response.statusCode').should('eq', 200)
        cy.location('pathname').should('eq', '/doctor')
        cy.get('[data-cy=dashboard-stats]').should('be.visible').and('contain', 'Pacientes')
      })
    })
  })

  it('recusa senha incorreta e impede acesso anônimo', () => {
    cy.newDoctor().then(doctor => {
      cy.createDoctor(doctor)
      cy.login({ ...doctor, password: 'Invalid-123!' }).its('statusCode').should('eq', 401)
      cy.get('[data-cy=auth-error]').should('be.visible')
      cy.visit('/doctor')
      cy.location('pathname').should('eq', '/')
      cy.get('[data-cy=login-email]').should('be.visible')
    })
  })
})
