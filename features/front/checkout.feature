# language: pt
@front @epic:Frontend @feature:Checkout
Funcionalidade: Validações do checkout
  Como loja
  Quero impedir pedidos com dados ruins

  Contexto:
    Dado que tenho o produto "Ingrid Running Jacket" no tamanho "M" e cor "Red" no carrinho
    E estou na tela de checkout

  @severity:critical
  Esquema do Cenário: Não finaliza com campo obrigatório vazio
    Quando tento finalizar a compra sem preencher nenhum dado
    Então vejo a mensagem de campo obrigatório para "<campo>"
    E continuo na tela de checkout

    Exemplos:
      | campo               |
      | Nome                |
      | Sobrenome           |
      | Endereço            |
      | Cidade              |
      | Telefone            |
      | Endereço de e-mail  |

  @severity:critical
  Esquema do Cenário: Não finaliza com dado inválido
    Quando preencho os dados de cobrança, mas com o campo "<campo>" valendo "<valor>"
    E escolho pagar na entrega
    E aceito os termos
    E tento finalizar a compra
    Então vejo a mensagem "<mensagem>"
    E continuo na tela de checkout

    Exemplos:
      | campo  | valor          | mensagem                           |
      | e-mail | email-invalido | não é um endereço de e-mail válido |
      | CEP    | 123            | não é um CEP válido                |

  @severity:normal
  Cenário: Não finaliza sem aceitar os termos
    Quando preencho os dados de cobrança
    E escolho pagar na entrega
    E tento finalizar a compra
    Então vejo o aviso para aceitar os termos
    E continuo na tela de checkout
