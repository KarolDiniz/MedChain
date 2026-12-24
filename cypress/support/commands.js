/* global Cypress, cy */
Cypress.Commands.add('newDoctor', () => {
  return cy.fixture('doctor').then(profile => ({
    ...profile,
    email: `doctor-${crypto.randomUUID()}@example.com`,
    CRM: String(Cypress._.random(100000, 999999)),
  }))
})

Cypress.Commands.add('createDoctor', doctor => {
  return cy.request('POST', '/api/v1/auth/register-doctor', doctor)
    .its('status').should('eq', 201)
})

Cypress.Commands.add('openDoctorLogin', () => {
  cy.visit('/')
  cy.get('[data-cy=doctor-access]').click()
})

Cypress.Commands.add('login', ({ email, password }) => {
  cy.intercept('POST', '**/auth/login').as('login')
  cy.openDoctorLogin()
  cy.get('[data-cy=login-email]').type(email)
  cy.get('[data-cy=login-password]').type(password, { log: false })
  cy.get('[data-cy=login-submit]').click()
  return cy.wait('@login').its('response')
})

Cypress.Commands.add('registerDoctor', doctor => {
  cy.intercept('POST', '**/auth/register-doctor').as('registration')
  cy.openDoctorLogin()
  cy.get('[data-cy=doctor-signup]').click()
  cy.get('[data-cy=register-full-name]').type(doctor.full_name)
  cy.get('[data-cy=register-email]').type(doctor.email)
  cy.get('[data-cy=register-crm]').type(doctor.CRM)
  cy.get('[data-cy=register-specialty]').type(doctor.specialty)
  cy.get('[data-cy=register-password]').type(doctor.password, { log: false })
  cy.get('[data-cy=register-confirm-password]').type(doctor.password, { log: false })
  cy.get('[data-cy=register-submit]').click()
  return cy.wait('@registration').its('response')
})
