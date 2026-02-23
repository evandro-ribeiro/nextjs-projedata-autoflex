describe("Página de Gerenciador de Matérias-Primas", () => {
  beforeEach(() => {
    cy.intercept("GET", "/api/raw-materials", {
      fixture: "raw-materials.json",
    }).as("getMaterials");

    cy.visit("/raw-materials");
    cy.wait("@getMaterials");
  });

  it("deve listar as matérias-primas corretamente", () => {
    cy.get("h1").should("contain", "Gerenciador de Matérias-Primas");
    cy.get("tbody tr").should("have.length", 2);
  });

  it("deve abrir o formulário e cancelar a criação de uma nova matéria-prima", () => {
    cy.get("button").contains("Adicionar Material").click();

    cy.get("h2").should("contain", "Criar nova matéria-prima");

    cy.get('input[placeholder="Adicione um nome para a matéria-prima"]').type(
      "Teste Cancelamento",
    );

    cy.get("button").contains("Cancelar").click();

    cy.contains("Criar nova matéria-prima").should("not.exist");
    cy.get("button").contains("Adicionar Material").should("be.visible");
  });

  it("deve criar uma nova matéria-prima com sucesso", () => {
    cy.get("button").contains("Adicionar Material").click();

    cy.get('input[placeholder="Adicione um nome para a matéria-prima"]').type(
      "Plástico",
    );
    cy.get('input[type="number"]').clear().type("1000");

    cy.intercept("POST", "/api/raw-materials", { statusCode: 201 }).as(
      "createMaterial",
    );

    cy.intercept("GET", "/api/raw-materials", [
      { id: 1, name: "Madeira de Carvalho", stockQuantity: 150 },
      { id: 2, name: "Aço Inoxidável", stockQuantity: 500 },
      { id: 3, name: "Plástico", stockQuantity: 1000 },
    ]).as("getMaterialsAfterCreate");

    cy.get("button").contains("Salvar Matéria-Prima").click();

    cy.wait("@createMaterial");
    cy.wait("@getMaterialsAfterCreate");

    cy.contains("Criar nova matéria-prima").should("not.exist");

    cy.get("tbody tr").should("have.length", 3);
    cy.get("tbody tr")
      .last()
      .within(() => {
        cy.get("td").eq(1).should("contain", "Plástico");
        cy.get("td").eq(2).should("contain", "1000");
      });
  });

  it("deve editar uma matéria-prima com sucesso", () => {
    cy.intercept("PATCH", "/api/raw-materials/1", { statusCode: 200 }).as(
      "patchMaterial",
    );

    cy.get("tbody tr").first().find("button").contains("Editar").click();

    cy.get("tbody tr")
      .first()
      .within(() => {
        cy.get('input[type="text"]').clear().type("Madeira Pinus");
        cy.get('input[type="number"]').clear().type("200");
      });

    cy.intercept("GET", "/api/raw-materials", [
      { id: 1, name: "Madeira Pinus", stockQuantity: 200 },
      { id: 2, name: "Aço Inoxidável", stockQuantity: 500 },
    ]).as("getMaterialsUpdated");

    cy.get("tbody tr").first().find("button").contains("Salvar").click();

    cy.wait("@patchMaterial");
    cy.wait("@getMaterialsUpdated");

    cy.get("tbody tr")
      .first()
      .within(() => {
        cy.get("td").eq(1).should("contain", "Madeira Pinus");
        cy.get("td").eq(2).should("contain", "200");
      });
  });

  it("deve cancelar a edição de uma matéria-prima", () => {
    cy.get("tbody tr").first().find("button").contains("Editar").click();
    cy.get("tbody tr")
      .first()
      .find('input[type="text"]')
      .clear()
      .type("Nome Errado");
    cy.get("tbody tr").first().find("button").contains("Cancelar").click();
    cy.get("tbody tr").first().should("contain", "Madeira de Carvalho");
  });

  it("deve excluir uma matéria-prima", () => {
    cy.intercept("DELETE", "/api/raw-materials/1", { statusCode: 200 }).as(
      "deleteMaterial",
    );

    cy.on("window:confirm", (str) => {
      expect(str).to.equal("Excluir esta matéria-prima?");
      return true;
    });

    cy.intercept("GET", "/api/raw-materials", [
      { id: 2, name: "Aço Inoxidável", stockQuantity: 500 },
    ]).as("getMaterialsDeleted");

    cy.get("tbody tr").first().find("button").contains("Excluir").click();

    cy.wait("@deleteMaterial");
    cy.wait("@getMaterialsDeleted");

    cy.get("tbody tr").should("have.length", 1);
    cy.get("tbody tr").first().should("contain", "Aço Inoxidável");
  });

  it("deve exibir mensagem de estado vazio", () => {
    cy.intercept("GET", "/api/raw-materials", []).as("getEmptyMaterials");
    cy.visit("/raw-materials");
    cy.wait("@getEmptyMaterials");

    cy.get("tbody tr td").should(
      "contain",
      "Nenhuma matéria-prima encontrada.",
    );
  });
});
