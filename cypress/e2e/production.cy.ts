describe("Página de Sugestões de Produção", () => {
  beforeEach(() => {
    cy.intercept("GET", "/api/production/suggestion", {
      fixture: "suggestions.json",
    }).as("getSuggestions");

    cy.visit("/production");
  });

  it("deve carregar os dados da fixture e renderizar a tabela corretamente", () => {
    cy.get("button").contains("Calcule as sugestões").click();

    cy.wait("@getSuggestions");

    cy.get("h2").should("contain", "R$ 3157.50");

    cy.get("tbody tr").should("have.length", 2);

    cy.get("tbody tr")
      .first()
      .within(() => {
        cy.get("td").eq(0).should("contain", "Produto Premium A");
        cy.get("td").eq(1).should("contain", "15");
        cy.get("td").eq(2).should("contain", "1807.50");
      });

    cy.get("tbody tr")
      .last()
      .within(() => {
        cy.get("td").eq(0).should("contain", "Produto Standard B");
        cy.get("td").eq(1).should("contain", "30");
        cy.get("td").eq(2).should("contain", "1350.00");
      });
  });
});
