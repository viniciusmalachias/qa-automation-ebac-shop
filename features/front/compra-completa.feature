# language: pt
@front @epic:Frontend @feature:Compra
Funcionalidade: Compra completa na EBAC Shop
  Para comprar uma roupa sem complicação
  Como cliente da loja
  Quero ir da vitrine até o pedido recebido

  @critico @severity:blocker
  Cenário: Comprar uma jaqueta, mudar a quantidade e finalizar o pedido
    Dado que estou na página inicial da loja
    Quando escolho o produto "Ingrid Running Jacket" na vitrine
    E adiciono ao carrinho um tamanho e cor que tenham estoque
    E acesso a tela de carrinho
    Então o carrinho mostra 1 item "Ingrid Running Jacket"
    Quando altero a quantidade do item para 3
    Então o subtotal e o total do carrinho são o preço unitário vezes 3
    Quando sigo para o checkout
    E finalizo a compra com pagamento na entrega
    Então vejo o pedido recebido
    E o pedido lista o produto no tamanho e cor escolhidos, com 3 unidades
    E o total do pedido é o preço unitário vezes 3
    E a forma de pagamento do pedido é "Pagamento na entrega"
