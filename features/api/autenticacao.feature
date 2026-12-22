# language: pt
@api @epic:API @feature:Acesso
Funcionalidade: Autenticação e controle de acesso
  Como loja
  Quero que áreas restritas não abram sem credencial

  @exploratorio @severity:blocker
  Esquema do Cenário: Rotas administrativas sem token devolvem 401
    Quando faço uma requisição GET para "<rota>"
    Então o status da resposta é 401
    E o código de erro da resposta é "woocommerce_rest_cannot_view"

    Exemplos:
      | rota                    |
      | /wp-json/wc/v3/products  |
      | /wp-json/wc/v3/orders    |
      | /wp-json/wc/v3/customers |

  @exploratorio @severity:blocker
  Esquema do Cenário: Rota administrativa com credencial inválida devolve 401
    Quando faço uma requisição GET para "/wp-json/wc/v3/products" com o header Authorization "<authorization>"
    Então o status da resposta é 401
    E o código de erro da resposta é "woocommerce_rest_cannot_view"

    Exemplos:
      | authorization   |
      | Bearer abc123   |
      | Basic eDp5      |

  @exploratorio @severity:critical
  Cenário: Criar post sem estar logado devolve 401
    Quando envio POST para "/wp-json/wp/v2/posts" sem nonce e sem token com o corpo:
      """
      {"title": "teste"}
      """
    Então o status da resposta é 401
    E o código de erro da resposta é "rest_cannot_create"

  @exploratorio @severity:normal
  Esquema do Cenário: Login com dados inválidos não cria sessão
    Quando tento entrar pelo formulário com o usuário "<usuario>" e a senha "<senha>"
    Então o status da resposta é 200
    E a página de login mostra uma mensagem de erro
    E nenhum cookie de usuário logado é criado

    Exemplos:
      | usuario               | senha          |
      | naoexiste@example.com | senhaerrada123 |
      | naoexiste@example.com |                |

  @requer-credenciais @severity:blocker
  Cenário: Login com o usuário do arquivo .env cria a sessão
    Quando entro pelo formulário com o usuário do arquivo .env
    Então o cookie de usuário logado é criado

  @exploratorio @observacao @severity:minor
  Cenário: A listagem de usuários do WordPress responde sem token (só observação)
    Quando faço uma requisição GET para "/wp-json/wp/v2/users"
    Então o status da resposta é 200
    E o primeiro usuário da lista mostra id e nome
