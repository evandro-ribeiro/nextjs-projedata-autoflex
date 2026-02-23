describe("Página de Gerenciador de Produtos", () => {
  beforeEach(() => {
    cy.intercept("GET", "/api/raw-materials", {
      fixture: "raw-materials.json",
    }).as("getMaterials");

    cy.intercept("GET", "/api/products", { fixture: "products.json" }).as(
      "getProducts",
    );

    cy.visit("/products");

    cy.wait(["@getMaterials", "@getProducts"]);
  });

  it("deve listar os produtos e suas composições corretamente", () => {
    cy.get("h1").should("contain", "Gerenciador de Produtos");

    cy.get("tbody tr").should("have.length", 1);

    cy.get("tbody tr")
      .first()
      .within(() => {
        cy.get("td").eq(0).should("contain", "1");
        cy.get("td").eq(1).should("contain", "Mesa de Jantar");
        cy.get("td").eq(2).should("contain", "R$ 450.00");

        cy.get("td")
          .eq(3)
          .within(() => {
            cy.get("li").should("have.length", 2);
            cy.get("li").eq(0).should("contain", "4x Madeira de Carvalho");
            cy.get("li").eq(1).should("contain", "2x Aço Inoxidável");
          });
      });
  });

  it("deve abrir o formulário e cancelar a criação de um novo produto", () => {
    cy.contains("button", "Adicionar Produto").click();

    cy.contains("h2", "Criar Novo Produto").should("be.visible");

    cy.contains("button", "Cancelar").click();

    cy.contains("h2", "Criar Novo Produto").should("not.exist");
    cy.contains("button", "Adicionar Produto").should("be.visible");
  });

  it("deve criar um novo produto com composições com sucesso", () => {
    cy.intercept("POST", "/api/products", { statusCode: 201 }).as(
      "createProduct",
    );
    cy.intercept("GET", "/api/products", [
      {
        id: 1,
        name: "Mesa de Jantar",
        price: 450.0,
        compositions: [],
      },
      {
        id: 2,
        name: "Cadeira Premium",
        price: 150.5,
        compositions: [
          {
            rawMaterialId: 1,
            rawMaterialName: "Madeira de Carvalho",
            requiredQuantity: 2,
          },
        ],
      },
    ]).as("getProductsAfterCreate");

    cy.contains("button", "Adicionar Produto").click();

    cy.get('input[placeholder="Adicione um nome para o produto"]').type(
      "Cadeira Premium",
    );
    cy.contains("label", "Preço (R$)")
      .parent()
      .find('input[type="number"]')
      .clear()
      .type("150.50");

    cy.contains("button", "Adicionar Material").click();

    cy.get("select").first().select("1");
    cy.contains("label", "Quantidade")
      .parent()
      .find('input[type="number"]')
      .clear()
      .type("2");

    cy.contains("button", "Salvar Produto").click();

    cy.wait("@createProduct");
    cy.wait("@getProductsAfterCreate");

    cy.get("tbody tr").should("have.length", 2);
    cy.get("tbody tr").last().should("contain", "Cadeira Premium");
  });

  it("deve editar um produto com sucesso", () => {
    cy.intercept("PATCH", "/api/products/1", { statusCode: 200 }).as(
      "patchProduct",
    );
    cy.intercept("GET", "/api/products", [
      {
        id: 1,
        name: "Mesa Alterada",
        price: 500.0,
        compositions: [
          {
            rawMaterialId: 1,
            rawMaterialName: "Madeira de Carvalho",
            requiredQuantity: 6,
          },
        ],
      },
    ]).as("getProductsUpdated");

    cy.contains("button", "Editar").click();

    cy.get("tbody tr")
      .first()
      .within(() => {
        cy.get('input[type="text"]').clear().type("Mesa Alterada");
        cy.get('input[type="number"]').first().clear().type("500.00");

        cy.get('button[title="Remover item"]').last().click();

        cy.get('input[placeholder="Qtd"]').first().clear().type("6");

        cy.contains("button", "Salvar").click();
      });

    cy.wait("@patchProduct");
    cy.wait("@getProductsUpdated");

    cy.get("tbody tr")
      .first()
      .within(() => {
        cy.get("td").eq(1).should("contain", "Mesa Alterada");
        cy.get("td").eq(2).should("contain", "R$ 500.00");
        cy.get("td").eq(3).should("contain", "6x Madeira de Carvalho");
        cy.get("td").eq(3).should("not.contain", "Aço Inoxidável");
      });
  });

  it("deve excluir um produto", () => {
    cy.intercept("DELETE", "/api/products/1", { statusCode: 200 }).as(
      "deleteProduct",
    );
    cy.intercept("GET", "/api/products", []).as("getProductsDeleted");

    cy.on("window:confirm", (str) => {
      expect(str).to.equal("Você tem certeza que quer deletar este produto?");
      return true;
    });

    cy.contains("button", "Excluir").click();

    cy.wait("@deleteProduct");
    cy.wait("@getProductsDeleted");

    cy.contains("Nenhum produto encontrado.").should("be.visible");
  });

  it("deve exibir mensagem de estado vazio", () => {
    cy.intercept("GET", "/api/products", []).as("getEmptyProducts");
    cy.visit("/products");
    cy.wait("@getEmptyProducts");

    cy.contains("Nenhum produto encontrado.").should("be.visible");
  });
});
