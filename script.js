const historyLine = document.querySelector(".history");
const currentLine = document.querySelector(".current");
const buttons = document.querySelectorAll(".buttons button");

let currentInput = "0";    
let previousInput = "";   
let operator = null;       
let resetNext = false;     
let lastAnswer = "0";      
let finishedText = "";     
let showFinished = false;

function updateDisplay() {
    let mainText;
    let topText;

    if (operator !== null) {
        mainText = previousInput + " " + operator;
        if (!resetNext) {
            mainText += " " + currentInput;
        }
        topText = "Ans = " + lastAnswer;
    } else {
        mainText = currentInput;
        if (showFinished) {
            topText = finishedText;
        } else {
            topText = "Ans = " + lastAnswer;
        }
    }

    historyLine.textContent = topText;
    currentLine.textContent = mainText;

    if (mainText.length > 10) {
        currentLine.classList.add("small");
    } else {
        currentLine.classList.remove("small");
    }
}

function inputNumber(num) {
    showFinished = false;
    if (currentInput === "Error" || resetNext) {
        currentInput = num;
        resetNext = false;
    } else if (currentInput === "0") {
        currentInput = num;
    } else {
        currentInput += num;
    }
    updateDisplay();
}

function inputDecimal() {
    showFinished = false;
    if (currentInput === "Error" || resetNext) {
        currentInput = "0.";
        resetNext = false;
    } else if (!currentInput.includes(".")) {
        currentInput += ".";
    }
    updateDisplay();
}

function clearAll() {
    currentInput = "0";
    previousInput = "";
    operator = null;
    resetNext = false;
    showFinished = false;
    updateDisplay();
}

function chooseOperator(op) {
    if (currentInput === "Error") {
        return;
    }

    if (operator !== null && !resetNext) {
        calculate();
        if (currentInput === "Error") {
            return;
        }
    }

    showFinished = false;
    previousInput = currentInput;
    operator = op;
    resetNext = true;
    updateDisplay();
}

function calculate() {
    if (operator === null || resetNext) {
        return;
    }

    const a = parseFloat(previousInput);
    const b = parseFloat(currentInput);
    const expression = previousInput + " " + operator + " " + currentInput + " =";
    let result;

    if (operator === "+") {
        result = a + b;
    } else if (operator === "−") {
        result = a - b;
    } else if (operator === "×") {
        result = a * b;
    } else if (operator === "÷") {
    
        if (b === 0) {
            currentInput = "Error";
            previousInput = "";
            operator = null;
            resetNext = true;
            finishedText = expression;
            showFinished = true;
            updateDisplay();
            return;
        }
        result = a / b;
    }

    result = parseFloat(result.toFixed(10));

    currentInput = String(result);
    lastAnswer = currentInput;
    previousInput = "";
    operator = null;
    resetNext = true;
    finishedText = expression;
    showFinished = true;
    updateDisplay();
}

function backspace() {
    if (currentInput === "Error" || resetNext) {
        return;
    }
    currentInput = currentInput.slice(0, -1);
    if (currentInput === "" || currentInput === "-") {
        currentInput = "0";
    }
    updateDisplay();
}

buttons.forEach(function (button) {
    button.addEventListener("click", function () {
        const value = button.textContent;

        if (value >= "0" && value <= "9") {
            inputNumber(value);
        } else if (value === ".") {
            inputDecimal();
        } else if (value === "C") {
            clearAll();
        } else if (value === "=") {
            calculate();
        } else {
            chooseOperator(value); 
        }
    });
});

document.addEventListener("keydown", function (event) {
    const key = event.key;

    if (key >= "0" && key <= "9") {
        inputNumber(key);
    } else if (key === ".") {
        inputDecimal();
    } else if (key === "+") {
        chooseOperator("+");
    } else if (key === "-") {
        chooseOperator("−");
    } else if (key === "*" || key.toLowerCase() === "x") {
        chooseOperator("×");
    } else if (key === "/") {
        event.preventDefault();
        chooseOperator("÷");
    } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    } else if (key === "Backspace") {
        backspace();
    } else if (key === "Escape" || key.toLowerCase() === "c") {
        clearAll();
    }
});
updateDisplay();