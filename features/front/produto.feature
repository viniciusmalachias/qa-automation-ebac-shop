# language: pt
@front @epic:Frontend @feature:Produto
Funcionalidade: Página do produto
  Como cliente da loja
  Quero escolher tamanho e cor antes de comprar

  @severity:critical
  Cenário: Não deixa adicionar sem escolher tamanho e cor
    Dado que abro a página do produto "Ingrid Running Jacket"
    Então o botão de adicionar ao carrinho está bloqueado

  @severity:critical
  Cenário: O preço da página do produto é o mesmo do carrinho
    Dado que abro a página do produto "Ingrid Running Jacket"
    Quando adiciono ao carrinho um tamanho e cor que tenham estoque
    E acesso a tela de carrinho
    Então o preço unitário do carrinho é igual ao preço da página do produto
