# language: pt
@api @epic:API @feature:Carrinho
Funcionalidade: API de carrinho
  Como front end da loja
  Quero montar um carrinho pela API

  Contexto:
    Dado que tenho um carrinho novo na API
    E uma variação com estoque do produto 4104

  @severity:critical
  Cenário: Adicionar, atualizar e remover um item
    Quando adiciono 2 unidades dessa variação
    Então o status da resposta é 201
    E o carrinho tem 1 item com 2 unidades
    E o total do carrinho é o preço unitário vezes 2
    Quando atualizo a quantidade do item para 3
    Então o status da resposta é 200
    E o total do carrinho é o preço unitário vezes 3
    Quando removo o item do carrinho
    Então o status da resposta é 200
    E o carrinho da API está vazio

  @exploratorio @severity:critical
  Cenário: Sem Nonce e sem Cart-Token a loja barra a escrita no carrinho
    Quando envio POST para "/wp-json/wc/store/v1/cart/add-item" sem nonce e sem token com o corpo:
      """
      {"id": ID_DA_VARIACAO, "quantity": 1}
      """
    Então o status da resposta é 401
    E o código de erro da resposta é "woocommerce_rest_missing_nonce"

  @exploratorio @severity:normal
  Cenário: Adicionar sem enviar nenhum payload
    Quando envio POST para "/wp-json/wc/store/v1/cart/add-item" com nonce e token e sem corpo
    Então o status da resposta é 400
    E o código de erro da resposta é "woocommerce_rest_cart_invalid_product"

  @exploratorio @severity:normal
  Cenário: Adicionar com JSON quebrado
    Quando envio POST para "/wp-json/wc/store/v1/cart/add-item" com nonce e token e o corpo:
      """
      {id:
      """
    Então o status da resposta é 400
    E o código de erro da resposta é "rest_invalid_json"

  @exploratorio @severity:normal
  Esquema do Cenário: Adicionar com quantidade inválida
    Quando envio POST para "/wp-json/wc/store/v1/cart/add-item" com nonce e token e o corpo:
      """
      {"id": ID_DA_VARIACAO, "quantity": <quantidade>}
      """
    Então o status da resposta é 400
    E o código de erro da resposta é "<codigo>"

    Exemplos:
      | quantidade | codigo                                          |
      | 0          | woocommerce_rest_product_invalid_quantity       |
      | -1         | woocommerce_rest_product_invalid_quantity       |
      | "abc"      | rest_invalid_param                              |
      | 9999       | woocommerce_rest_product_partially_out_of_stock |

  @exploratorio @severity:normal
  Cenário: Adicionar produto variável sem escolher a variação
    Quando envio POST para "/wp-json/wc/store/v1/cart/add-item" com nonce e token e o corpo:
      """
      {"id": 4104, "quantity": 1}
      """
    Então o status da resposta é 400
    E o código de erro da resposta é "woocommerce_rest_missing_attributes"
