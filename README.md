# IAGRO Frontend

Este repositório contém o frontend do IAGRO, um assistente virtual para o agronegócio com interface de chat leve e responsiva.

## 🔎 Visão geral

- Interface de chat web em HTML, CSS e JavaScript puro
- Conexão via Socket.IO com backend em `http://localhost:5000`
- Suporta envio de mensagens, indicadores de digitação e botões de controle
- Inclui sugestões de perguntas frequentes para iniciar conversas

## 🧱 Estrutura do projeto

- `index.html` — marcação da interface do chat
- `style.css` — estilos e layout responsivo
- `script.js` — lógica de conexão Socket.IO, envio de mensagens e controle da interface
- `img/` — imagens usadas na interface

## 🚀 Como executar

### 1. Inicie o backend

Este frontend espera que o backend esteja disponível em `http://localhost:5000`.

> Certifique-se de executar o servidor backend antes de iniciar o frontend.

### 2. Sirva o frontend localmente

Você pode abrir `index.html` diretamente no navegador, mas é recomendado usar um servidor local para evitar problemas com requisições e módulos externos.

Exemplo usando Python:

```bash
python -m http.server 8000
```

Depois, acesse:

```text
http://localhost:8000
```

### 3. Use a interface

- Clique em `Iniciar conversa` para conectar ao servidor Socket.IO
- Digite sua pergunta no campo de mensagem
- Clique em `Enviar` ou pressione `Enter`
- Use `Limpar tela` para apagar o histórico
- Use `Encerrar conversa` para desconectar

## ⚙️ Dependências externas

Este frontend usa bibliotecas CDN para:

- `Socket.IO` — comunicação em tempo real
- `marked` — renderização de Markdown nas mensagens do bot

As dependências são carregadas diretamente em `index.html`:

```html
<script src="https://cdn.socket.io/4.7.5/socket.io.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
```

## ✅ Funcionalidades

- Chat com mensagens de usuário e bot
- Indicador de digitação do bot
- Mensagens de status e de erro
- Painel lateral com controles de conexão
- Layout responsivo com sidebar móvel
- Sugestões rápidas de perguntas frequentes

## 💡 Personalização

- Atualize `URL_BACKEND` em `script.js` se o servidor backend usar outra URL
- Ajuste cores, tipografia e espaçamento em `style.css`
- Edite sugestões de prompt em `index.html` para personalizar mensagens iniciais

## 📌 Observações

- O chat depende de um servidor Socket.IO no backend
- Se não houver conexão, as mensagens não serão enviadas corretamente
- Use um ambiente local ou servidor estático para melhor compatibilidade
