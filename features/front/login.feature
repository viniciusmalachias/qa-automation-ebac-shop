# language: pt
@front @login @epic:Frontend @feature:Login
Funcionalidade: Login na loja
  Como cliente
  Quero entrar na minha conta

  @severity:critical
  Esquema do Cenário: Login com dados inválidos mostra erro e não entra
    Dado que acesso a tela de login
    Quando tento entrar com o e-mail "<email>" e a senha "<senha>"
    Então vejo uma mensagem de erro no login
    E continuo na tela de login

    Exemplos:
      | email                    | senha          |
      | naoexiste@example.com    | senhaerrada123 |
      | naoexiste@example.com    |                |
      |                          | senhaerrada123 |

  @requer-credenciais @severity:blocker
  Cenário: Login com usuário válido do arquivo .env
    Dado que acesso a tela de login
    Quando entro com o usuário do arquivo .env
    Então vejo a área da minha conta
