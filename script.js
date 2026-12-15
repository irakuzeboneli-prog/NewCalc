const display = document.querySelector("#display");
const expression = document.querySelector("#expression");
const keypad = document.querySelector(".keypad");

let input = "0";
let storedValue = null;
let pendingOperation = null;
let resetInput = false;

const operationFunctions = {
  "+": (left, right) => left + right,
  "−": (left, right) => left - right,
  "×": (left, right) => left * right,
  "÷": (left, right) => left / right,
};

function formatNumber(value) {
  if (!Number.isFinite(value)) return "Error";
  const rounded = Number(value.toPrecision(12));
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 10,
  }).format(rounded);
}

function render() {
  display.textContent = input === "Error" ? input : formatNumber(Number(input));
  expression.textContent =
    storedValue !== null && pendingOperation
      ? `${formatNumber(storedValue)} ${pendingOperation}`
      : "";

  keypad.querySelectorAll("[data-operation]").forEach((button) => {
    const selected = button.dataset.operation === pendingOperation;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function resetAfterError() {
  if (input === "Error") clearCalculator();
}

function enterDigit(digit) {
  resetAfterError();
  if (resetInput) {
    input = digit;
    resetInput = false;
  } else if (input === "0") {
    input = digit;
  } else if (input.replace("-", "").replace(".", "").length < 12) {
    input += digit;
  }
  render();
}

function enterDecimal() {
  resetAfterError();
  if (resetInput) {
    input = "0.";
    resetInput = false;
  } else if (!input.includes(".")) {
    input += ".";
  }
  render();
}

function calculate(left, right, operation) {
  if (operation === "÷" && right === 0) return null;
  const result = operationFunctions[operation](left, right);
  return Number.isFinite(result) ? Number(result.toPrecision(12)) : null;
}

function chooseOperation(operation) {
  resetAfterError();
  const currentValue = Number(input);

  if (pendingOperation && !resetInput) {
    const result = calculate(storedValue, currentValue, pendingOperation);
    if (result === null) {
      showError();
      return;
    }
    input = String(result);
    storedValue = result;
  } else {
    storedValue = currentValue;
  }

  pendingOperation = operation;
  resetInput = true;
  render();
}

function showError() {
  input = "Error";
  storedValue = null;
  pendingOperation = null;
  resetInput = true;
  render();
}

function clearCalculator() {
  input = "0";
  storedValue = null;
  pendingOperation = null;
  resetInput = false;
  render();
}

function calculateResult() {
  if (!pendingOperation || storedValue === null) return;
  const rightValue = Number(input);
  const completedExpression = `${formatNumber(storedValue)} ${pendingOperation} ${formatNumber(rightValue)} =`;
  const result = calculate(storedValue, rightValue, pendingOperation);
  if (result === null) {
    showError();
    return;
  }

  input = String(result);
  storedValue = null;
  pendingOperation = null;
  resetInput = true;
  render();
  expression.textContent = completedExpression;
}

function toggleSign() {
  resetAfterError();
  if (Number(input) !== 0) input = String(Number(input) * -1);
  resetInput = false;
  render();
}

function applyPercent() {
  resetAfterError();
  input = String(Number(input) / 100);
  resetInput = true;
  render();
}

function deleteDigit() {
  resetAfterError();
  if (resetInput) {
    input = "0";
    resetInput = false;
  } else {
    input = input.length > 1 ? input.slice(0, -1) : "0";
    if (input === "-") input = "0";
  }
  render();
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.digit !== undefined) enterDigit(button.dataset.digit);
  else if (button.dataset.operation) chooseOperation(button.dataset.operation);
  else {
    const actions = {
      clear: clearCalculator,
      decimal: enterDecimal,
      delete: deleteDigit,
      equals: calculateResult,
      percent: applyPercent,
      sign: toggleSign,
    };
    actions[button.dataset.action]?.();
  }
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key)) enterDigit(event.key);
  else if (event.key === "." || event.key === ",") enterDecimal();
  else if (event.key === "+") chooseOperation("+");
  else if (event.key === "-") chooseOperation("−");
  else if (event.key === "*") chooseOperation("×");
  else if (event.key === "/") {
    event.preventDefault();
    chooseOperation("÷");
  } else if (event.key === "Enter" || event.key === "=") calculateResult();
  else if (event.key === "Backspace") deleteDigit();
  else if (event.key === "Escape") clearCalculator();
  else if (event.key === "%") applyPercent();
});

render();
