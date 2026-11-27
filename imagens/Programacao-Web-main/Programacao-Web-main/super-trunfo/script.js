
let cartas = [];
let cartaJogador;
let cartaBot;

let pontosJogador = 0;
let pontosBot = 0;

let vez = "jogador";
let partidaIniciada = false;
let aguardando = false;

const PONTOS_PARA_VENCER = 10;

const atributos = ["forca", "velocidade", "inteligencia"];

const nomesAtributos = {
    forca: "Força",
    velocidade: "Velocidade",
    inteligencia: "Inteligência"
};

const btnJogar = document.getElementById("btn-jogar");
const placar = document.getElementById("placar");
const resultado = document.getElementById("resultado");

const dadosJogador = document.getElementById("dados-jogador");
const dadosBot = document.getElementById("dados-bot");

const botoesAtributos = document.getElementById("botoes-atributos");

// Carregar cartas
async function carregarCartas() {
    try {
        const resposta = await fetch("cartas.json");

        if (!resposta.ok) {
            throw new Error("Erro ao carregar cartas.json");
        }

        cartas = await resposta.json();

        if (!Array.isArray(cartas) || cartas.length < 2) {
            throw new Error("São necessárias pelo menos duas cartas.");
        }

        resultado.textContent = "Cartas carregadas! Clique em Jogar.";

    } catch (erro) {
        console.error(erro);
        resultado.textContent = "Erro ao carregar as cartas.";
    }
}

// Iniciar jogo
function iniciarJogo() {
    if (cartas.length < 2) {
        resultado.textContent = "Aguarde as cartas carregarem.";
        return;
    }

    pontosJogador = 0;
    pontosBot = 0;

    vez = "jogador";
    partidaIniciada = true;
    aguardando = false;

    btnJogar.style.display = "none";
    btnJogar.textContent = "Jogar";

    atualizarPlacar();
    sortearCartas();
    mostrarVez();
}

// Sortear cartas
function sortearCartas() {
    const embaralhadas = [...cartas].sort(() => Math.random() - 0.5);

    cartaJogador = embaralhadas[0];
    cartaBot = embaralhadas[1];

    criarCarta(cartaJogador, dadosJogador);
    criarCarta(cartaBot, dadosBot);
}

// Mostrar cartas
function criarCarta(carta, elemento) {
    let html = `
        <h3>${carta.nome}</h3>
        <img src="${carta.imagem}" alt="${carta.nome}">
        <div class="atributos">
    `;

    atributos.forEach(atributo => {
        html += `
            <p>
                ${nomesAtributos[atributo]}:
                ${carta[atributo]}
            </p>
        `;
    });

    html += "</div>";

    elemento.innerHTML = html;
}

// Mostrar de quem é a vez
function mostrarVez() {
    if (!partidaIniciada) return;

    botoesAtributos.innerHTML = "";

    if (vez === "jogador") {
        resultado.textContent = "Sua vez! Escolha um atributo.";

        atributos.forEach(atributo => {
            const botao = document.createElement("button");

            botao.textContent = nomesAtributos[atributo];
            botao.onclick = () => jogar(atributo);

            botoesAtributos.appendChild(botao);
        });

    } else if (vez === "bot") {
        resultado.textContent = "Vez do computador...";

        setTimeout(jogadaBot, 1500);
    }
}

// Comparar atributos
function comparar(atributo) {
    const valorJogador = Number(cartaJogador[atributo]);
    const valorBot = Number(cartaBot[atributo]);

    if (valorJogador > valorBot) {
        pontosJogador++;

        resultado.textContent =
            `Você venceu! ${nomesAtributos[atributo]}: ${valorJogador} contra ${valorBot}.`;

    } else if (valorBot > valorJogador) {
        pontosBot++;

        resultado.textContent =
            `Computador venceu! ${nomesAtributos[atributo]}: ${valorBot} contra ${valorJogador}.`;

    } else {
        resultado.textContent =
            `Empate! ${nomesAtributos[atributo]}: ${valorJogador} a ${valorBot}.`;
    }

    atualizarPlacar();

    if (pontosJogador >= PONTOS_PARA_VENCER) {
        finalizarJogo("Você venceu a partida! Parabéns!");
        return true;

    } else if (pontosBot >= PONTOS_PARA_VENCER) {
        finalizarJogo("O computador venceu a partida!");
        return true;
    }

    return false;
}

// Jogada do jogador
function jogar(atributo) {
    if (!partidaIniciada || vez !== "jogador" || aguardando) return;

    aguardando = true;

    const terminou = comparar(atributo);

    botoesAtributos.innerHTML = "";

    if (terminou) return;

    setTimeout(() => {
        iniciarProximaRodada("bot");
    }, 3000);
}

// Jogada do computador
function jogadaBot() {
    if (!partidaIniciada || vez !== "bot" || aguardando) return;

    aguardando = true;

    const atributo = atributos[
        Math.floor(Math.random() * atributos.length)
    ];

    const terminou = comparar(atributo);

    resultado.textContent +=
        ` O computador escolheu ${nomesAtributos[atributo]}.`;

    if (terminou) return;

    setTimeout(() => {
        iniciarProximaRodada("jogador");
    }, 3000);
}

// Próxima rodada
function iniciarProximaRodada(proximaVez) {
    if (!partidaIniciada) return;

    sortearCartas();

    aguardando = false;
    vez = proximaVez;

    mostrarVez();
}

// Finalizar jogo
function finalizarJogo(mensagem) {
    partidaIniciada = false;
    aguardando = false;
    vez = "fim";

    botoesAtributos.innerHTML = "";

    resultado.textContent = mensagem;

    btnJogar.textContent = "Jogar novamente";
    btnJogar.style.display = "inline-block";
}

// Atualizar placar
function atualizarPlacar() {
    placar.textContent =
        `Você: ${pontosJogador} | Computador: ${pontosBot}`;
}

// Botão iniciar/reiniciar
btnJogar.addEventListener("click", iniciarJogo);

// Carregar cartas ao abrir
carregarCartas();
