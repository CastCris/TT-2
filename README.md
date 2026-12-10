# Desafio técnico TT-2

# Parte 1
## A) Instruções para a execução
## B) Decisões tomadas ao longo do desenvolvimento
A primeira decisão tomada para o projeto foi a escolha do _nodeJS_ como principal ferramenta de desenvolvido, servindo como servidor base para a aplicação, e que cada questão do quiz e o próprio quiz deveriam ser tabelas em um banco de dados, afim de tornar o site o mais escalável possível desde o começo.

Após isso, foi feita a escolha dos frameworks para o serviço poder lidar com os protocolos http(_express_) e mapeamento objeto-relacional(typeorm).

A escolha do _express_ foi feita por esse framework possuir uma vasta gama de materiais de apoio e documentos para o desenvolvimento e suporte da comunidade _dev_.

Já a escolha do _typeorm_ foi feita para tornar mais prático a manipulação de linhas do banco de dados, uma vez que cada linha torna-se uma instância de uma classe. O banco de dados utilizado foi o _sqlite3_ por ser de fácil configuração. Por conta do uso do _typeorm_, a linguagem _TyepScript_ passou a ser utilizada.


## C) Melhorias de acessibilidade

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
- No campo "Quanto você guarda por semana (R$)" e/ou "Valor da meta (R$)", coloque valores decimais de mais de duas casas decimais
- Clique no botão "calcular"

### Resultado Esperado/Obtido
Espera-se que durante o próprio _input_ o sitema limite à duas casas decimais o valor de meta e de poupança, porém é possível colocar quantas casas decimais o usuário desejar, o que torna o sistema falho por não seguir a formatação do sistema monetário convencional.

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
