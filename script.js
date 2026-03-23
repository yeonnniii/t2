const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const resultScreen = document.getElementById('result-screen');

const startBtn = document.getElementById('start-btn');
const submitBtn = document.getElementById('submit-btn');
const restartBtn = document.getElementById('restart-btn');

const scoreEl = document.getElementById('score');
const currentQuestionEl = document.getElementById('current-question');
const questionTextEl = document.getElementById('question');
const answerInput = document.getElementById('answer-input');
const feedbackEl = document.getElementById('feedback');

const finalScoreEl = document.getElementById('final-score');
const resultMessageEl = document.getElementById('result-message');
const app = document.getElementById('app');

const TOTAL_QUESTIONS = 10;
let currentQuestionIndex = 0;
let score = 0;
let currentAnswer = 0;
let consecutiveCorrect = 0;
let inputDisabled = false;

// Colors for confetti
const colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#2ed573', '#1e90ff'];

// Event Listeners
startBtn.addEventListener('click', startGame);
submitBtn.addEventListener('click', checkAnswer);
restartBtn.addEventListener('click', startGame);

answerInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        checkAnswer();
    }
});

function switchScreen(screen) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screen.classList.add('active');
}

function startGame() {
    score = 0;
    currentQuestionIndex = 0;
    consecutiveCorrect = 0;
    inputDisabled = false;
    updateScore();
    answerInput.value = '';
    feedbackEl.textContent = '';
    feedbackEl.className = 'feedback-text';
    
    switchScreen(gameScreen);
    nextQuestion();
}

function nextQuestion() {
    if (currentQuestionIndex >= TOTAL_QUESTIONS) {
        endGame();
        return;
    }
    
    inputDisabled = false;
    currentQuestionIndex++;
    currentQuestionEl.textContent = currentQuestionIndex;
    
    const num1 = Math.floor(Math.random() * 8) + 2; // 2 ~ 9
    const num2 = Math.floor(Math.random() * 9) + 1; // 1 ~ 9
    currentAnswer = num1 * num2;
    
    questionTextEl.textContent = `${num1} x ${num2} = ?`;
    questionTextEl.classList.remove('incorrect-anim', 'correct-anim');
    
    // Slight pop effect on new question
    questionTextEl.style.animation = 'none';
    void questionTextEl.offsetWidth; // trigger reflow
    questionTextEl.style.animation = 'pop 0.3s ease-out';
    
    answerInput.value = '';
    answerInput.focus();
    feedbackEl.textContent = '';
}

function checkAnswer() {
    if (inputDisabled) return;
    
    const userAnswerStr = answerInput.value.trim();
    if (userAnswerStr === '') return;
    
    const userAnswer = parseInt(userAnswerStr, 10);
    if (isNaN(userAnswer)) return;
    
    inputDisabled = true;
    
    if (userAnswer === currentAnswer) {
        handleCorrect();
    } else {
        handleIncorrect();
    }
    
    // Short delay before next question
    setTimeout(nextQuestion, 1200);
}

function handleCorrect() {
    consecutiveCorrect++;
    let points = 10;
    if (consecutiveCorrect > 1) {
        points += 5; // Bonus
    }
    score += points;
    updateScore();
    
    feedbackEl.textContent = consecutiveCorrect > 1 ? `정답! ${consecutiveCorrect}연콤보! 💥` : "참 잘했어요! 🌟";
    feedbackEl.className = 'feedback-text correct-anim';
    
    questionTextEl.textContent = `${questionTextEl.textContent.split('=')[0]}= ${currentAnswer}`;
    
    createTinyConfetti();
}

function handleIncorrect() {
    consecutiveCorrect = 0;
    feedbackEl.textContent = `앗, 아쉬워! 정답은 ${currentAnswer}야 😢`;
    feedbackEl.className = 'feedback-text incorrect-anim';
    
    questionTextEl.textContent = `${questionTextEl.textContent.split('=')[0]}= ${currentAnswer}`;
    questionTextEl.style.animation = 'none';
    void questionTextEl.offsetWidth;
    questionTextEl.style.animation = 'shake 0.5s';
}

function updateScore() {
    scoreEl.textContent = score;
    scoreEl.style.animation = 'none';
    void scoreEl.offsetWidth;
    scoreEl.style.animation = 'pop 0.3s';
}

function endGame() {
    switchScreen(resultScreen);
    finalScoreEl.textContent = score;
    
    if (score === 150) { // Max possible score (10 points + 10 questions + combos)
        resultMessageEl.textContent = "완벽한 구구단 마스터! 👑";
        createConfettiFestival(80);
    } else if (score >= 100) {
        resultMessageEl.textContent = "정말 대단해요! 훌륭해요! 🌠";
        createConfettiFestival(40);
    } else if (score >= 50) {
        resultMessageEl.textContent = "멋져요! 조금만 더 연습해볼까요? 💪";
        createConfettiFestival(15);
    } else {
        resultMessageEl.textContent = "괜찮아요! 다시 한번 도전해봐요! 🎈";
    }
}

// Confetti Effects
function createConfetti(x, y) {
    const confetti = document.createElement('div');
    confetti.classList.add('confetti');
    
    confetti.style.left = x + 'px';
    confetti.style.top = y + 'px';
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    
    const tx = (Math.random() - 0.5) * 200;
    const ty = Math.random() * 50 + 50;
    const duration = Math.random() * 1 + 1;
    
    confetti.style.setProperty('--tx', `${tx}px`);
    confetti.style.animation = `fall ${duration}s ease-in forwards`;
    
    app.appendChild(confetti);
    
    setTimeout(() => {
        confetti.remove();
    }, duration * 1000);
}

function createTinyConfetti() {
    const rect = answerInput.getBoundingClientRect();
    const appRect = app.getBoundingClientRect();
    
    for (let i = 0; i < 15; i++) {
        createConfetti(
            rect.left - appRect.left + rect.width / 2, 
            rect.top - appRect.top
        );
    }
}

function createConfettiFestival(amount = 50) {
    const appRect = app.getBoundingClientRect();
    for (let i = 0; i < amount; i++) {
        setTimeout(() => {
            const x = Math.random() * appRect.width;
            createConfetti(x, -20);
        }, Math.random() * 2000);
    }
}

// Global style for custom fall animation
const styleSheet = document.createElement("style");
styleSheet.innerText = `
  @keyframes fall {
    0% { transform: translate(0, 0) rotate(0deg); opacity: 1; }
    100% { transform: translate(var(--tx), 500px) rotate(720deg); opacity: 0; }
  }
`;
document.head.appendChild(styleSheet);
