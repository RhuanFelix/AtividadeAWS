# API Spring Boot com AWS S3 e Permissões Dinâmicas via IAM STS

Este projeto é uma API Spring Boot hospedada na AWS (EC2) que permite o gerenciamento de arquivos no Amazon S3. O grande diferencial da arquitetura é o uso do **AWS Security Token Service (STS)** para garantir permissões dinâmicas: usuários `ADMIN` recebem credenciais temporárias para leitura/escrita, enquanto usuários `USER` recebem credenciais apenas para leitura, tudo isso sem expor chaves de acesso fixas (Access Keys) no servidor.

## Funcionalidades

- O usuário pode criar uma conta e fazer login.
- Se o usuário for administrador, consegue fazer escrita e leitura no S3, se for usuário padrão, só consegue apenas leitura.
- Cada upload registra no PostgreSQL os metadados do arquivo e o usuário que o enviou.
- Usuários autenticados podem consultar os metadados paginados de todos os arquivos; a resposta inclui um link pré-assinado com validade de 10 minutos.

## Tecnologias utilizadas

- Java 21
- PostgreSQL
- Docker
- AWS
- Maven
- Spring Boot

---

## Arquitetura da Solução

1. **Spring Security:** Autentica o usuário via JWT e verifica a role (`ADMIN` ou `USER`).
2. **AWS STS:** A aplicação (rodando na EC2) solicita credenciais temporárias para a role correspondente à permissão do usuário.
3. **AWS IAM:** A role da EC2 tem permissão *apenas* para assumir outras roles (`sts:AssumeRole`). Ela não tem acesso direto ao S3.
4. **Amazon S3:** Recebe a requisição usando as credenciais temporárias geradas pelo STS.

## Endpoints de arquivos

- `POST /api/files/upload`: envia o arquivo no campo multipart `file`. A API gera uma chave única no S3 e persiste os metadados no banco.
- `GET /api/files?page=0&size=20`: lista os metadados, ordenados do envio mais recente para o mais antigo. O tamanho máximo da página é 100. Cada item inclui uma URL pré-assinada que expira em 10 minutos.
- `GET /api/files/download/{chave}`: gera uma URL pré-assinada para a chave S3 informada.

O bucket continua privado. O banco armazena o bucket e a chave do objeto; a URL temporária é gerada pela API quando solicitada e não é persistida.

---

## Parte 1: Configuração da Infraestrutura na AWS

### 1.1. Criar o Bucket no S3
1. Acesse o console do **S3** e crie um bucket (ex: `meu-bucket-atividade`).
2. Mantenha o bloqueio de acesso público ativado.

### 1.2. Criar as Políticas de Permissão do IAM (Policies)
Vá ao **IAM > Políticas > Criar política**. Crie as duas políticas abaixo (substitua `SEU-BUCKET` pelo nome real):

**Política de Administrador (`S3AdminPolicy`):** Permite listar, baixar e enviar.
```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": ["s3:ListBucket"],
            "Resource": "arn:aws:s3:::SEU-BUCKET"
        },
        {
            "Effect": "Allow",
            "Action": ["s3:GetObject", "s3:PutObject"],
            "Resource": "arn:aws:s3:::SEU-BUCKET/*"
        }
    ]
}
```

**Política de Leitura (`S3ReadOnlyPolicy`):** Permite listar e baixar.
```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": ["s3:ListBucket"],
            "Resource": "arn:aws:s3:::SEU-BUCKET"
        },
        {
            "Effect": "Allow",
            "Action": ["s3:GetObject"],
            "Resource": "arn:aws:s3:::SEU-BUCKET/*"
        }
    ]
}
```

### 1.3. Criar as Funções (Roles) do STS
Ainda no **IAM > Funções**, crie as duas roles que a aplicação vai usar.

**Role `S3-Admin-Role`:**
1. Selecione **"Política de confiança personalizada"** e cole (substitua pelo ARN da sua futura role da EC2, ex: `EC2-S3-Base-Role`):
```json
{
    "Version": "2012-10-17",
    "Statement": [{
        "Effect": "Allow",
        "Principal": { "AWS": "arn:aws:iam::SUA-CONTA:role/EC2-S3-Base-Role" },
        "Action": "sts:AssumeRole"
    }]
}
```
2. Anexe a política `S3AdminPolicy`. Nomeie a role como `S3-Admin-Role`.

**Role `S3-ReadOnly-Role`:**
1. Use a mesma **Política de confiança personalizada** da role acima.
2. Anexe a política `S3ReadOnlyPolicy`. Nomeie a role como `S3-ReadOnly-Role`.

### 1.4. Criar e Configurar a Role da EC2
1. Crie uma nova role para a EC2 chamada **`EC2-S3-Base-Role`** (Tipo: EC2).
2. **Não** anexe nenhuma política do S3 a ela.
3. Crie uma **Política Inline** chamada `PermitirAssumirRoles` com o seguinte JSON (substitua `SUA-CONTA`):
```json
{
    "Version": "2012-10-17",
    "Statement": [{
        "Effect": "Allow",
        "Action": "sts:AssumeRole",
        "Resource": [
            "arn:aws:iam::SUA-CONTA:role/S3-Admin-Role",
            "arn:aws:iam::SUA-CONTA:role/S3-ReadOnly-Role"
        ]
    }]
}
```

### 1.5. Criar a Instância EC2
1. Crie uma instância **Ubuntu**.
2. No passo 3 (Configurar instância), em "Detalhes avançados" ou "Perfil da instância", **anexe a role `EC2-S3-Base-Role`**.
3. No Security Group, libere as portas **22 (SSH)** e **8080 (TCP Personalizado)**.

---

## Parte 2: Preparação, Deploy e Acesso à EC2

Nesta etapa, você vai gerar o arquivo executável da sua API, conectar-se ao servidor da AWS e prepará-lo para receber a aplicação.

> **Nota sobre o Git:** O arquivo `application.yaml` real (com as credenciais e variáveis de ambiente) **não deve ser comitado** no GitHub. O repositório deve conter apenas um `application-example.yaml` para fins de documentação. No entanto, durante o deploy, o seu `application.yaml` local será enviado diretamente para a EC2.

### 2.1. Gerar o arquivo `.jar`
No seu ambiente de desenvolvimento local, na raiz do projeto, abra o terminal e execute o comando do Maven para empacotar a aplicação:

```bash
./mvnw clean package -DskipTests
```
*(Ou `mvn clean package -DskipTests` se não estiver usando o wrapper).*

Isso criará o arquivo executável dentro da pasta `target/` (ex: `target/back-end-0.0.1-SNAPSHOT.jar`).

### 2.2. Entendendo o arquivo `.pem` e Acessando a EC2 via SSH
Ao criar a instância EC2, você foi obrigado a baixar um **par de chaves (`.pem`)**.
*   **O que é?** É a sua chave privada de segurança. A AWS guarda a chave pública no servidor, e você usa a chave privada (`.pem`) para provar que é você quem está tentando acessar a máquina.
*   **Atenção:** Nunca compartilhe esse arquivo. Se perdê-lo, perderá o acesso à instância.

**Passo a passo para conectar (Ubuntu):**

1. Abra o terminal no seu computador local (onde o arquivo `.pem` foi salvo).
2. Ajuste as permissões do arquivo para que apenas o seu usuário possa lê-lo (isso é obrigatório pelo SSH):
   ```bash
   chmod 400 caminho/para/sua-chave.pem
   ```
3. Conecte-se via SSH. Como a sua instância é **Ubuntu**, o usuário padrão é `ubuntu`. Substitua pelo IP público da sua instância:
   ```bash
   ssh -i caminho/para/sua-chave.pem ubuntu@SEU_IP_PUBLICO
   ```
4. Na primeira conexão, digite `yes` para confirmar a autenticidade do servidor.

### 2.3. Preparar o Ambiente na EC2 (Java 21)
Já conectado à instância via SSH, atualize o sistema e instale o **Java 21** (versão utilizada pela aplicação):

```bash
# Atualizar o sistema
sudo apt update && sudo apt upgrade -y

# Instalar o Java 21
sudo apt install openjdk-21-jdk -y

# Verificar se instalou corretamente
java -version
```

*(Se a sua aplicação usar um banco de dados PostgreSQL, instale-o também: `sudo apt install postgresql postgresql-contrib -y`).*

### 2.4. Enviar os arquivos para a EC2
Ainda no terminal do seu computador local (abra uma nova aba ou janela, não feche a sessão SSH), envie o `.jar` e o `application.yaml` para o servidor usando o comando `scp`:

```bash
# Enviar o arquivo JAR
scp -i caminho/para/sua-chave.pem target/seu-projeto.jar ubuntu@SEU_IP_PUBLICO:/home/ubuntu/

# Enviar o application.yaml real (com as variáveis preenchidas)
scp -i caminho/para/sua-chave.pem src/main/resources/application.yaml ubuntu@SEU_IP_PUBLICO:/home/ubuntu/
```

### 2.5. Executar a Aplicação
Volte para o terminal onde você está conectado à instância EC2 (via SSH). Você verá os arquivos que acabou de enviar. Para rodar a API:

```bash
java -jar seu-projeto.jar
```

A aplicação vai iniciar, ler o `application.yaml` local (que contém os ARNs do STS, nome do bucket, senhas do banco, etc.) e estará pronta para receber requisições na porta 8080. *(Para deixar rodando em segundo plano após fechar o terminal, você pode usar ferramentas como `nohup` ou configurar um serviço no `systemd`)*.
