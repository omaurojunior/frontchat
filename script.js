const URL_BACKEND = 'https://backchatiagro.onrender.com/' 

document.addEventListener('DOMContentLoaded', () => {
    let socket = null;
    let typingBubble = null;
    let userSessionId = null;

    // Elementos DOM
    const chatBox = document.getElementById('chat-box');
    const messageInput = document.getElementById('message-input');
    const sendButton = document.getElementById('send-button');
    const connectionStatus = document.getElementById('connection-status');
    
    // Controles e Sidebar
    const iniciarBtn = document.getElementById('iniciarBtn');
    const encerrarBtn = document.getElementById('encerrarBtn');
    const limparBtn = document.getElementById('limparBtn');
    const menuToggle = document.getElementById('menu-toggle');
    const closeSidebar = document.getElementById('close-sidebar');
    const sidebarOverlay = document.getElementById('sidebar-overlay');
    const controlsPanel = document.getElementById('controls-panel');
    const welcomeDashboard = document.getElementById('welcome-dashboard');
    const promptChips = document.querySelectorAll('.prompt-chip');

    // Função para rolar o chat para o final de forma suave
    function scrollToBottom() {
        chatBox.scrollTo({
            top: chatBox.scrollHeight,
            behavior: 'smooth'
        });
    }

    // Gerencia a exibição do painel de boas-vindas
    function toggleWelcomeDashboard() {
        if (!welcomeDashboard) return;
        
        // Verifica se existem mensagens de usuário ou do bot
        const messages = chatBox.querySelectorAll('.user-message, .bot-message');
        if (messages.length > 0) {
            welcomeDashboard.style.display = 'none';
        } else {
            welcomeDashboard.style.display = 'flex';
        }
    }

    // Exibe a bolha de digitação ("Bot está digitando...")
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
        // Se a mensagem for normal (bot/usuário), remove o indicador de digitação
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

        // Cabeçalho do remetente nos balões de chat normais
        if (type !== 'status' && type !== 'error') {
            const senderDiv = document.createElement('div');
            senderDiv.classList.add('message-sender');
            senderDiv.textContent = displaySender;
            messageElement.appendChild(senderDiv);
        }

        // Conteúdo da mensagem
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
        messageInput.disabled = !enabled;
        sendButton.disabled = !enabled;
    }

    // Lógica da Sidebar no Mobile
    function openSidebar() {
        if (controlsPanel && sidebarOverlay) {
            controlsPanel.classList.add('active');
            sidebarOverlay.classList.add('active');
        }
    }

    function closeSidebarMenu() {
        if (controlsPanel && sidebarOverlay) {
            controlsPanel.classList.remove('active');
            sidebarOverlay.classList.remove('active');
        }
    }

    // Inicialização da interface
    setChatEnabled(false);
    connectionStatus.textContent = 'Desconectado';
    connectionStatus.className = 'status-offline';
    addMessageToChat('Status', 'Clique em "Iniciar conversa" para começar.', 'status');

    // Função para conectar ao servidor
    function iniciarConversa() {
        if (socket && socket.connected) return;

        socket = io(URL_BACKEND);

        socket.on('connect', () => {
            console.log('Conectado ao servidor Socket.IO! SID:', socket.id);
            connectionStatus.textContent = 'Conectado';
            connectionStatus.className = 'status-online';
            addMessageToChat('Status', 'Conectado ao servidor de chat.', 'status');
            setChatEnabled(true);
        });

        socket.on('disconnect', () => {
            console.log('Desconectado do servidor Socket.IO.');
            connectionStatus.textContent = 'Desconectado';
            connectionStatus.className = 'status-offline';
            addMessageToChat('Status', 'Você foi desconectado.', 'status');
            setChatEnabled(false);
            hideTypingIndicator();
        });

        socket.on('status_conexao', (data) => {
            if (data.session_id) {
                userSessionId = data.session_id;
            }
        });

        socket.on('nova_mensagem', (data) => {
            addMessageToChat(data.remetente, data.texto);
        });

        socket.on('erro', (data) => {
            hideTypingIndicator();
            addMessageToChat('Erro', data.erro, 'error');
        });
    }

    // Função para encerrar a conversa
    function encerrarConversa() {
        if (socket && socket.connected) {
            socket.disconnect();
            setChatEnabled(false);
            addMessageToChat('Status', 'Conversa encerrada pelo usuário.', 'status');
        }
    }

    // Função para limpar as mensagens da tela
    function limparTela() {
        // Mantém apenas o welcome dashboard se ele existir, senão limpa tudo
        const welcomeHtml = welcomeDashboard ? welcomeDashboard.outerHTML : '';
        chatBox.innerHTML = welcomeHtml;
        
        // Se limpou e o dashboard existia, precisamos re-vincular os eventos dos chips
        if (welcomeDashboard) {
            // Re-busca o elemento no DOM
            const newWelcome = document.getElementById('welcome-dashboard');
            newWelcome.style.display = 'flex';
            
            // Re-vincula os eventos dos novos chips criados via innerHTML
            const newChips = newWelcome.querySelectorAll('.prompt-chip');
            newChips.forEach(chip => {
                chip.addEventListener('click', () => handleChipClick(chip));
            });
        }
        
        addMessageToChat('Status', 'Tela limpa.', 'status');
    }

    // Enviar mensagem para o servidor
    function sendMessageToServer() {
        const messageText = messageInput.value.trim();
        if (messageText === '') return;

        if (socket && socket.connected) {
            addMessageToChat('user', messageText);
            socket.emit('enviar_mensagem', { mensagem: messageText });
            messageInput.value = '';
            showTypingIndicator();
            messageInput.focus();
        } else {
            addMessageToChat('Erro', 'Não conectado ao servidor.', 'error');
        }
    }

    // Trata clique nos chips de perguntas frequentes
    function handleChipClick(chip) {
        const promptText = chip.getAttribute('data-prompt');
        if (!promptText) return;

        if (socket && socket.connected) {
            messageInput.value = promptText;
            sendMessageToServer();
        } else {
            // Inicia a conversa automaticamente e preenche o input para o usuário enviar
            iniciarConversa();
            messageInput.value = promptText;
            messageInput.focus();
        }
    }

    // Eventos dos botões de controle
    iniciarBtn.addEventListener('click', () => {
        iniciarConversa();
        closeSidebarMenu();
    });
    
    encerrarBtn.addEventListener('click', () => {
        encerrarConversa();
        closeSidebarMenu();
    });
    
    limparBtn.addEventListener('click', () => {
        limparTela();
        closeSidebarMenu();
    });
    
    sendButton.addEventListener('click', sendMessageToServer);

    // Eventos de teclado
    messageInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            sendMessageToServer();
        }
    });

    // Eventos dos chips sugeridos
    promptChips.forEach(chip => {
        chip.addEventListener('click', () => handleChipClick(chip));
    });

    // Eventos da Sidebar Mobile
    if (menuToggle) menuToggle.addEventListener('click', openSidebar);
    if (closeSidebar) closeSidebar.addEventListener('click', closeSidebarMenu);
    if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebarMenu);
});
