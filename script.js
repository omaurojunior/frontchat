const URL_BACKEND = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.protocol === 'file:'
    ? 'http://127.0.0.1:5000' 
    : 'https://backchatiagro.onrender.com'; 

document.addEventListener('DOMContentLoaded', () => {
    let socket = null;
    let typingBubble = null;
    let userSessionId = null;
    let isSimulationMode = false;
    let connectionTimeout = null;

    // Elementos DOM
    const chatBox = document.getElementById('chat-box');
    const messageInput = document.getElementById('message-input');
    const sendButton = document.getElementById('send-button');
    const connectionStatus = document.getElementById('connection-status');
    
    // Controles
    const iniciarBtn = document.getElementById('iniciarBtn');
    const encerrarBtn = document.getElementById('encerrarBtn');
    const limparBtn = document.getElementById('limparBtn');
    let welcomeDashboard = document.getElementById('welcome-dashboard');

    // Função para rolar o chat para o final
    function scrollToBottom() {
        if (chatBox) {
            chatBox.scrollTo({
                top: chatBox.scrollHeight,
                behavior: 'smooth'
            });
        }
    }

    // Gerencia a exibição do painel de boas-vindas
    function toggleWelcomeDashboard() {
        welcomeDashboard = document.getElementById('welcome-dashboard');
        if (!welcomeDashboard) return;
        
        const messages = chatBox.querySelectorAll('.user-message, .bot-message');
        if (messages.length > 0) {
            welcomeDashboard.style.display = 'none';
        } else {
            welcomeDashboard.style.display = 'flex';
        }
    }

    // Exibe a bolha de digitação
    function showTypingIndicator() {
        if (typingBubble) return;

        typingBubble = document.createElement('div');
        typingBubble.classList.add('typing-bubble');

        for (let i = 0; i < 3; i++) {
            const dot = document.createElement('div');
            dot.classList.add('typing-dot');
            typingBubble.appendChild(dot);
        }

        chatBox.appendChild(typingBubble);
        scrollToBottom();
    }

    // Remove a bolha de digitação
    function hideTypingIndicator() {
        if (typingBubble) {
            typingBubble.remove();
            typingBubble = null;
        }
    }

    // Função para adicionar mensagens no chat
    function addMessageToChat(sender, text, type = 'normal') {
        if (type === 'normal') {
            hideTypingIndicator();
        }

        const messageElement = document.createElement('div');
        messageElement.classList.add('message');

        let displaySender = '';
        if (sender.toLowerCase() === 'user') {
            messageElement.classList.add('user-message');
            displaySender = 'Você';
        } else if (sender.toLowerCase() === 'bot') {
            messageElement.classList.add('bot-message');
            displaySender = 'IAGRO';
        } else {
            messageElement.classList.add('status-message');
        }

        if (type === 'error') {
            messageElement.classList.add('error-text');
            displaySender = 'Erro';
        } else if (type === 'status') {
            messageElement.classList.add('status-text');
            displaySender = 'Status';
        }

        if (type !== 'status' && type !== 'error') {
            const senderDiv = document.createElement('div');
            senderDiv.classList.add('message-sender');
            senderDiv.textContent = displaySender;
            messageElement.appendChild(senderDiv);
        }

        const contentDiv = document.createElement('div');
        contentDiv.classList.add('message-content');
        
        if (type === 'normal') {
            contentDiv.innerHTML = marked.parse(text);
        } else {
            contentDiv.textContent = text;
        }
        
        messageElement.appendChild(contentDiv);
        chatBox.appendChild(messageElement);
        
        toggleWelcomeDashboard();
        scrollToBottom();
    }

    // Função para habilitar/desabilitar o chat
    function setChatEnabled(enabled) {
        if (messageInput) messageInput.disabled = !enabled;
        if (sendButton) sendButton.disabled = !enabled;
    }

    // Inicialização da interface
    setChatEnabled(false);
    if (connectionStatus) {
        connectionStatus.textContent = 'Desconectado';
        connectionStatus.className = 'status-offline';
    }
    addMessageToChat('Status', 'Clique em "Iniciar conversa" para começar.', 'status');

    // Respostas simuladas
    function obterRespostaSimulada(promptText) {
        const text = promptText.toLowerCase().trim();
        
        if (text.includes('milho') || text.includes('época') || text.includes('plantar milho')) {
            return "**Milho Safrinha:** O plantio ideal nas principais regiões ocorre entre janeiro e meados de março.\n\n**Milho Verão:** De setembro a novembro, dependendo do início do período de chuvas da sua localidade.";
        }
        if (text.includes('ferrugem') || text.includes('soja') || text.includes('asiática')) {
            return "**Ferrugem Asiática (*Phakopsora pachyrhizi*):**\n\n- **Identificação:** Pústulas marrons/esverdeadas no verso da folha (urédias).\n- **Combate:** Respeitar o vazio sanitário regional, priorizar cultivares precoces/resistentes e aplicar preventivamente fungicidas triazóis, estrobilurinas ou carboxamidas.";
        }
        if (text.includes('pastagem') || text.includes('manejo') || text.includes('piquete') || text.includes('rotacionado')) {
            return "**Pastagem Rotacionada:**\n\n1. **Divisão:** Piquetes dimensionados conforme o tamanho do lote.\n2. **Descanso:** De 28 a 35 dias para capins de médio porte (ex: Braquiária).\n3. **Manejo:** Altura de entrada de 30 cm e resíduo/saída de 15 cm.\n4. **Carga:** Ajustar a lotação animal conforme a capacidade de produção do pasto.";
        }
        if (text.includes('solo') || text.includes('análise') || text.includes('coleta') || text.includes('amostra')) {
            return "**Análise de Solo (Passo a Passo):**\n\n1. **Áreas:** Divida a lavoura em glebas homogêneas por relevo, histórico e cor.\n2. **Profundidade:** Colete amostras nas faixas de 0-20 cm e 20-40 cm.\n3. **Zigue-Zague:** Colete cerca de 15 a 20 subamostras por gleba, misturando-as num balde limpo.\n4. **Envio:** Retire 500g dessa mistura homogênea e envie para um laboratório credenciado.";
        }
        if (text.includes('olá') || text.includes('bom dia') || text.includes('boa tarde') || text.includes('oi') || text.includes('tudo bem')) {
            return "Olá! Sou a IAGRO. Como posso auxiliar tecnicamente no manejo de sua lavoura, solo ou criação hoje?";
        }
        
        const respostasAgro = [
            "**Recomendação Técnica:** Recomendo verificar a umidade relativa do ar e a temperatura do solo antes do plantio. Qual a cultura ou cultura de cobertura que você está planejando implantar?",
            "**Manejo Integrado:** O controle de pragas deve seguir o monitoramento constante das pragas-alvo. Você já identificou qual inseto ou sintoma está ocorrendo nas folhas?",
            "**Nutrição Vegetal:** Para correção de acidez ou deficiência nutricional, sempre utilize calagem e gessagem baseadas na análise de solo. Qual foi o teor de saturação por bases (V%) indicado na sua última análise?",
            "**Gestão de Lote:** O estresse térmico animal afeta diretamente a conversão alimentar. Certifique-se de disponibilizar sombreamento natural ou artificial e água fresca e limpa à vontade."
        ];
        
        const index = Math.abs(promptText.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)) % respostasAgro.length;
        return respostasAgro[index];
    }

    // Função para conectar ao servidor
    function iniciarConversa() {
        if (socket && socket.connected) {
            addMessageToChat('Status', 'Já estamos conectados ao servidor!', 'status');
            return;
        }
        if (isSimulationMode) {
            addMessageToChat('Status', 'Modo de simulação já está ativo. Você já pode enviar mensagens!', 'status');
            return;
        }

        if (connectionStatus) {
            connectionStatus.textContent = 'Conectando...';
            connectionStatus.className = 'status-offline';
        }
        addMessageToChat('Status', 'Tentando conectar ao servidor de chat...', 'status');

        socket = io(URL_BACKEND, {
            timeout: 5000,
            reconnectionAttempts: 1
        });

        clearTimeout(connectionTimeout);
        connectionTimeout = setTimeout(() => {
            if (!socket || !socket.connected) {
                console.log('Tempo limite de conexão esgotado. Ativando modo de simulação.');
                isSimulationMode = true;
                if (connectionStatus) {
                    connectionStatus.textContent = 'Simulando';
                    connectionStatus.className = 'status-simulating';
                }
                setChatEnabled(true);
                addMessageToChat('Status', 'Servidor offline. IAGRO iniciada no Modo de Simulação Local. Você já pode enviar mensagens!', 'status');
            }
        }, 3500);

        socket.on('connect', () => {
            clearTimeout(connectionTimeout);
            isSimulationMode = false;
            console.log('Conectado ao servidor Socket.IO!');
            if (connectionStatus) {
                connectionStatus.textContent = 'Conectado';
                connectionStatus.className = 'status-online';
            }
            addMessageToChat('Status', 'Conectado ao servidor de chat (IA Online).', 'status');
            setChatEnabled(true);
        });

        socket.on('disconnect', () => {
            clearTimeout(connectionTimeout);
            if (!isSimulationMode) {
                console.log('Desconectado do servidor Socket.IO.');
                if (connectionStatus) {
                    connectionStatus.textContent = 'Desconectado';
                    connectionStatus.className = 'status-offline';
                }
                addMessageToChat('Status', 'Você foi desconectado do servidor.', 'status');
                setChatEnabled(false);
                hideTypingIndicator();
            }
        });

        socket.on('status_conexao', (data) => {
            if (data.session_id) {
                userSessionId = data.session_id;
            }
        });

        socket.on('nova_mensagem', (data) => {
            if (!isSimulationMode) {
                addMessageToChat(data.remetente, data.texto);
            }
        });

        socket.on('erro', (data) => {
            hideTypingIndicator();
            if (!isSimulationMode) {
                addMessageToChat('Erro', data.erro, 'error');
            }
        });
    }

    // Função para encerrar a conversa
    function encerrarConversa() {
        clearTimeout(connectionTimeout);
        if (socket && socket.connected) {
            socket.disconnect();
            socket = null;
        }
        isSimulationMode = false;
        setChatEnabled(false);
        if (connectionStatus) {
            connectionStatus.textContent = 'Desconectado';
            connectionStatus.className = 'status-offline';
        }
        addMessageToChat('Status', 'Conversa encerrada pelo usuário.', 'status');
    }

    // Função para limpar as mensagens da tela
    function limparTela() {
        const messages = chatBox.querySelectorAll('.message, .typing-bubble');
        messages.forEach(msg => msg.remove());
        
        if (welcomeDashboard) {
            welcomeDashboard.style.display = 'flex';
        }
        
        addMessageToChat('Status', 'Tela limpa.', 'status');
        toggleWelcomeDashboard();
    }

    // Enviar mensagem
    function sendMessageToServer() {
        const messageText = messageInput.value.trim();
        if (messageText === '') return;

        addMessageToChat('user', messageText);
        messageInput.value = '';
        messageInput.focus();

        if (socket && socket.connected && !isSimulationMode) {
            socket.emit('enviar_mensagem', { mensagem: messageText });
            showTypingIndicator();
        } else if (isSimulationMode) {
            showTypingIndicator();
            setTimeout(() => {
                const respostaSimulada = obterRespostaSimulada(messageText);
                hideTypingIndicator();
                addMessageToChat('bot', respostaSimulada);
            }, 800 + Math.random() * 800);
        } else {
            addMessageToChat('Status', 'Você não está conectado. Clique em "Iniciar conversa" para começar.', 'status');
        }
    }

    // Trata clique nos chips
    function handleChipClick(chip) {
        const promptText = chip.getAttribute('data-prompt');
        if (!promptText) return;

        if ((socket && socket.connected) || isSimulationMode) {
            messageInput.value = promptText;
            sendMessageToServer();
        } else {
            iniciarConversa();
            setTimeout(() => {
                if ((socket && socket.connected) || isSimulationMode) {
                    messageInput.value = promptText;
                    sendMessageToServer();
                } else {
                    messageInput.value = promptText;
                    messageInput.focus();
                    addMessageToChat('Status', 'Aguardando conexão... Clique em "Iniciar conversa" se não conectar automaticamente.', 'status');
                }
            }, 1000);
        }
    }

    // Eventos dos botões
    if (iniciarBtn) {
        iniciarBtn.addEventListener('click', (e) => {
            e.preventDefault();
            iniciarConversa();
        });
    }
    
    if (encerrarBtn) {
        encerrarBtn.addEventListener('click', (e) => {
            e.preventDefault();
            encerrarConversa();
        });
    }
    
    if (limparBtn) {
        limparBtn.addEventListener('click', (e) => {
            e.preventDefault();
            limparTela();
        });
    }
    
    if (sendButton) {
        sendButton.addEventListener('click', (e) => {
            e.preventDefault();
            sendMessageToServer();
        });
    }

    // Eventos de teclado
    if (messageInput) {
        messageInput.addEventListener('keypress', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                sendMessageToServer();
            }
        });

        messageInput.addEventListener('focus', () => {
            if (window.innerWidth <= 768) {
                setTimeout(scrollToBottom, 300);
            }
        });
    }

    // Eventos dos chips
    const promptChips = document.querySelectorAll('.prompt-chip');
    promptChips.forEach(chip => {
        chip.addEventListener('click', () => handleChipClick(chip));
    });

    // Observer para novos chips
    const observer = new MutationObserver(() => {
        const newChips = document.querySelectorAll('.prompt-chip');
        newChips.forEach(chip => {
            if (!chip.hasAttribute('data-listener')) {
                chip.setAttribute('data-listener', 'true');
                chip.addEventListener('click', () => handleChipClick(chip));
            }
        });
    });
    
    observer.observe(document.body, { childList: true, subtree: true });
    
    console.log('IAGRO inicializado com sucesso!');
});