let display = document.getElementById('display');
let history = JSON.parse(localStorage.getItem('calculatorHistory')) || [];

// Initialize history on page load
window.addEventListener('DOMContentLoaded', () => {
    updateHistoryDisplay();
});

function appendNumber(num) {
    if (display.value === '0' && num !== '.') {
        display.value = num;
    } else if (num === '.' && display.value.includes('.')) {
        return;
    } else {
        display.value += num;
    }
}

function appendOperator(op) {
    const lastChar = display.value[display.value.length - 1];
    if (['+', '-', '*', '/', '%'].includes(lastChar)) {
        return;
    }
    if (display.value === '' && op !== '-') {
        return;
    }
    display.value += op;
}

function deleteLastChar() {
    display.value = display.value.slice(0, -1) || '0';
}

function clearDisplay() {
    display.value = '0';
}

function calculate() {
    try {
        let expression = display.value;
        
        // Replace display operators with JavaScript operators
        expression = expression.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
        
        // Validate expression
        if (!expression || /[+\-*/%]$/.test(expression)) {
            alert('Invalid expression');
            return;
        }
        
        // Calculate result
        let result = Function('"use strict"; return (' + expression + ')')();
        
        // Format result
        result = Math.round(result * 100000000) / 100000000;
        
        // Add to history
        const calculation = `${display.value} = ${result}`;
        history.unshift(calculation);
        if (history.length > 10) {
            history.pop();
        }
        localStorage.setItem('calculatorHistory', JSON.stringify(history));
        
        // Update display
        display.value = result;
        updateHistoryDisplay();
        
    } catch (error) {
        alert('Error: Invalid calculation');
        display.value = '0';
    }
}

function clearHistory() {
    history = [];
    localStorage.removeItem('calculatorHistory');
    updateHistoryDisplay();
}

function updateHistoryDisplay() {
    const historyList = document.getElementById('history-list');
    historyList.innerHTML = '';
    
    history.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        li.style.cursor = 'pointer';
        li.addEventListener('click', () => {
            const result = item.split(' = ')[1];
            display.value = result;
        });
        historyList.appendChild(li);
    });
}

// Keyboard support
document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') appendNumber(e.key);
    if (e.key === '.') appendNumber('.');
    if (e.key === '+') appendOperator('+');
    if (e.key === '-') appendOperator('-');
    if (e.key === '*') appendOperator('*');
    if (e.key === '/') { e.preventDefault(); appendOperator('/'); }
    if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); calculate(); }
    if (e.key === 'Backspace') deleteLastChar();
    if (e.key === 'Escape') clearDisplay();
});
