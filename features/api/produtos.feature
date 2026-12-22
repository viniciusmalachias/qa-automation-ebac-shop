# language: pt
@api @epic:API @feature:Produtos
Funcionalidade: API de produtos da vitrine
  Como front end da loja
  Quero listar e detalhar produtos pela API

  @severity:critical
  Cenário: Listar produtos com sucesso
    Quando listo 5 produtos
    Então o status da resposta é 200
    E a resposta é uma lista com 5 produtos
    E todos os produtos têm id, nome e preço em "BRL"

  @severity:critical
  Cenário: Detalhar um produto que existe
    Quando detalho o produto 4104
    Então o status da resposta é 200
    E o nome do produto é "Ingrid Running Jacket"
    E o produto tem variações de tamanho e cor

  @exploratorio @severity:normal
  Cenário: Detalhar um produto que não existe
    Quando detalho o produto 999999
    Então o status da resposta é 404
    E o código de erro da resposta é "woocommerce_rest_product_invalid_id"

  @exploratorio @severity:normal
  Esquema do Cenário: Listar produtos com por página inválido
    Quando listo produtos com per_page "<valor>"
    Então o status da resposta é 400
    E o código de erro da resposta é "rest_invalid_param"

    Exemplos:
      | valor |
      | 0     |
      | 1000  |
      | abc   |
