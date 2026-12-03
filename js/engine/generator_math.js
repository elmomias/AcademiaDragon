window.DragonApp = window.DragonApp || {};

(function () {
    function rand(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    function phase(questionNumber) {
        const q = Math.min(20, Math.max(1, Number(questionNumber) || 1));
        const advanced = q > 10;
        return {
            advanced,
            progress: advanced ? (q - 11) / 9 : (q - 1) / 9
        };
    }
    function difficultyNumber(questionNumber, easyMin, easyMax, advancedMin, advancedMax) {
        const level = phase(questionNumber);
        const min = level.advanced ? advancedMin : easyMin;
        const maxStart = level.advanced ? advancedMin : easyMin;
        const maxEnd = level.advanced ? advancedMax : easyMax;
        const upper = Math.round(maxStart + (maxEnd - maxStart) * level.progress);
        return rand(min, Math.max(min, upper));
    }
    const shuffle = values => [...values].sort(() => Math.random() - 0.5);
    const answerOptions = answer => shuffle([answer, answer + 10, Math.max(0, answer - 10)].filter((v, i, a) => a.indexOf(v) === i));
    const doubleHistory = [];

    function selectDoubleBase(level) {
        const pool = level.advanced
            ? Array.from({ length: 38 }, (_, index) => index + 12)
            : Array.from({ length: 10 }, (_, index) => index + 1);
        const poolSet = new Set(pool);
        const relevantHistory = doubleHistory.filter(value => poolSet.has(value));

        let available = pool.filter(value => !relevantHistory.includes(value));
        if (!available.length) {
            doubleHistory.length = 0;
            available = pool.slice();
        }

        if (relevantHistory.length >= 2) {
            const lastThree = doubleHistory.slice(-3);
            if (lastThree.length === 3
                && lastThree[0] === lastThree[1]
                && lastThree[1] === lastThree[2]) {
                available = available.filter(value => value !== lastThree[0]);
            }
        }

        if (!available.length) available = pool.slice();
        const selected = available[rand(0, available.length - 1)];
        doubleHistory.push(selected);
        return selected;
    }

    function shuffleSackValues(values) {
        const shuffled = [...values];
        for (let index = shuffled.length - 1; index > 0; index -= 1) {
            const swapIndex = rand(0, index);
            [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
        }

        if (shuffled.every((value, index) => value === values[index])) {
            return [shuffled[1], ...shuffled.slice(2), shuffled[0]];
        }

        return shuffled;
    }

    function rememberChallenge(questionNumber) {
        if (questionNumber % 2 === 1) {
            const pairs = rand(2, 3);
            const values = Array.from({ length: pairs }, () => {
                const first = rand(1, 9);
                return [first, 10 - first];
            }).flat();
            const total = values.reduce((sum, value) => sum + value, 0);
            const displayValues = questionNumber >= 11
                ? shuffleSackValues(values)
                : values;
            return {
                prompt: 'Agrupa las piedras de los sacos formando parejas de 10. ¿Cuántas piedras hay en total?',
                answer: total,
                paso1: `Busca parejas entre los sacos que sumen 10. Puedes formar ${pairs} parejas.`,
                paso2: `${pairs} decenas son ${total} piedras.`,
                visual: {
                    type: 'sacks',
                    values: displayValues
                }
            };
        }

        const start = rand(1, 8) * 10 + rand(1, 4);
        const jumps = [rand(1, 2) * 10, rand(1, 2) * 10, rand(1, 9)];
        const total = start + jumps.reduce((sum, jump) => sum + jump, 0);
        return {
            prompt: 'Avanza por la recta con los saltos indicados. ¿A qué número llegas?',
            answer: total,
            paso1: `Empieza en ${start} y suma los saltos de izquierda a derecha.`,
            paso2: `${start} ${jumps.map(jump => `+ ${jump}`).join(' ')} = ${total}.`,
            visual: {
                type: 'number-line',
                start,
                jumps
            }
        };
    }

    function legacyRecoveryExercise(strategyId, questionNumber, level) {
        if (strategyId === 301) {
            const base = difficultyNumber(questionNumber, 10, 90, 900, 990);
            const ordinal = difficultyNumber(questionNumber, 1, 10, 11, 20);
            if (level.advanced && questionNumber % 2 === 0) {
                const answer = ordinal - 1;
                return {
                    strategyId,
                    prompt: `En la carrera del dragón, ${ordinal}.º va detrás de un participante. ¿En qué lugar va ese participante?`,
                    answer,
                    paso1: 'El puesto anterior es el número ordinal justo antes.',
                    paso2: `Antes de ${ordinal}.º está ${answer}.º.`
                };
            }
            const jump = rand(2, 9);
            return {
                strategyId,
                prompt: `El dragón ha contado ${base} pasos y avanza ${jump} más. ¿Por qué número va?`,
                answer: base + jump,
                paso1: `Continúa contando desde ${base}.`,
                paso2: `${base} + ${jump} = ${base + jump}.`
            };
        }
        if (strategyId === 302) {
            const hundreds = difficultyNumber(questionNumber, 1, 3, 4, 9);
            const tens = difficultyNumber(questionNumber, 0, 3, 4, 9);
            const units = difficultyNumber(questionNumber, 0, 4, 5, 9);
            const number = hundreds * 100 + tens * 10 + units;
            if (level.advanced && questionNumber % 3 === 0) {
                const answer = Math.round(number / 10) * 10;
                return {
                    strategyId,
                    prompt: `La forja debe redondear ${number} a la decena más cercana. ¿Qué muestra el sello?`,
                    answer,
                    paso1: 'Si las unidades son 0 a 4 baja; si son 5 a 9 sube.',
                    paso2: `${number} se redondea a ${answer}.`
                };
            }
            if (!level.advanced || questionNumber % 3 === 1) {
                return {
                    strategyId,
                    prompt: `En ${number}, ¿cuántas centenas hay?`,
                    answer: hundreds,
                    paso1: 'La cifra de la izquierda indica las centenas.',
                    paso2: `${number} tiene ${hundreds} C, ${tens} D y ${units} U.`
                };
            }
            const answer = hundreds * 100 + tens * 10;
            return {
                strategyId,
                prompt: `Separa ${number}: ¿cuánto valen juntas sus centenas y decenas?`,
                answer,
                paso1: `Convierte las centenas: ${hundreds} C = ${hundreds * 100}. Convierte las decenas: ${tens} D = ${tens * 10}.`,
                paso2: `${hundreds * 100} + ${tens * 10} = ${answer}.`
            };
        }
        if (strategyId === 303) {
            if (level.advanced && questionNumber % 3 === 0) {
                const hundreds = rand(2, 9);
                const tens = rand(1, 9);
                const units = rand(0, 3);
                const subUnits = rand(units + 2, 9);
                const subHundreds = rand(1, hundreds - 1);
                const minuend = hundreds * 100 + tens * 10 + units;
                const subtrahend = subHundreds * 100 + rand(0, tens - 1) * 10 + subUnits;
                return {
                    strategyId,
                    prompt: `Una poción tenía ${minuend} gotas. Se usaron ${subtrahend}. ¿Cuántas quedan?`,
                    answer: minuend - subtrahend,
                    paso1: `Como ${units} unidades no alcanzan para quitar ${subUnits}, haz un canje de una decena.`,
                    paso2: `${minuend} - ${subtrahend} = ${minuend - subtrahend}.`
                };
            }
            const a = difficultyNumber(questionNumber, 10, 30, 120, 399);
            const b = difficultyNumber(questionNumber, 1, 20, 80, 299);
            const c = difficultyNumber(questionNumber, 1, 9, 10, 99);
            return {
                strategyId,
                prompt: `Junta tres pociones con ${a}, ${b} y ${c} gotas. ¿Cuántas gotas hay?`,
                answer: a + b + c,
                paso1: `Agrupa primero ${a} + ${b}; también puedes cambiar el orden sin alterar el total.`,
                paso2: `${a} + ${b} + ${c} = ${a + b + c}.`
            };
        }
        const easySteps = [2, 5, 10];
        const advancedSteps = [3, 4, 25, 50, 100];
        const steps = level.advanced ? advancedSteps : easySteps;
        const step = steps[rand(0, steps.length - 1)];
        if (level.advanced && questionNumber % 3 === 0) {
            const times = rand(4, 9);
            const group = rand(6, 12);
            return {
                strategyId,
                prompt: `Hay ${times} cofres con ${group} gemas cada uno. ¿Cuántas gemas hay en total?`,
                answer: group * times,
                paso1: `Son ${times} sumandos iguales de ${group}.`,
                paso2: `${Array(times).fill(group).join(' + ')} = ${group * times}.`
            };
        }
        if (!level.advanced || questionNumber % 3 === 1) {
            const start = questionNumber % 2 === 0 ? 0 : 5;
            return {
                strategyId,
                prompt: `Completa el mapa: ${start}, ${start + step}, ${start + step * 2}, ?`,
                answer: start + step * 3,
                paso1: `La cadencia avanza de ${step} en ${step}.`,
                paso2: `${start + step * 2} + ${step} = ${start + step * 3}.`
            };
        }
        const total = difficultyNumber(questionNumber, 10, 40, 100, 300);
        const part = rand(5, total - 5);
        return {
            strategyId,
            prompt: `El mapa muestra ${part} + ? = ${total}. ¿Qué camino falta?`,
            answer: total - part,
            paso1: 'Suma y resta están relacionadas; resta la parte conocida al total.',
            paso2: `${total} - ${part} = ${total - part}.`
        };
    }

    function generateByStrategyInternal(strategyId, options = {}) {
        const questionNumber = Math.min(20, Math.max(1, Number(options.questionNumber) || 1));
        const level = phase(questionNumber);
        const numericStrategyId = Number(strategyId);
        if (!options.modoKiko && numericStrategyId >= 301 && numericStrategyId <= 304) {
            return legacyRecoveryExercise(numericStrategyId, questionNumber, level);
        }
        switch (Number(strategyId)) {
            case 1: {
                const variant = level.advanced ? rand(3, 6) : rand(1, 2);
                if (variant <= 2) {
                    const known = rand(1, 9);
                    const answer = 10 - known;
                    return {
                        strategyId: 1,
                        prompt: variant === 1 ? `${known} + ? = 10` : `? + ${known} = 10`,
                        answer,
                        options: null,
                        paso1: `Buscamos el amigo del ${known}.`,
                        paso2: `${known} + ${answer} = 10.`
                    };
                }
                if (variant === 6) {
                    const a = rand(6, 9);
                    const firstPart = 10 - a;
                    const remainder = rand(1, 9 - firstPart);
                    const b = firstPart + remainder;
                    return {
                        strategyId: 1,
                        prompt: `${a} + ${b} = ${a} + ${firstPart} + ?`,
                        answer: remainder,
                        options: null,
                        paso1: `Partimos ${b} en ${firstPart} y ${remainder}.`,
                        paso2: `${a} + ${firstPart} = 10; aún quedan ${remainder}.`
                    };
                }
                const a = rand(1, 5);
                const b = rand(1, 8 - a);
                const answer = 10 - a - b;
                const prompts = [
                    `${a} + ${b} + ? = 10`,
                    `${a} + ? + ${b} = 10`,
                    `? + ${a} + ${b} = 10`
                ];
                return {
                    strategyId: 1,
                    prompt: prompts[variant - 3],
                    answer,
                    options: null,
                    paso1: `Los sumandos conocidos forman ${a + b}.`,
                    paso2: `De ${a + b} hasta 10 faltan ${answer}.`
                };
            }
            case 2: {
                const tens = difficultyNumber(questionNumber, 1, 3, 4, 9) * 10;
                const units = difficultyNumber(questionNumber, 1, 4, 5, 9);
                const a = tens + units;
                const toTen = 10 - units;
                const b = rand(toTen + 1, level.advanced ? 18 : 9);
                const remainder = b - toTen;
                const total = a + b;
                const nextTen = tens + 10;
                const variant = level.advanced ? rand(2, 3) : 1;
                const prompt = variant === 1 ? `${a} + ${b}` : variant === 2 ? `${a} + ${b} = ${nextTen} + ?` : `${a} + ? = ${total}`;
                return {
                    strategyId: 2,
                    prompt,
                    answer: variant === 1 ? total : variant === 2 ? remainder : b,
                    options: null,
                    paso1: `Completamos la decena: ${a} + ${toTen} = ${nextTen}.`,
                    paso2: `Añadimos los ${remainder} restantes: ${nextTen} + ${remainder} = ${total}.`
                };
            }
            case 3: {
                const n = selectDoubleBase(level);
                const double = n * 2;
                const variant = level.advanced && double >= 20 ? rand(1, 2) : 1;
                if (variant === 2) {
                    const tens = Math.floor(double / 10);
                    const units = double % 10;
                    return {
                        strategyId: 3,
                        doubleBase: n,
                        prompt: `${n} + ${n} = ${tens}□`,
                        answer: units,
                        options: null,
                        paso1: `Calculamos el doble de ${n}: ${n} + ${n} = ${double}.`,
                        paso2: `La cifra de las decenas es ${tens}; falta escribir las unidades: ${units}.`
                    };
                }
                return {
                    strategyId: 3,
                    doubleBase: n,
                    prompt: `${n} + ${n}`,
                    answer: double,
                    options: null,
                    paso1: `Calculamos el doble de ${n}.`,
                    paso2: `${n} + ${n} = ${double}.`
                };
            }
            case 4: {
                const tens = difficultyNumber(questionNumber, 1, 3, 4, 9) * 10;
                const units = difficultyNumber(questionNumber, 1, 4, 5, 7);
                const minuend = tens + units;
                const subtrahend = rand(units + 1, level.advanced ? 18 : Math.min(9, units + 4));
                const remainder = subtrahend - units;
                const result = minuend - subtrahend;
                const variant = level.advanced ? rand(2, 3) : 1;
                return {
                    strategyId: 4,
                    prompt: variant === 1 ? `${minuend} - ${subtrahend}` : variant === 2 ? `${minuend} - ${subtrahend} = ${tens} - ?` : `${minuend} - ? = ${result}`,
                    answer: variant === 1 ? result : variant === 2 ? remainder : subtrahend,
                    options: null,
                    paso1: `Bajamos a la decena: ${minuend} - ${units} = ${tens}.`,
                    paso2: `Después quitamos ${remainder}: ${tens} - ${remainder} = ${result}.`
                };
            }
            case 5: {
                const n = difficultyNumber(questionNumber, 1, 5, 6, 49);
                const next = n + 1;
                const double = n * 2;
                const total = double + 1;
                const variant = level.advanced ? rand(2, 3) : 1;
                const firstBig = Math.random() < 0.5;
                return {
                    strategyId: 5,
                    prompt: variant === 3 ? `${n} + ? = ${total}` : firstBig ? `${next} + ${n}` : `${n} + ${next}`,
                    answer: variant === 3 ? next : total,
                    options: null,
                    paso1: `Usamos el doble: ${n} + ${n} = ${double}.`,
                    paso2: `Añadimos 1: ${double} + 1 = ${total}.`
                };
            }
            case 6: {
                const n = difficultyNumber(questionNumber, 1, 20, 40, 189);
                const add = level.advanced ? Math.random() < 0.6 : true;
                const bridge = level.advanced && rand(1, 3) === 3;
                if (add) {
                    return { strategyId: 6, prompt: bridge ? `${n} + 9 = ${n + 10} - ?` : `${n} + 9`, answer: bridge ? 1 : n + 9, options: null, paso1: `${n} + 10 = ${n + 10}.`, paso2: `${n + 10} - 1 = ${n + 9}.` };
                }
                return { strategyId: 6, prompt: bridge ? `${n} - 9 = ${n - 10} + ?` : `${n} - 9`, answer: bridge ? 1 : n - 9, options: null, paso1: `${n} - 10 = ${n - 10}.`, paso2: `${n - 10} + 1 = ${n - 9}.` };
            }
            case 7: {
                const n = difficultyNumber(questionNumber, 1, 20, 40, 189);
                const add = level.advanced ? Math.random() < 0.6 : true;
                const bridge = level.advanced && rand(1, 3) === 3;
                return {
                    strategyId: 7,
                    prompt: add
                        ? bridge ? `${n} + 11 = ${n + 10} + ?` : `${n} + 11`
                        : bridge ? `${n} - 11 = ${n - 10} - ?` : `${n} - 11`,
                    answer: bridge ? 1 : add ? n + 11 : n - 11,
                    options: null,
                    paso1: add ? `${n} + 10 = ${n + 10}.` : `${n} - 10 = ${n - 10}.`,
                    paso2: add ? `${n + 10} + 1 = ${n + 11}.` : `${n - 10} - 1 = ${n - 11}.`
                };
            }
            case 8: {
                const variant = level.advanced ? rand(2, 4) : 1;
                if (variant <= 2) {
                    const a = difficultyNumber(questionNumber, 1, 5, 6, 9) * 10;
                    if (variant === 2) {
                        const b = rand(12, 88);
                        const answer = 100 - b;
                        return { strategyId: 8, prompt: `${b} + ? = 100`, answer, options: null, paso1: `Buscamos el complemento de ${b}.`, paso2: `${b} + ${answer} = 100.` };
                    }
                    return { strategyId: 8, prompt: `${a} + ? = 100`, answer: 100 - a, options: null, paso1: `Contamos las decenas que faltan.`, paso2: `${a} + ${100 - a} = 100.` };
                }
                const a = rand(1, 5) * 10;
                const b = rand(11, 39);
                const answer = 100 - a - b;
                return { strategyId: 8, prompt: variant === 3 ? `${a} + ${b} + ? = 100` : `? + ${a} + ${b} = 100`, answer, options: null, paso1: `Agrupamos: ${a} + ${b} = ${a + b}.`, paso2: `Hasta 100 faltan ${answer}.` };
            }
            case 9: {
                let n = difficultyNumber(questionNumber, 11, 49, 50, 999);
                while (n % 10 === 0 || n % 10 === 5) {
                    n = difficultyNumber(questionNumber, 11, 49, 50, 999);
                }
                const answer = Math.round(n / 10) * 10;
                const choices = shuffle([answer, answer - 10, answer + 10].filter(v => v >= 0));
                return {
                    strategyId: 9,
                    prompt: `Aproxima ${n} a la decena más cercana.`,
                    answer,
                    options: choices,
                    activityType: 'rounding-line',
                    paso1: `Observa las unidades de ${n} y mide la distancia hasta cada decena.`,
                    paso2: `${n} está más cerca de ${answer}.`,
                    visual: {
                        type: 'rounding-line',
                        min: Math.floor(n / 10) * 10,
                        max: Math.ceil(n / 10) * 10,
                        step: 10,
                        marker: n,
                        unit: 'decena'
                    }
                };
            }
            case 10: {
                const aTens = difficultyNumber(questionNumber, 1, 3, 4, 12);
                const aUnits = difficultyNumber(questionNumber, 1, 4, 5, 9);
                const bTens = difficultyNumber(questionNumber, 1, 2, 2, 9);
                const bUnits = level.advanced
                    ? rand(11 - aUnits, 9)
                    : rand(0, 9 - aUnits);
                const a = aTens * 10 + aUnits;
                const b = bTens * 10 + bUnits;
                const answer = a + b;
                return { strategyId: 10, prompt: `${a} + ${b}`, answer, options: answerOptions(answer), paso1: `${aUnits} + ${bUnits} = ${aUnits + bUnits}.`, paso2: `Sumando decenas y unidades obtenemos ${answer}.` };
            }
            case 11: {
                const tens = difficultyNumber(questionNumber, 2, 4, 5, 19);
                const units = difficultyNumber(questionNumber, 0, 2, 0, 3);
                const subTens = rand(1, tens - 1);
                const subUnits = rand(units + 2, 9);
                const a = tens * 10 + units;
                const b = subTens * 10 + subUnits;
                const answer = a - b;
                return { strategyId: 11, prompt: `${a} - ${b}`, answer, options: answerOptions(answer), paso1: `Pedimos una decena: ${units + 10} - ${subUnits} = ${units + 10 - subUnits}.`, paso2: `La resta completa es ${answer}.` };
            }
            case 12: {
                const base = difficultyNumber(questionNumber, 2, 9, 10, 99);
                const factor = level.advanced
                    ? [100, 1000][rand(0, 1)]
                    : 10;
                return { strategyId: 12, prompt: `${base} × ${factor}`, answer: base * factor, options: shuffle([base * factor, base * factor * 10, base * (factor / 10)]), paso1: `Multiplicamos ${base} por 1.`, paso2: `Añadimos los ceros de ${factor}: ${base * factor}.` };
            }
            case 101: {
                const hundreds = difficultyNumber(questionNumber, 1, 3, 4, 9);
                const tens = difficultyNumber(questionNumber, 0, 4, 5, 9);
                const units = difficultyNumber(questionNumber, 0, 4, 5, 9);
                const total = hundreds * 100 + tens * 10 + units;
                const answer = `${hundreds}C + ${tens}D + ${units}U`;
                return { strategyId: 101, prompt: `Descompón ${total} en centenas, decenas y unidades.`, answer, options: shuffle([answer, `${tens}C + ${hundreds}D + ${units}U`, `${hundreds}C + ${units}D + ${tens}U`]), paso1: `${total} tiene ${hundreds} centenas, ${tens} decenas y ${units} unidades.`, paso2: `${total} = ${hundreds * 100} + ${tens * 10} + ${units}.` };
            }
            case 102: {
                const step = level.advanced ? [3, 4, 6, 7, 9][rand(0, 4)] : [2, 5, 10][rand(0, 2)];
                const start = difficultyNumber(questionNumber, 1, 5, 6, 30) * step;
                return { strategyId: 102, prompt: `Completa: ${start}, ${start + step}, ${start + step * 2}, ?`, answer: start + step * 3, options: null, paso1: `La serie aumenta de ${step} en ${step}.`, paso2: `${start + step * 2} + ${step} = ${start + step * 3}.` };
            }
            case 13: {
                const thousands = difficultyNumber(questionNumber, 1, 3, 4, 9);
                const hundreds = difficultyNumber(questionNumber, 0, 2, 3, 9);
                const tens = difficultyNumber(questionNumber, 0, 3, 4, 9);
                const units = difficultyNumber(questionNumber, 0, 3, 4, 9);
                const number = thousands * 1000 + hundreds * 100 + tens * 10 + units;
                const variant = level.advanced ? rand(3, 4) : rand(1, 2);
                if (variant === 1) {
                    const answer = Math.round(number / 100) * 100;
                    const min = Math.floor(number / 100) * 100;
                    return {
                        strategyId: 13,
                        prompt: `Redondea ${number} a la centena más cercana.`,
                        answer,
                        options: shuffle([answer, answer - 100, answer + 100].filter(value => value >= 0)),
                        activityType: 'rounding-line',
                        paso1: `Observa las decenas y unidades de ${number}. La escala avanza de 50 en 50.`,
                        paso2: `${number} se aproxima a ${answer}.`,
                        visual: {
                            type: 'rounding-line',
                            min,
                            max: min + 100,
                            step: 50,
                            marker: number,
                            unit: 'centena'
                        }
                    };
                }
                if (variant === 2) {
                    const answer = number;
                    return { strategyId: 13, prompt: `Descompón ${number} en UM, C, D y U.`, answer: `${thousands}UM + ${hundreds}C + ${tens}D + ${units}U`, options: null, paso1: `La cifra ${thousands} ocupa las unidades de millar.`, paso2: `${number} = ${thousands * 1000} + ${hundreds * 100} + ${tens * 10} + ${units}.` };
                }
                if (variant === 3) {
                    const lower = number - rand(1, Math.min(500, number));
                    const answer = lower < number ? '>' : '<';
                    return { strategyId: 13, prompt: `Compara: ${lower} ? ${number}. ¿Qué signo completa la relación: <, = o >?`, answer, options: ['<', '=', '>'], paso1: `Comparamos primero las unidades de millar.`, paso2: `${lower} es menor que ${number}, por eso usamos el signo ${answer}.` };
                }
                const step = rand(10, 90);
                const answer = number + step;
                return { strategyId: 13, prompt: `Completa la serie: ${number}, ${number + step}, ${number + step * 2}, ?`, answer: number + step * 3, options: null, paso1: `La serie avanza de ${step} en ${step}.`, paso2: `${number + step * 2} + ${step} = ${number + step * 3}.` };
            }
            case 14: {
                const variant = level.advanced ? rand(1, 3) : 1;
                if (variant === 1) {
                    const a = difficultyNumber(questionNumber, 1000, 2500, 3200, 7800);
                    const b = Math.min(
                        difficultyNumber(questionNumber, 100, 900, 1100, 4500),
                        9999 - a
                    );
                    const answer = a + b;
                    return { strategyId: 14, prompt: `${a} + ${b}`, answer, options: answerOptions(answer), paso1: `Sumamos primero unidades y decenas, después centenas y millares.`, paso2: `La suma completa es ${answer}.` };
                }
                if (variant === 2) {
                    const a = rand(3000, 8900);
                    const b = rand(1000, a - 500);
                    const answer = a - b;
                    return { strategyId: 14, prompt: `${a} - ${b}`, answer, options: answerOptions(answer), paso1: `Restamos las unidades, decenas, centenas y unidades de millar.`, paso2: `La diferencia es ${answer}.` };
                }
                const total = rand(2500, 8000);
                const known = rand(500, total - 500);
                const answer = total - known;
                return { strategyId: 14, prompt: `${known} + ? = ${total}`, answer, options: null, paso1: `Restamos la parte conocida al resultado.`, paso2: `${total} - ${known} = ${answer}.` };
            }
            case 15: {
                const variant = level.advanced ? rand(3, 4) : rand(1, 2);
                if (variant === 1) {
                    const angle = rand(1, 179);
                    const answer = angle === 90 ? 'recto' : angle < 90 ? 'agudo' : 'obtuso';
                    return { strategyId: 15, prompt: `Un ángulo mide ${angle}°. ¿Es agudo, recto u obtuso?`, answer, options: ['agudo', 'recto', 'obtuso'], paso1: `Un recto mide 90°, uno agudo menos de 90° y uno obtuso más de 90°.`, paso2: `${angle}° corresponde a un ángulo ${answer}.` };
                }
                if (variant === 2) {
                    return { strategyId: 15, prompt: '¿Cómo son entre sí dos rectas que nunca se cruzan?', answer: 'paralelas', options: ['paralelas', 'perpendiculares', 'secantes'], paso1: 'Las rectas paralelas mantienen siempre la misma distancia.', paso2: 'Nunca se cruzan: son rectas paralelas.' };
                }
                if (variant === 3) {
                    return { strategyId: 15, prompt: '¿Cómo se llaman dos rectas que se cruzan formando cuatro ángulos rectos?', answer: 'perpendiculares', options: ['paralelas', 'perpendiculares', 'curvas'], paso1: 'Los ángulos rectos miden 90°.', paso2: 'Dos rectas que forman ángulos rectos son perpendiculares.' };
                }
                const answer = '4';
                return { strategyId: 15, prompt: `¿Cuántos ángulos rectos forman dos rectas perpendiculares? Escribe solo el número.`, answer, options: null, paso1: 'Las perpendiculares se cruzan formando cuatro regiones iguales.', paso2: 'Forman 4 ángulos rectos.' };
            }
            case 16: {
                const factor = level.advanced ? difficultyNumber(questionNumber, 2, 5, 6, 12) : rand(2, 5);
                const times = level.advanced ? difficultyNumber(questionNumber, 2, 5, 6, 12) : rand(2, 5);
                const variant = level.advanced ? rand(2, 3) : 1;
                if (variant === 1) {
                    const answer = factor * times;
                    return { strategyId: 16, prompt: `${factor} × ${times}`, answer, options: answerOptions(answer), paso1: `Es una suma de ${times} grupos de ${factor}.`, paso2: `${factor} × ${times} = ${answer}.` };
                }
                if (variant === 2) {
                    const answer = factor;
                    const product = factor * times;
                    return { strategyId: 16, prompt: `Escribe el factor que falta: ${answer} × ${times} = ${product}.`, answer, options: null, paso1: `Busca el número que multiplicado por ${times} da ${product}.`, paso2: `${answer} × ${times} = ${product}.` };
                }
                const answer = Array(times).fill(factor).join(' + ');
                return { strategyId: 16, prompt: `Transforma esta suma en multiplicación: ${answer}`, answer: `${times} × ${factor}`, options: shuffle([`${times} × ${factor}`, `${factor} × ${times + 1}`, `${times + 1} × ${factor}`]), paso1: `El número ${factor} aparece ${times} veces.`, paso2: `${answer} = ${times} × ${factor}.` };
            }
            case 301: {
                const number = rand(102, 988);
                const variant = questionNumber % 5;
                if (variant === 1) {
                    return {
                        strategyId: 301,
                        prompt: `Escribe el número anterior a ${number}.`,
                        answer: number - 1,
                        options: null,
                        paso1: 'Para encontrar el anterior, retrocede una unidad.',
                        paso2: `${number} - 1 = ${number - 1}.`
                    };
                }
                if (variant === 2) {
                    const values = [number - 2, number - 1, number, number + 1, number + 2];
                    return {
                        strategyId: 301,
                        prompt: `Escribe el número posterior a ${number}.`,
                        answer: number + 1,
                        options: shuffle(values.map(String)),
                        activityType: 'place-number',
                        paso1: 'Para encontrar el posterior, avanza una unidad.',
                        paso2: `${number} + 1 = ${number + 1}.`,
                        visual: {
                            type: 'number-line',
                            ticks: values.map(value => value === number + 1 ? null : value),
                            target: number + 1
                        }
                    };
                }
                const hundreds = Math.floor(number / 100);
                const tens = Math.floor((number % 100) / 10);
                const units = number % 10;
                if (variant === 3) {
                    return {
                        strategyId: 301,
                        prompt: `${number} = ${hundreds} C + ${tens} D + ? U. ¿Qué cifra falta?`,
                        answer: units,
                        options: shuffle([units, (units + 1) % 10, (units + 9) % 10].map(String)),
                        activityType: 'choice',
                        paso1: 'Separa las centenas, las decenas y las unidades.',
                        paso2: `${number} = ${hundreds * 100} + ${tens * 10} + ${units}, así que faltan ${units} U.`
                    };
                }
                if (variant === 4) {
                    const decompose = value => {
                        const valueHundreds = Math.floor(value / 100);
                        const valueTens = Math.floor((value % 100) / 10);
                        return `${valueHundreds} C + ${valueTens} D + ${value % 10} U`;
                    };
                    const pairs = [
                        { left: String(number), right: decompose(number) },
                        { left: String(Math.min(999, number + 1)), right: decompose(Math.min(999, number + 1)) },
                        { left: String(Math.max(100, number - 1)), right: decompose(Math.max(100, number - 1)) }
                    ];
                    return {
                        strategyId: 301,
                        prompt: 'Une cada número con su descomposición C-D-U.',
                        answer: pairs.map(pair => `${pair.left}|${pair.right}`).join(';'),
                        options: null,
                        activityType: 'match',
                        paso1: 'Fíjate en la centena y la decena; después comprueba las unidades.',
                        paso2: `${number} = ${hundreds} C + ${tens} D + ${units} U.`,
                        visual: { type: 'match', pairs }
                    };
                }
                return {
                    strategyId: 301,
                    prompt: `En ${number}, ¿qué cifra ocupa la posición de las decenas?`,
                    answer: tens,
                    options: null,
                    paso1: 'La cifra central indica las decenas.',
                    paso2: `${number} tiene ${hundreds} C, ${tens} D y ${units} U.`
                };
            }
            case 302: {
                const variant = questionNumber % 3;
                if (variant !== 0) {
                    const first = rand(120, 970);
                    let second = rand(120, 970);
                    while (second === first) second = rand(120, 970);
                    const answer = first > second ? '>' : '<';
                    if (variant === 1) {
                        const values = [first - 10, first, second, second + 10]
                            .filter(value => value >= 0 && value <= 999);
                        const ordered = [...new Set(values)].sort((a, b) => a - b).slice(0, 4);
                        return {
                            strategyId: 302,
                            prompt: 'Ordena los números de menor a mayor.',
                            answer: ordered.join(' '),
                            options: shuffle(ordered.map(String)),
                            activityType: 'order',
                            paso1: 'Compara primero las centenas y después las decenas.',
                            paso2: `El orden correcto es ${ordered.join(' < ')}.`,
                            visual: { type: 'order', direction: 'ascending' }
                        };
                    }
                    return {
                        strategyId: 302,
                        prompt: `Compara: ${first} ? ${second}. Elige > o <.`,
                        answer,
                        options: shuffle(['>', '<']),
                        activityType: 'choice',
                        paso1: 'Compara primero las centenas y, si son iguales, las decenas.',
                        paso2: `${first} ${answer} ${second}.`
                    };
                }
                const units = [1, 2, 3, 4, 6, 7, 8, 9][rand(0, 7)];
                const number = rand(10, 98) * 10 + units;
                const rounded = Math.round(number / 10) * 10;
                return {
                    strategyId: 302,
                    prompt: `¿A qué decena está más cerca ${number}?`,
                    answer: rounded,
                    options: shuffle([rounded - 10, rounded, rounded + 10].filter(value => value >= 0)),
                    activityType: 'rounding-line',
                    paso1: 'Mira las unidades: de 0 a 4 baja; de 5 a 9 sube.',
                    paso2: `${number} está más cerca de ${rounded}.`,
                    visual: {
                        type: 'rounding-line',
                        min: Math.floor(number / 10) * 10,
                        max: Math.ceil(number / 10) * 10,
                        step: 10,
                        marker: number,
                        unit: 'decena'
                    }
                };
            }
            case 303: {
                const carrying = questionNumber > 10 || questionNumber % 2 === 0;
                const aUnits = carrying ? rand(5, 9) : rand(0, 4);
                const bUnits = carrying ? rand(11 - aUnits, 9) : rand(0, 9 - aUnits);
                const a = rand(1, 6) * 100 + rand(0, 7) * 10 + aUnits;
                const b = rand(1, 2) * 100 + rand(0, 8) * 10 + bUnits;
                const answer = a + b;
                return {
                    strategyId: 303,
                    prompt: `${a} + ${b}`,
                    answer,
                    options: answerOptions(answer),
                    activityType: 'choice',
                    paso1: `${carrying ? 'Suma las unidades y marca la decena que te llevas.' : 'Suma por columnas sin llevadas: unidades, decenas y centenas.'}`,
                    paso2: `${a} + ${b} = ${answer}.`
                };
            }
            case 304: {
                const carrying = questionNumber > 10 || questionNumber % 2 === 0;
                const units = carrying ? rand(0, 4) : rand(6, 9);
                const subUnits = carrying ? rand(units + 1, 9) : rand(0, units);
                const a = rand(3, 9) * 100 + rand(3, 8) * 10 + units;
                const b = rand(1, 2) * 100 + rand(1, 2) * 10 + subUnits;
                const answer = a - b;
                return {
                    strategyId: 304,
                    prompt: `${a} - ${b}`,
                    answer,
                    options: answerOptions(answer),
                    activityType: 'choice',
                    paso1: carrying
                        ? `A ${units} U no puedes quitarle ${subUnits}; cambia 1 D por 10 U.`
                        : 'Resta por columnas: primero unidades, después decenas y centenas.',
                    paso2: `${a} - ${b} = ${answer}.`
                };
            }
            case 305: {
                const variant = questionNumber % 4;
                if (variant === 0) {
                    const meters = rand(1, 8);
                    return {
                        strategyId: 305,
                        prompt: `¿Cuántos centímetros hay en ${meters} m?`,
                        answer: meters * 100,
                        options: shuffle([String(meters * 100), String(meters * 10), String(meters + 100)]),
                        activityType: 'choice',
                        paso1: 'Cada metro equivale a 100 centímetros.',
                        paso2: `${meters} × 100 = ${meters * 100} cm.`
                    };
                }
                if (variant === 1) {
                    const liters = rand(2, 9);
                    const used = rand(1, liters - 1);
                    return {
                        strategyId: 305,
                        prompt: `En una garrafa hay ${liters} litros. Sacamos ${used}. ¿Cuántos litros quedan?`,
                        answer: liters - used,
                        options: shuffle([liters - used, liters, used]),
                        activityType: 'choice',
                        paso1: 'Quita los litros usados al total.',
                        paso2: `${liters} - ${used} = ${liters - used} litros.`
                    };
                }
                if (variant === 2) {
                    const kilos = rand(2, 8);
                    return {
                        strategyId: 305,
                        prompt: `Una caja pesa ${kilos} kilos. Si tienes 3 cajas iguales, ¿cuántos kilos pesan en total?`,
                        answer: kilos * 3,
                        options: shuffle([kilos * 3, kilos + 3, kilos * 2]),
                        activityType: 'choice',
                        paso1: 'Suma tres veces el peso de una caja.',
                        paso2: `${kilos} × 3 = ${kilos * 3} kilos.`
                    };
                }
                const meters = rand(2, 9);
                return {
                    strategyId: 305,
                    prompt: `¿Cuántos metros son ${meters * 100} centímetros?`,
                    answer: meters,
                    options: shuffle([meters, meters * 10, meters + 1]),
                    activityType: 'choice',
                    paso1: 'Agrupa 100 centímetros para formar cada metro.',
                    paso2: `${meters * 100} cm = ${meters} m.`
                };
            }
            case 306: {
                const variant = questionNumber % 3;
                if (variant === 0) {
                    const price = rand(12, 45);
                    const paid = price + rand(1, 20);
                    return {
                        strategyId: 306,
                        prompt: `Un cuento cuesta ${price} €. Pagas con ${paid} €. ¿Cuántos euros te devuelven?`,
                        answer: paid - price,
                        options: shuffle([paid - price, price, paid]),
                        activityType: 'choice',
                        paso1: 'Resta el precio al dinero que entregas.',
                        paso2: `${paid} - ${price} = ${paid - price} €.`
                    };
                }
                if (variant === 1) {
                    const first = rand(2, 20);
                    const second = rand(2, 20);
                    return {
                        strategyId: 306,
                        prompt: `Compras un cuaderno de ${first} € y unas pinturas de ${second} €. ¿Cuántos euros gastas?`,
                        answer: first + second,
                        options: shuffle([first + second, first + second - 1, first + second + 10]),
                        activityType: 'choice',
                        paso1: 'Suma los precios de las dos compras.',
                        paso2: `${first} + ${second} = ${first + second} €.`
                    };
                }
                const coin = [1, 2, 5][rand(0, 2)];
                const count = rand(2, 9);
                return {
                    strategyId: 306,
                    prompt: `Tienes ${count} monedas de ${coin} €. ¿Cuántos euros tienes?`,
                    answer: coin * count,
                    options: shuffle([coin * count, coin + count, coin * (count - 1)]),
                    activityType: 'choice',
                    paso1: `Multiplica el valor de una moneda por las ${count} monedas.`,
                    paso2: `${coin} × ${count} = ${coin * count} €.`
                };
            }
            case 307: {
                const variant = questionNumber % 3;
                if (variant === 0) {
                    const hour = rand(1, 8);
                    return {
                        strategyId: 307,
                        prompt: `Si una actividad dura ${hour} horas, ¿cuántos minutos dura?`,
                        answer: hour * 60,
                        options: shuffle([hour * 60, hour * 10, hour + 60]),
                        activityType: 'choice',
                        paso1: 'Una hora equivale a 60 minutos.',
                        paso2: `${hour} × 60 = ${hour * 60} minutos.`
                    };
                }
                if (variant === 1) {
                    const startHour = rand(2, 8);
                    const duration = rand(1, 3);
                    return {
                        strategyId: 307,
                        prompt: `Empiezas a las ${startHour}:00 y terminas ${duration} horas después. ¿A qué hora terminas? Escribe solo la hora.`,
                        answer: startHour + duration,
                        options: shuffle([startHour + duration, startHour, startHour + duration + 1]),
                        activityType: 'choice',
                        paso1: 'Cuenta hacia delante las horas que dura la actividad.',
                        paso2: `De las ${startHour}:00, ${duration} horas después son las ${startHour + duration}:00.`
                    };
                }
                const minutes = [5, 10, 15, 20, 25, 30][rand(0, 5)];
                return {
                    strategyId: 307,
                    prompt: `El reloj marca las 4:${minutes < 10 ? `0${minutes}` : minutes}. Pasan 30 minutos. ¿Cuántos minutos marcará el reloj?`,
                    answer: (minutes + 30) % 60,
                    options: shuffle([(minutes + 30) % 60, minutes, (minutes + 45) % 60]),
                    activityType: 'choice',
                    paso1: 'Suma los minutos y, si pasas de 59, vuelve a empezar desde 0.',
                    paso2: `${minutes} + 30 = ${minutes + 30}; serán ${String((minutes + 30) % 60).padStart(2, '0')} minutos.`
                };
            }
            case 308: {
                const variant = questionNumber % 2;
                if (variant === 0) {
                    const groups = rand(2, 9);
                    const items = rand(2, 9);
                    return {
                        strategyId: 308,
                        prompt: `Hay ${groups} bolsas con ${items} fichas iguales en cada una. ¿Cuántas fichas hay?`,
                        answer: groups * items,
                        options: shuffle([groups * items, groups + items, groups * (items - 1)]),
                        activityType: 'choice',
                        paso1: `Suma ${items} fichas tantas veces como bolsas hay, o multiplica.`,
                        paso2: `${groups} × ${items} = ${groups * items} fichas.`
                    };
                }
                const each = rand(2, 9);
                const people = rand(2, 9);
                return {
                    strategyId: 308,
                    prompt: `Repartes ${each * people} cromos en ${people} montones iguales. ¿Cuántos cromos hay en cada montón?`,
                    answer: each,
                    options: shuffle([each, people, each + people]),
                    activityType: 'choice',
                    paso1: `Busca cuántas veces cabe ${people} en ${each * people}.`,
                    paso2: `${each * people} : ${people} = ${each} cromos en cada montón.`
                };
            }
            case 200: {
                const exercise = rememberChallenge(questionNumber);
                return {
                    strategyId: 200,
                    prompt: exercise.prompt,
                    answer: exercise.answer,
                    options: null,
                    paso1: exercise.paso1,
                    paso2: exercise.paso2,
                    visual: exercise.visual,
                    activityType: 'visual'
                };
            }
            default:
                return {
                    strategyId: 301,
                    prompt: 'El dragón cuenta 998 pasos y avanza uno. ¿Por qué número va?',
                    answer: 999,
                    paso1: 'Para contar un paso más, suma 1.',
                    paso2: '998 + 1 = 999.'
                };
        }
    }

    const recentByStrategy = {};
    function exerciseSignature(exercise) {
        return JSON.stringify({
            prompt: String(exercise.prompt || ''),
            answer: String(exercise.answer ?? '')
        });
    }
    function generateByStrategy(strategyId, options = {}) {
        const id = Number(strategyId);
        const recent = Array.isArray(recentByStrategy[id]) ? recentByStrategy[id] : [];
        let selected = null;
        for (let attempt = 0; attempt < 10; attempt += 1) {
            const candidate = generateByStrategyInternal(id, options);
            const signature = exerciseSignature(candidate);
            const repetitions = recent.filter(value => value === signature).length;
            if (recent[recent.length - 1] !== signature && repetitions < 2) {
                selected = candidate;
                break;
            }
        }
        if (!selected) selected = generateByStrategyInternal(id, options);
        recent.push(exerciseSignature(selected));
        recentByStrategy[id] = recent.slice(-40);
        return selected;
    }

    window.DragonApp.GeneratorMath = { generateByStrategy };
})();
