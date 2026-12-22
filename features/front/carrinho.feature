# language: pt
@front @epic:Frontend @feature:Carrinho
Funcionalidade: Carrinho de compras
  Como cliente da loja
  Quero mudar a quantidade dos itens e ver o valor certo

  Contexto:
    Dado que tenho o produto "Ingrid Running Jacket" no tamanho "M" e cor "Red" no carrinho

  @severity:critical
  Esquema do Cenário: Mudar a quantidade recalcula subtotal e total
    Quando altero a quantidade do item para <quantidade>
    Então o subtotal e o total do carrinho são o preço unitário vezes <quantidade>

    Exemplos:
      | quantidade |
      | 2          |
      | 5          |
      | 10         |

  @severity:normal
  Cenário: Diminuir a quantidade também recalcula o valor
    Quando altero a quantidade do item para 4
    E altero a quantidade do item para 2
    Então o subtotal e o total do carrinho são o preço unitário vezes 2

  @severity:normal
  Cenário: Quantidade zero tira o item e mostra o carrinho vazio
    Quando altero a quantidade do item para 0
    Então o carrinho está vazio
