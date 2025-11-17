const displayBox = document.querySelector(".display"),
    displayInput = document.querySelector(".display-input"),
    displayResult = document.querySelector(".display-result"),
    buttons = document.querySelectorAll("button"),
    operators = ["%", "÷", "×", "-", "+"];
let input = "",
    result = "",
    lastCalculation = false;

const calculate = btnValue => {
    const lastChar = input.slice(-1),
        secondToLastChar = input.slice(-2, -1),
        withoutLastChar = input.slice(0, -1),
        isLastCharOperator = operators.includes(lastChar),
        isInvaildResult = ["Error", "Infinity"].includes(result);
    let { openBraketsCount, closeBraketsCount } = countBrakets(input);

    if (btnValue === "=") {
        if (
            input === "" ||
            lastChar === "."||
            lastChar === "(" ||
            isLastCharOperator && lastChar !== "%" ||
            lastCalculation
        ) return;

        while (openBraketsCount > closeBraketsCount) {
            input += ")";
            closeBraketsCount++;
        }

        const formattedInput = replaceOperator(input);
        try {
            const calculatedValue = input.includes("%") ? calculatePercantage(input) : eval(formattedInput);
            result = parseFloat(calculatedValue.toFixed(10)).toString();
        }
        catch {
            result = "Error";
        }

        input += btnValue;
        lastCalculation = true;
        displayBox.classList.add("active");
    }

    else if (btnValue === "AC") {
        resetCalculator("");
    }

    else if (btnValue === "") {
        if (lastCalculation) {
            if (isInvaildResult) resetCalculator("");
            resetCalculator(result.slice(0, -1));
        }
        else input = withoutLastChar;
    }

    else if (operators.includes(btnValue)) {
        if (lastCalculation) {
            if (isInvaildResult) return;
            resetCalculator(result + btnValue);
        }
        else if (
            (input === "" || lastChar === "(") && btnValue !== "-" ||
            input === "-" ||
            lastChar === "." ||
            secondToLastChar === "(" && lastChar === "-" ||
            (secondToLastChar === "%" || lastChar === "%") && btnValue === "%"
        ) return;
        else if (lastChar === "%") input += btnValue;
        else if (isLastCharOperator) input = withoutLastChar + btnValue;
        else input += btnValue;
    }

    else if (btnValue === ".") {
        const decimalValue = "0.";
        if (lastCalculation) resetCalculator(decimalValue);
        else if (lastChar === ")" || lastChar === "%") input += "×" + decimalValue;
        else if (input === "" || isLastCharOperator || lastChar === "(") input += decimalValue;
        else {
            let lastOperatorIndex = -1;
            for (const operator of operators) {
                const index = input.lastIndexOf(operator);
                if (index > lastOperatorIndex) lastOperatorIndex = index;
            }

            if (!input.slice(lastOperatorIndex + 1).includes("."))input += btnValue;
        }
    }

    else if (btnValue === "( )") {
        if (lastCalculation) {
            if (isInvaildResult) resetCalculator("(")
            else resetCalculator(result + "×(")
        }
        else if (lastChar === "(" || lastChar === ".") return;
        else if (input === "" || isLastCharOperator && lastChar !== "%") input += "(" ;
        else if (openBraketsCount > closeBraketsCount) input += ")";
        else input += "×("
    }

    else {
        if (lastCalculation) resetCalculator(btnValue);
        else if (input === "0") input = btnValue;
        else if ((operators.includes(secondToLastChar) || secondToLastChar === "(") && lastChar === "0") input = withoutLastChar + btnValue;
        else if (lastChar === ")" || lastChar === "%") input += "×" + btnValue;
        else input += btnValue;
    }

    displayInput.value = input;
    displayResult.value = result;
    displayInput.scrollLeft = displayInput.scrollWidth;
};

const replaceOperator = input => input.replaceAll("÷", "/").replaceAll("×", "*");

const resetCalculator = newInput => {
    input = newInput;
    result = "";
    lastCalculation = false;
    displayBox.classList.remove("active");
};

const countBrakets = input => {
    let openBraketsCount = 0,
        closeBraketsCount = 0;
    for (const char of input) {
        if (char === "(") openBraketsCount++;
        else if (char === ")") closeBraketsCount++;
    }

    return {openBraketsCount, closeBraketsCount};
};

const calculatePercantage = input => {
    let processedInput = "",
        numberBuffer = "";
    const bracketsState = [];

    for (let i = 0; i < input.length; i++) {
        const char = input[i];

        if (!isNaN(char) || char === ".") numberBuffer += char;
        else if (char === "%") {
            const percentValue = parseFloat(numberBuffer) / 100,
                prevOperator = i > 0 ? input[i - numberBuffer.length - 1] : "",
            nextOperator = i + 1 < input.length && operators.includes(input[i + 1]) ? input[i + 1] : "";

            if (!prevOperator || prevOperator === "÷" || prevOperator === "×" || prevOperator === "(") processedInput += percentValue;
            else if (prevOperator === "-" || prevOperator === "+") {
                if (nextOperator === "÷" || nextOperator === "×")
                    processedInput += percentValue;
                else processedInput += "(" + processedInput.slice(0, -1) + ")*" + percentValue;
            }
            numberBuffer = "";
        }
        else if (operators.includes(char) || char === "(" || char === ")") {
            if (numberBuffer) {
                processedInput += numberBuffer;
                numberBuffer = "";
            }

            if (operators.includes(char)) processedInput += char;
            else if (char === "(") {
                processedInput += "(";
                bracketsState.push(processedInput);
                processedInput = "";
            }
            else {
                processedInput += ")";
                processedInput = bracketsState.pop() + processedInput;
            }
        }
    }

    if (numberBuffer) processedInput += numberBuffer;

    return eval(replaceOperator(processedInput));
};

buttons.forEach(button => 
    button.addEventListener("click", e => calculate(e.target.textContent))
);