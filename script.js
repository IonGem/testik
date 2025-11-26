const log = console.log;
const er = document.querySelectorAll(".error");
const conf = document.getElementById("createBtn");
const slider = document.getElementById("sizeRange");
const text = document.getElementById("rangeValue");
const k_win = document.getElementById("coefInput");
const win = document.getElementById("winsInput");
const lose = document.getElementById("losesInput");

let SumField = slider.value * slider.value;

// ========================
// Форматирование коэффициента для системного пересчета
// ========================
function formatCoefSystem(num) {
    let str = num.toFixed(2);
    str = str.replace(/\.?0+$/, ""); // убрать лишние нули в конце
    return str;
}

// ========================
// Обновление отображения размера сетки
// ========================
function ChangeSliderValue(num) {
    text.textContent = Number(num) + " × " + Number(num);
}

// ========================
// Системный пересчет win/lose
// ========================
function systemUpdateWinLose() {
    const coef = parseFloat(k_win.value);
    if (!isNaN(coef) && coef > 0) {
        let w = Math.floor(SumField / coef);
        let l = SumField - w;

        // Новое правило: win ≥ 1, lose ≥ 1
        if (w < 1) w = 1;
        if (l < 1) l = 1;

        // корректируем, чтобы сумма = SumField
        if (w + l > SumField) l = SumField - w;
        if (w + l < SumField) l = SumField - w;

        win.value = w;
        lose.value = l;
    } else {
        win.value = "";
        lose.value = "";
    }
}

// ========================
// Настройка поля коэффициента
// ========================
function setupKWin(input) {
    input.type = 'text';

    input.addEventListener('input', () => {
        let val = input.value.replace(/,/g, '').replace(/[^0-9.]/g, '');
        const parts = val.split('.');
        if (parts.length > 1) {
            parts[1] = parts[1].slice(0, 2);
            val = parts[0] + '.' + parts[1];
        }
        if (val.startsWith('.')) val = '0' + val;

        let numericVal = parseFloat(val);
        const maxVal = SumField - 1;

        if (!isNaN(numericVal) && numericVal > maxVal) {
            numericVal = maxVal;
            val = formatCoefSystem(numericVal);
        }

        input.value = val;

        // Системный пересчет win/lose
        systemUpdateWinLose();
    });
}

setupKWin(k_win);

// ========================
// Ограничения на ввод
// ========================
[k_win, win, lose].forEach(input => {
    input.addEventListener("keydown", e => {
        if (["-", "e", ","].includes(e.key)) e.preventDefault();
    });
    input.addEventListener("paste", e => {
        const data = e.clipboardData.getData("text");
        if (/[-e,]/.test(data)) e.preventDefault();
    });
});

[win, lose].forEach(input => {
    input.addEventListener("keydown", e => {
        if (e.key === ".") e.preventDefault();
    });
    input.addEventListener("paste", e => {
        const data = e.clipboardData.getData("text");
        if (data.includes(".")) e.preventDefault();
    });
});

// ========================
// Обновление SumField при движении ползунка
// ========================
slider.addEventListener('input', () => {
    ChangeSliderValue(slider.value);
    SumField = slider.value * slider.value;
    systemUpdateWinLose();
});

// ========================
// Ручной ввод WIN
// ========================
win.addEventListener("input", () => {
    let w = parseFloat(win.value.replace(/[^0-9.]/g, "")) || 0;
    if (w > SumField) w = SumField;
    if (w < 0) w = 0;

    let l = SumField - w;
    if (l < 0) l = 0;

    win.value = w;
    lose.value = l;

    if (w > 0) {
        k_win.value = formatCoefSystem(SumField / w);
    }
});

// ========================
// Ручной ввод LOSE
// ========================
lose.addEventListener("input", () => {
    let l = parseFloat(lose.value.replace(/[^0-9.]/g, "")) || 0;
    if (l > SumField) l = SumField;
    if (l < 0) l = 0;

    let w = SumField - l;
    if (w < 0) w = 0;

    lose.value = l;
    win.value = w;

    if (w > 0) {
        k_win.value = formatCoefSystem(SumField / w);
    }
});

// ========================
// Кнопка "создать"
// ========================
conf.addEventListener("click", () => {
    SumField = slider.value * slider.value;

    er[0].innerHTML = "";
    er[1].innerHTML = "";
    er[2].innerHTML = "";

    if (!k_win.value) {
        er[0].innerHTML = "Введите число";
    } else if (parseFloat(k_win.value) <= 1) {
        er[0].innerHTML = "Число должно быть больше 1";
    }

    const sum = Number(win.value) + Number(lose.value);

    if (sum !== SumField) {
        er[1].innerHTML = `Сумма клеток должна быть равна ${SumField}`;
        er[2].innerHTML = `Сумма клеток должна быть равна ${SumField}`;
    }

    log("SumField:", SumField);
    log("k_win:", k_win.value);
    log("win:", win.value);
    log("lose:", lose.value);
    log("Сумма win+lose:", sum);
});
