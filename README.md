# Desafio técnico TT-2

# Parte 1
## A) Instruções para a execução
### Docker
Abra o powershell ou qualquer outra aplicação que suporte a linguagem _shell_, dê preferência, se possível, para o _WSL_. Garanta ter docker-desktop instalado em sua máquina local. Após isso, execute o seguinte comando:

```bash
./run.sh
```
Esse comando irá inicializar o container docker de desenvolvimento/produção do aplicativo. Após o docker está configurado e inicializado, execute os seguintes comandos:
```bash
npm i
npm start
```
E... pronto! Você será capaz de acessar o teste técnico. Acesse http://localhost:3000/ para ver o resultado

### Máquina local
Caso decida executar o projeto na máquina local, siga os seguintes comandos abaixo

### 1. Requisitos

- **Node.js LTS** e **npm** (o npm já vem com o Node). Testado na versão 22. O `package.json` pede `>=26.15.0` em `engines`, mas o npm só mostra um aviso e não bloqueia.
- **Ferramentas de compilação**, só se o `better-sqlite3` não conseguir baixar o binário pronto durante o `npm install`.

| Sistema | Instalar o Node | Compilador (só se necessário) |
|---|---|---|
| **Linux** (Ubuntu/Debian) | `curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.41.0/install.sh \| bash` e depois `nvm install --lts` | `sudo apt install build-essential python3` |
| **macOS** | `brew install node` | `xcode-select --install` |
| **Windows** | `winget install OpenJS.NodeJS.LTS` | Visual Studio Build Tools com a carga "Desenvolvimento para desktop com C++" e Python 3 |

### 2. Iniciar

Rode os comandos dentro da pasta `TT-2` (a que contém o `package.json`):

```bash
cd TT-2
npm install
npm start
```

Abra <http://localhost:3000>. O banco `database.sqlite` é criado nessa mesma pasta.

### 3. Variáveis opcionais

| Variável | Para que serve | Padrão |
|---|---|---|
| `SESSION_SECRET` | Segredo da sessão (defina em produção) | valor de desenvolvimento |
| `DB_RESET` | `false` mantém os dados entre reinícios | apaga o banco a cada início |
| `DB_PATH` | Caminho do arquivo do banco | `database.sqlite` |

Como definir:

**Linux / macOS**

```bash
DB_RESET=false npm start
```

**Windows (PowerShell)**

```powershell
$env:DB_RESET="false"; npm start
```

**Windows (cmd)**

```bat
set DB_RESET=false && npm start
```

### 4. Desenvolvimento

```bash
npm run devstart
```

O servidor reinicia automaticamente quando você salva um arquivo.

### 5. Problemas comuns

- **`EADDRINUSE` / porta 3000 ocupada:** feche o outro programa que usa a porta. O servidor mostra o erro e encerra.
- **Erro de `gyp` ou `better-sqlite3` ao instalar:** instale as ferramentas de compilação da tabela do passo 1 e rode `npm install` de novo.
- **Os dados somem a cada reinício:** é o comportamento padrão. Use `DB_RESET=false`.
- **`Missing script: "start"`:** você está fora da pasta `TT-2`.

## B) Decisões tomadas ao longo do desenvolvimento
A primeira decisão tomada para o projeto foi a escolha do _nodeJS_ como principal ferramenta de desenvolvimento, servindo como servidor base para a aplicação, e que cada questão do quiz e o próprio quiz deveriam ser tabelas em um banco de dados, afim de tornar o site o mais escalável possível desde o começo.

Após isso, foi feita a escolha dos frameworks para que o serviço pudesse lidar com os protocolos http(_express_) e mapeamento objeto-relacional(typeorm).

A escolha do _express_ foi feita por esse framework possuir uma vasta gama de materiais de apoio e documentos para o desenvolvimento e suporte da comunidade _dev_. Além do express, o framework _express-session_ foi escolhido para a montagem de _cookies_ seguros e para evitar que o cliente seja capaz de tirar vantagem no quiz.

Já a escolha do _typeorm_ foi feita para tornar mais prático a manipulação de linhas do banco de dados, uma vez que cada linha torna-se uma instância de uma classe. O banco de dados utilizado foi o _sqlite3_ por ser de fácil configuração. Por conta do uso do _typeorm_, a linguagem _TyepScript_ passou a ser utilizada.


## C) Melhorias de acessibilidade
-  **Teclado:** todo o quiz pode ser utilizado por meio das teclas Tab, Enter e Espaço. O foco é deslocado para o título da pergunta quando esta muda e para a caixa de feedback após a resposta; o botão "Próxima pergunta" é o próximo elemento a receber o foco ao pressionar a tecla Tab.
- **Não depende apenas de cores:** respostas corretas e incorretas são indicadas também pelos símbolos ✓/✗ e por um texto oculto ("resposta correta/incorreta") voltado para leitores de tela.
- **Zoom e redimensionamento:** não há rolagem horizontal em larguras de 320px, em tablets, na orientação paisagem ou quando o espaçamento entre textos é aumentado. Os botões possuem, no mínimo, 52px de altura.
- **Outros aspectos:** o contraste do texto é de, pelo menos, 5,4:1; há um indicador de foco visível de 3px; as animações são desativadas para usuários que preferem movimento reduzido; e o idioma da página está definido.

# Parte 2
## Relatório de testes(pagina_teste.html)
### Caixa de _input_ e _ouput_ não responsiva à mudança de layout
### Passos para reproduzir
Abra o navegador de preferência e siga os seguintes passos:

- Ative a barra de ferramentas de dispositivo
- Deixe a largura da resolução menor que 760px

### Resultado Esperado/Obtido
Espera-se que a caixa de _input_ e _ouput_ adapte-se à mudança de resolução da tela, porém, pelo o que é observado, a caixa permanece no mesmo estado e com o tamanho fixo de 760px independentemente da resolução da tela, tornando a entrada de dados uma tarefa frustrante para o usuário.

**Resultado obtido**<br>
<img width="761" height="451" alt="image" src="https://github.com/user-attachments/assets/b36e542d-e46e-45f7-83a2-f9ccb43b3efc" />

### Gravidade
Média

### Navegador utilizado
Mozilla Firefox 161.0
<hr>

### Sistema não lida corretamente com exceção de erro "divisão por zero"
### Passos para reproduzir
Abra o navegador de preferência e siga os seguintes passos:

- Preencha os campos com qualquer dado que preferir
- No campo "Quanto você guarda por semana (R$)" preenche-o com 0
- Clique no botão "calcular"

### Resultado Esperado/Obtido
Espera-se que seja retornado uma mensagem de erro do tipo _"insira um valor diferente de 0"_ para quando o campo poupança for "0", porém é retornado uma mensagem comum, só que falha, do tipo:<br>
_"Guardando R$ 0,00 por semana, você atinge a meta "X" em Infinity semanas."_

**Resultado obtido**<br>
<img width="1309" height="551" alt="image" src="https://github.com/user-attachments/assets/879f7af0-ee66-4194-98bb-373e551409f1" />

### Gravidade
Baixa

### Navegador utilizado
Mozilla Firefox 161.0
<hr>

### Sistema não lida corretamente com números negativos
### Passos para reproduzir
Abra o navegador de preferência e siga os seguintes passos:

- Preencha os campos com qualquer dado que preferir
- No campo "Quanto você guarda por semana (R$)" preenche-o com um valor negativo qualquer
- Clique no botão "calcular"

### Resultado Esperado/Obtido
Espera-se que seja retornado uma mensagem de erro do tipo _"insira um valor positivo diferente de "0""_ quando for negativo, porém é retornado uma mensagem comum, só que falha, do tipo:<br>
_"Guardando R$ -1,00 por semana, você atinge a meta "X" em -10 semanas"_

**Resultado obtido**<br>
<img width="1305" height="588" alt="image" src="https://github.com/user-attachments/assets/fc4511cf-ebc2-4609-87ee-200ef41db4a5" />


### Gravidade
Baixa

### Navegador utilizado
Mozilla Firefox 161.0
<hr>

### Sistema não lida com formatação de valores monetários("centavos")
### Passos para reproduzir
Abra o navegador de preferência e siga os seguintes passos:

- Preencha os campos com qualquer dado que preferir
- No campo "Quanto você guarda por semana (R)"e/ou"Valordameta(R)", coloque valores decimais de mais de duas casas decimais
- Clique no botão "calcular"

### Resultado Esperado/Obtido
Espera-se que durante o próprio _input_ o sistema limite à duas casas decimais o valor de meta e de poupança, porém é possível colocar quantas casas decimais o usuário desejar, o que torna o sistema falho por não seguir a formatação do sistema monetário convencional.

**Resultado obtido**<br>
<img width="1299" height="588" alt="image" src="https://github.com/user-attachments/assets/76b74947-c7d5-4ca0-b17c-c5ac6bad2c13" />

### Gravidade
Média

### Navegador utilizado
Mozilla Firefox 161.0
<hr>

### Cálculo da poupança errado
### Passos para reproduzir
Abra o navegador de preferência e siga os seguintes passos:

- Preencha os campos com qualquer dado que preferir
- No campo "Quanto você guarda por semana (R$)" insira um valor arbitrário, _n_
- No campo "Valor da meta (R$)" insira o valor _n + 0.01_
- Clique no botão "calcular"

### Resultado Esperado/Obtido
Espera-se que a quantidade de semanas seja duas, dado que apenas uma semana não é o suficiente para acumular o valor _n + 0.01_, porém, o valor retornado é de uma semana, sendo, esta, uma falha gravíssima na calculadora.

**Resultado obtido**<br>
<img width="1305" height="588" alt="image" src="https://github.com/user-attachments/assets/1de73d90-f270-40c1-a50b-5f7fdbecb5c6" />

### Gravidade
Alta

### Navegador utilizado
Mozilla Firefox 161.0
<hr>

# Parte 3
## Declaração de uso de IA 
Usei IA neste desafio? (X) Sim ( ) Não
| Parte do desafio | Ferramenta de IA (nome e versão) | Para que usei | O que mudei ou conferi depois |
|---|---|---|---|
| Outra | Google Gemini 4 Hydrogen | Geração de um arquivo _Dockerfile_ compatível com o serviço baseado em nuvem _render_ afim de realizar o _deploy_ da aplicação | Conferi o resultado da build da nova imagem do projeto e verifiquei se o _deploy_ ocorreu de forma correta |  
| Outra | Google Gemini 4 Hydrogen | Aprendizado geral dos frameworks usados(express, express-session, path). | Conferi a resposta com documentos oficiais ou respostas semelhantes no stackoverflow. |
| Estrutura da tela, estilo e responsividade | Claude Sonnet 5.5 | Aplicação do estilo e requisitos de interface proposto pelo desafio técnico através dos arquivos index.html e index.css. | Conferi o resultado visual. |
| Quiz | Claude Sonnet 5.5 | Revisão da lógica desenvolvida e, em casos como do banco de dados, melhorias de otimização do código. | Conferi se o código permanecia comportando-se da mesma forma que antes de ser modificado pelo Claude. |
| Acessibilidade | Claude Sonnet 5.5 | Aplicação das melhorias de acessibilidade presentes no README do projeto, tal como a navegação por teclado(usando apenas tabs, espaço e enter) e a não dependência de cores. | Conferi se as melhorias de acessibilidade estavam funcionando seguindo os passos dado pelo Claude |
| README | Claude Sonnet 5.5 | Criação da subseção "Máquina local" da parte "Parte 1 A)Instruções para a execução | Revisei o texto gerado pelo Claude, retirei alguns trecho considerados, por mim, desnecessários |

Prompts principais (opcional):
- Good night Claude.
I'm making a typescript project and I need that you implement style to it. Basically I'm using express, express-session and typeorm on project. I'm sending images of how the style must be: It must works well into computers and mobiles clients, and the .zip of project. If you want use css boostrap framework or any other else that doesn't need be installed, it's okay. For now, just change the css and html part
- Do you apply good accessibility practices? And can you analyze for possible errors into the main code(possible logic erros and so)? In the main code, you don't need remake the code, just change some files to avoid the project fall in some moment
- Can you make a short guide to how to initialize this application, showing the dependencies for run on Linux, Window and MacOS?
- How can I use express-session on a typecript nodeJS project(Google Gemini)
