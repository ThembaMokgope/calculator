/*
  Calculator App
  Clear, readable JavaScript with no external dependencies.
  Operations are calculated directly; eval() is not used.
*/

const display = document.getElementById('display');
const history = document.getElementById('history');

let currentValue = '0';
let savedValue = null;
let pendingOperator = null;
let waitingForNextNumber = false;
let errorState = false;

const operatorSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };

function showDisplay() {
  display.textContent = currentValue;
}

function clearCalculator() {
  currentValue = '0';
  savedValue = null;
  pendingOperator = null;
  waitingForNextNumber = false;
  errorState = false;
  history.textContent = '';
  showDisplay();
}

function enterDigit(digit) {
  if (errorState) clearCalculator();
  if (waitingForNextNumber) {
    currentValue = digit;
    waitingForNextNumber = false;
  } else if (currentValue === '0') {
    currentValue = digit;
  } else if (currentValue === '-0') {
    currentValue = '-' + digit;
  } else if (currentValue.replace(/[^0-9]/g, '').length < 14) {
    currentValue += digit;
  }
  showDisplay();
}

function enterDecimal() {
  if (errorState) clearCalculator();
  if (waitingForNextNumber) {
    currentValue = '0.';
    waitingForNextNumber = false;
  } else if (!currentValue.includes('.')) {
    currentValue += '.';
  }
  showDisplay();
}

function calculate(first, second, operator) {
  switch (operator) {
    case '+': return first + second;
    case '-': return first - second;
    case '*': return first * second;
    case '/': return second === 0 ? null : first / second;
    default: return second;
  }
}

function formatNumber(number) {
  if (number === null || !Number.isFinite(number)) return null;
  return String(Number(number.toPrecision(12)));
}

function showError() {
  currentValue = 'Cannot divide by zero';
  history.textContent = 'Press AC to reset';
  errorState = true;
  savedValue = null;
  pendingOperator = null;
  showDisplay();
}

function chooseOperator(operator) {
  if (errorState) return;
  const inputNumber = Number(currentValue);
  if (pendingOperator && !waitingForNextNumber) {
    const result = formatNumber(calculate(savedValue, inputNumber, pendingOperator));
    if (result === null) return showError();
    currentValue = result;
    savedValue = Number(result);
  } else if (savedValue === null) {
    savedValue = inputNumber;
  }
  pendingOperator = operator;
  waitingForNextNumber = true;
  history.textContent = `${currentValue} ${operatorSymbols[operator]}`;
  showDisplay();
}

function equals() {
  if (errorState || !pendingOperator || waitingForNextNumber) return;
  const second = Number(currentValue);
  const first = savedValue;
  const result = formatNumber(calculate(first, second, pendingOperator));
  if (result === null) return showError();
  history.textContent = `${first} ${operatorSymbols[pendingOperator]} ${second} =`;
  currentValue = result;
  savedValue = null;
  pendingOperator = null;
  waitingForNextNumber = true;
  showDisplay();
}

function deleteLastDigit() {
  if (errorState) return clearCalculator();
  if (waitingForNextNumber) return;
  currentValue = currentValue.length <= 1 ||
    (currentValue.length === 2 && currentValue.startsWith('-'))
    ? '0' : currentValue.slice(0, -1);
  showDisplay();
}

function changeSign() {
  if (errorState || currentValue === '0') return;
  currentValue = currentValue.startsWith('-') ? currentValue.slice(1) : '-' + currentValue;
  showDisplay();
}

function percent() {
  if (errorState) return;
  currentValue = formatNumber(Number(currentValue) / 100) || '0';
  showDisplay();
}

function handleAction(action) {
  switch (action) {
    case 'clear': clearCalculator(); break;
    case 'delete': deleteLastDigit(); break;
    case 'decimal': enterDecimal(); break;
    case 'sign': changeSign(); break;
    case 'percent': percent(); break;
    case 'equals': equals(); break;
  }
}

// One event listener handles all calculator buttons.
document.querySelector('.keys').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.digit !== undefined) enterDigit(button.dataset.digit);
  else if (button.dataset.operator) chooseOperator(button.dataset.operator);
  else if (button.dataset.action) handleAction(button.dataset.action);
});

// Support normal desktop keyboard shortcuts.
document.addEventListener('keydown', event => {
  const key = event.key;
  if (/^[0-9]$/.test(key)) enterDigit(key);
  else if (['+', '-', '*', '/'].includes(key)) chooseOperator(key);
  else if (key === '.') enterDecimal();
  else if (key === 'Enter' || key === '=') equals();
  else if (key === 'Backspace') deleteLastDigit();
  else if (key === 'Escape') clearCalculator();
  else if (key === '%') percent();
  else return;
  event.preventDefault();
});

showDisplay();
