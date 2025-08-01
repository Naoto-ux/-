const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let playerHP = 50;
let monsterHP = 50;
let maxHP = 50;
let monsterDefeated = 0;
let currentAnswer = null;
let isAnimating = false;

const playerImages = [
    "images/player1.png",
    "images/player2.png",
    "images/player3.png"
];
const monsterImages = [
    "images/monster1.png",
    "images/monster2.png",
    "images/monster3.png"
];

let currentPlayerImg = new Image();
let currentMonsterImg = new Image();

function updatePlayerImage() {
    if (monsterDefeated < 5) currentPlayerImg.src = playerImages[0];
    else if (monsterDefeated < 10) currentPlayerImg.src = playerImages[1];
    else currentPlayerImg.src = playerImages[2];
}

function newMonster() {
    let imgFile = monsterImages[Math.floor(Math.random() * monsterImages.length)];
    currentMonsterImg.src = imgFile;
    monsterHP = maxHP;
    updatePlayerImage();
    updateStatus();
}

function newQuestion() {
    let num1 = Math.floor(Math.random() * 10);
    let num2 = Math.floor(Math.random() * 10);
    let text = "";
    if (monsterDefeated < 5) {
        currentAnswer = num1 + num2;
        text = `${num1} + ${num2} = ?`;
    } else if (monsterDefeated < 10) {
        let a = Math.max(num1, num2);
        let b = Math.min(num1, num2);
        currentAnswer = a - b;
        text = `${a} - ${b} = ?`;
    } else {
        if (Math.random() < 0.5) {
            currentAnswer = num1 + num2;
            text = `${num1} + ${num2} = ?`;
        } else {
            let a = Math.max(num1, num2);
            let b = Math.min(num1, num2);
            currentAnswer = a - b;
            text = `${a} - ${b} = ?`;
        }
    }
    document.getElementById("question").textContent = text;
    document.getElementById("answerInput").value = "";
}

function updateStatus() {
    document.getElementById("playerHP").textContent = `プレイヤーHP: ${Math.max(playerHP, 0)}`;
    document.getElementById("monsterHP").textContent = `モンスターHP: ${Math.max(monsterHP, 0)}`;
}

function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(currentPlayerImg, 50, 15, 150, 150);
    ctx.drawImage(currentMonsterImg, 330, 15, 150, 150);
}

function animateAttack(attacker, callback) {
    if (isAnimating) return;
    isAnimating = true;

    let steps = 5;
    let distance = 50;
    let stepCount = 0;
    let dir = attacker === "player" ? 1 : -1;

    function step() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (attacker === "player") {
            ctx.drawImage(currentPlayerImg, 50 + (stepCount <= steps ? dir * (distance / steps) * stepCount : 0), 15, 150, 150);
            ctx.drawImage(currentMonsterImg, 330, 15, 150, 150);
        } else {
            ctx.drawImage(currentPlayerImg, 50, 15, 150, 150);
            ctx.drawImage(currentMonsterImg, 330 + (stepCount <= steps ? dir * (distance / steps) * stepCount : 0), 15, 150, 150);
        }
        stepCount++;
        if (stepCount <= steps * 2) {
            requestAnimationFrame(step);
        } else {
            isAnimating = false;
            callback();
        }
    }
    step();
}

document.getElementById("attackBtn").addEventListener("click", () => {
    if (isAnimating) return;
    let inputVal = parseInt(document.getElementById("answerInput").value);
    if (isNaN(inputVal)) {
        document.getElementById("result").textContent = "数字を入力してね！";
        return;
    }
    if (inputVal === currentAnswer) {
        let damage = Math.floor(Math.random() * 10) + 1;
        monsterHP -= damage;
        document.getElementById("result").textContent = `正解！ モンスターに${damage}ダメージ！`;
        animateAttack("player", checkGameState);
    } else {
        let damage = Math.floor(Math.random() * 10) + 1;
        playerHP -= damage;
        document.getElementById("result").textContent = `間違い！ プレイヤーは${damage}ダメージを受けた！`;
        animateAttack("monster", checkGameState);
    }
    updateStatus();
});

function checkGameState() {
    if (playerHP <= 0) {
        document.getElementById("result").textContent = "プレイヤーが倒された！コンテニューしますか？";
        document.getElementById("attackBtn").disabled = true;
        document.getElementById("answerInput").disabled = true;
        document.getElementById("continueButtons").style.display = "block";
    } else if (monsterHP <= 0) {
        monsterDefeated++;
        document.getElementById("result").textContent = "モンスターを倒した！次のモンスターが現れた！";
        newMonster();
        newQuestion();
        drawGame();
    } else {
        newQuestion();
    }
}

document.getElementById("continueBtn").addEventListener("click", () => {
    playerHP = maxHP;
    document.getElementById("result").textContent = "コンテニューしました！がんばって！";
    document.getElementById("attackBtn").disabled = false;
    document.getElementById("answerInput").disabled = false;
    document.getElementById("continueButtons").style.display = "none";
    updateStatus();
    newQuestion();
});

document.getElementById("quitBtn").addEventListener("click", () => {
    window.close();
});

// 初期化
updatePlayerImage();
newMonster();
newQuestion();
currentPlayerImg.onload = drawGame;
currentMonsterImg.onload = drawGame;
