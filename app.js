const home = document.getElementById('home');
const quiz = document.getElementById('quiz');
const result = document.getElementById('result');
const letters = ['A', 'B', 'C', 'D', 'E'];
let session = [];
let index = 0;
let answers = [];

function show(section) {
  [home, quiz, result].forEach(item => item.classList.add('hidden'));
  section.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function shuffleQuestion(question) {
  const options = shuffle(question.options.map((text, oldIndex) => ({
    text,
    correct: oldIndex === question.correct
  })));
  return {
    ...question,
    options: options.map(option => option.text),
    correct: options.findIndex(option => option.correct)
  };
}

document.querySelectorAll('.mode').forEach(button => {
  button.addEventListener('click', () => start(Number(button.dataset.count)));
});

function start(count) {
  // В режиме «50 вопросов» используем только первые 50 вопросов из файла,
  // но каждый запуск перемешивает их в случайном порядке.
  const questionPool = count === 50 ? window.QUESTIONS.slice(0, 50) : window.QUESTIONS;
  session = shuffle(questionPool).slice(0, count).map(shuffleQuestion);
  index = 0;
  answers = new Array(session.length);
  show(quiz);
  renderQuestion();
}

function renderQuestion() {
  const question = session[index];
  document.getElementById('counter').textContent = `Вопрос ${index + 1} из ${session.length}`;
  document.getElementById('progressFill').style.width = `${index / session.length * 100}%`;
  document.getElementById('questionText').textContent = question.question;
  const answerBox = document.getElementById('answers');
  answerBox.innerHTML = '';
  const feedback = document.getElementById('feedback');
  feedback.className = 'feedback hidden';
  feedback.textContent = '';
  const nextButton = document.getElementById('nextBtn');
  nextButton.disabled = answers[index] === undefined;
  nextButton.textContent = index === session.length - 1 ? 'Завершить тест' : 'Следующий вопрос →';

  question.options.forEach((option, optionIndex) => {
    const button = document.createElement('button');
    button.className = 'answer';
    button.type = 'button';
    const letter = document.createElement('span');
    letter.className = 'letter';
    letter.textContent = letters[optionIndex];
    const text = document.createElement('span');
    text.textContent = option;
    button.append(letter, text);
    button.addEventListener('click', () => choose(optionIndex));
    answerBox.appendChild(button);
  });

  if (answers[index] !== undefined) paintAnswer(answers[index]);
}

function choose(choice) {
  // Первый выбранный вариант фиксируется; повторный выбор невозможен.
  if (answers[index] !== undefined) return;
  answers[index] = choice;
  paintAnswer(choice);
  document.querySelectorAll('.answer').forEach(button => { button.disabled = true; });
  document.getElementById('nextBtn').disabled = false;
}

function paintAnswer(choice) {
  const question = session[index];
  const correct = choice === question.correct;
  const buttons = [...document.querySelectorAll('.answer')];
  buttons.forEach((button, i) => {
    button.classList.remove('correct', 'wrong');
    if (i === question.correct) button.classList.add('correct');
    if (i === choice && !correct) button.classList.add('wrong');
  });
  const feedback = document.getElementById('feedback');
  feedback.className = `feedback ${correct ? 'good' : 'bad'}`;
  feedback.textContent = correct ? '✓ Правильно' : '✕ Неправильно';
}

document.getElementById('nextBtn').addEventListener('click', () => {
  if (answers[index] === undefined) return;
  if (index < session.length - 1) {
    index++;
    renderQuestion();
  } else {
    finish();
  }
});

function finish() {
  const correctCount = session.filter((question, i) => answers[i] === question.correct).length;
  const wrongQuestions = session
    .map((question, i) => ({ question, answer: answers[i], number: i + 1 }))
    .filter(item => item.answer !== item.question.correct);

  document.getElementById('correctCount').textContent = correctCount;
  document.getElementById('wrongCount').textContent = wrongQuestions.length;

  const review = document.getElementById('review');
  review.innerHTML = '';
  document.getElementById('resultTitle').textContent = wrongQuestions.length ? 'Неправильные ответы' : 'Ошибок нет';

  wrongQuestions.forEach(({ question, answer, number }) => {
    const item = document.createElement('div');
    item.className = 'review-item no';
    const title = document.createElement('b');
    title.textContent = `${number}. ${question.question}`;
    const yours = document.createElement('div');
    yours.className = 'your';
    yours.textContent = `Твой ответ: ${letters[answer]}) ${question.options[answer]}`;
    const right = document.createElement('div');
    right.className = 'right';
    right.textContent = `Правильный ответ: ${letters[question.correct]}) ${question.options[question.correct]}`;
    item.append(title, yours, right);
    review.appendChild(item);
  });
  document.getElementById('progressFill').style.width = '100%';
  show(result);
}

document.getElementById('backHome').addEventListener('click', () => show(home));
document.getElementById('restartBtn').addEventListener('click', () => show(home));
