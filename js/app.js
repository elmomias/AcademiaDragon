window.DragonApp = window.DragonApp || {};

document.addEventListener('DOMContentLoaded', () => {
    const Storage = window.DragonApp.Storage;
    const MathGenerator = window.DragonApp.GeneratorMath;
    const LanguageGenerator = window.DragonApp.GeneratorLengua;
    const Story = window.DragonApp.Story;
    const SESSION_LENGTH = 20;
    const THEME_STORAGE_KEY = 'dragon_theme_preference_v1';

    const categories = {
        math: [
            [200, 'La brújula de los números ocultos', 'Sacos con parejas de 10 y saltos en la recta numérica'],
            [1, 'El pacto de las diez gemas', 'Completar parejas que forman 10'],
            [2, 'El sendero de las huellas infinitas', 'Sumar pasando por la decena'],
            [3, 'El espejo gemelo del dragón', 'Dobles y completar unidades'],
            [4, 'El sendero de las huellas infinitas', 'Restar pasando por la decena'],
            [5, 'El espejo gemelo del dragón', 'Dobles más uno (números consecutivos)'],
            [6, 'El sendero de las huellas infinitas', 'Sumar y restar 9'],
            [7, 'El sendero de las huellas infinitas', 'Sumar y restar 11'],
            [8, 'El sendero de las huellas infinitas', 'Complementos hasta 100'],
            [9, 'El sendero de las huellas infinitas', 'Aproximar a la decena'],
            [10, 'La balanza de los guardianes', 'Sumar descomponiendo unidades y decenas'],
            [11, 'La balanza de los guardianes', 'Restar descomponiendo y pasando por la decena'],
            [13, 'La brújula de los números ocultos', 'Series y patrones numéricos'],
            [14, 'La balanza de los guardianes', 'Sumar y restar números de hasta cuatro cifras'],
            [15, 'El círculo de las estrellas mágicas', 'Ángulos rectos y grados'],
            [16, 'La forja de las repeticiones', 'Suma repetida, tablas y multiplicación']
        ],
        lengua: [
            [1, 'La llave secreta de la torre', 'Ortografía C y Qu; ca, co, cu, que, qui'],
            [2, 'La llave secreta de la torre', 'G suave, Gu y Gü: diéresis y sonido de la u'],
            [3, 'El sello real del cronista', 'Mayúsculas y nombres propios'],
            [4, 'El cofre de los ecos y espejos', 'Sinónimos, antónimos y relaciones de significado'],
            [5, 'El pergamino de las voces concordantes', 'Separación silábica, sílaba tónica y palabras agudas, llanas y esdrújulas'],
            [6, 'El pergamino de las voces concordantes', 'Sustantivos: género y número; pronombres personales; artículos, demostrativos y posesivos'],
            [7, 'El pergamino de las voces concordantes', 'Sujeto y predicado; adjetivos y concordancia'],
            [8, 'El pergamino de las voces concordantes', 'Verbos: identificación y tiempos pasado, presente y futuro'],
            [9, 'El pergamino de las voces concordantes', 'Oraciones enunciativas, interrogativas y exclamativas'],
            [10, 'El sello real del cronista', 'Puntos, comas, signos ¿? ¡! y separación de elementos'],
            [11, 'El cofre de los ecos y espejos', 'Familias léxicas, palabras compuestas y derivadas, aumentativos y diminutivos'],
            [12, 'El archivo perdido de la academia', 'Conectores temporales y causales, pronombres y cohesión textual'],
            [13, 'La llave secreta de la torre', 'M antes de B y P; ortografía básica de ha/a'],
            [14, 'La llave secreta de la torre', 'Z, D finales y cambios ortográficos en el plural']
        ]
    };

    const recoveryCategories = {
        math: [
            [101, 'La forja C, D y U', 'Descomposición y valor posicional hasta 999'],
            [102, 'El mapa de las cadencias', 'Series de 2, 5 y 10']
        ],
        lengua: [
            [401, 'Pergamino de pistas', 'Comprensión de textos narrativos, descriptivos, dialogados y expositivos'],
            [402, 'El taller de las palabras', 'Vocabulario, concordancia y modalidad oracional'],
            [403, 'Crónica en cuatro pasos', 'Conectores temporales, puntuación y escritura revisada']
        ]
    };

    const kikoCategories = {
        math: [
            [301, 'Numeración hasta 999', 'Anterior, posterior y centenas, decenas y unidades'],
            [302, 'Comparación y aproximación', 'Signos > y < y decena más cercana'],
            [303, 'Sumas con y sin llevadas', 'Suma por columnas y canjes de decenas'],
            [304, 'Restas con y sin llevadas', 'Resta por columnas y préstamo de decenas'],
            [305, 'Medidas cotidianas', 'Centímetros, metros, litros y kilos'],
            [306, 'Monedas y compras', 'Pagar, calcular totales y recibir vueltas'],
            [307, 'Horas y minutos', 'Conversiones y pasos del tiempo en el reloj'],
            [308, 'Grupos y repartos iguales', 'Suma repetida, multiplicación y repartos']
        ],
        lengua: []
    };

    const elements = {
        app: document.getElementById('app'),
        nameInput: document.getElementById('student-name-input'),
        hubName: document.getElementById('hub-student-name'),
        mysteryUnlockStatus: document.getElementById('mystery-unlock-status'),
        continuationMessage: document.getElementById('continuation-message'),
        continuationPending: document.getElementById('continuation-pending'),
        continuationActions: document.getElementById('continuation-actions'),
        nameLabel: document.getElementById('student-name-label'),
        editName: document.getElementById('btn-edit-name'),
        recoveryBadge: document.getElementById('hub-rec-badge'),
        mathCard: document.getElementById('kiko-math-card'),
        mathCardTitle: document.getElementById('math-card-title'),
        mathCardDescription: document.getElementById('math-card-description'),
        languageCard: document.getElementById('regular-language-card'),
        mysteryCard: document.getElementById('regular-mystery-card'),
        strategyControls: document.getElementById('teacher-strategy-controls'),
        strategyList: document.getElementById('teacher-strategy-list'),
        categoryGrid: document.getElementById('category-grid'),
        categoryTitle: document.getElementById('category-title'),
        categorySubject: document.getElementById('category-subject-label'),
        prompt: document.getElementById('practice-prompt'),
        progress: document.getElementById('practice-progress'),
        practiceCategory: document.getElementById('practice-category'),
        options: document.getElementById('practice-options'),
        answerForm: document.getElementById('answer-form'),
        answerInput: document.getElementById('practice-input'),
        feedback: document.getElementById('practice-feedback'),
        numericKeypad: document.getElementById('numeric-keypad'),
        numericKeypadPanel: document.getElementById('numeric-keypad-panel'),
        numericKeypadToggle: document.getElementById('numeric-keypad-toggle'),
        numericSymbolPanel: document.getElementById('numeric-symbol-panel'),
        numericSymbolToggle: document.querySelector('.numeric-symbol-toggle'),
        practiceAnswerLayout: document.getElementById('practice-answer-layout'),
        helpToggle: document.getElementById('practice-help-toggle'),
        helpCounter: document.getElementById('practice-help-counter'),
        helpPanel: document.getElementById('practice-help-panel'),
        helpContent: document.getElementById('practice-help-content')
    };

    const views = {
        name: document.getElementById('view-name-input'),
        hub: document.getElementById('view-hub'),
        categories: document.getElementById('view-category-select'),
        practice: document.getElementById('view-practice'),
        mystery: document.getElementById('view-mystery'),
        teacher: document.getElementById('view-teacher')
    };

    const state = {
        subject: null,
        categoryId: null,
        categoryName: '',
        exerciseIndex: 0,
        score: 0,
        exercise: null,
        answered: false,
        timer: null,
        mysteryStoryId: 1,
        numericKeypadMinimized: false,
        sessionLength: SESSION_LENGTH,
        helpConsultations: 0,
        helpOpen: false,
        seenExerciseSignatures: [],
        roundingSelection: null
    };

    function getSavedTheme() {
        try {
            return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
        } catch (error) {
            return 'light';
        }
    }

    function applyTheme(theme) {
        const isDark = theme === 'dark';
        document.documentElement.dataset.theme = isDark ? 'dark' : 'light';

        const toggle = document.getElementById('theme-toggle');
        const label = document.getElementById('theme-toggle-label');
        if (toggle) {
            toggle.setAttribute('aria-checked', String(isDark));
            toggle.setAttribute('aria-label', isDark ? 'Activar modo claro' : 'Activar modo oscuro');
            toggle.title = isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
            toggle.classList.toggle('is-dark', isDark);
            const icon = toggle.querySelector('.theme-toggle-icon');
            if (icon) icon.textContent = isDark ? '🌙' : '☀️';
        }
        if (label) label.textContent = isDark ? 'Oscuro' : 'Claro';
    }

    function toggleTheme() {
        const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
        try {
            localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        } catch (error) {
            // La interfaz sigue funcionando aunque el navegador bloquee localStorage.
        }
    }

    function setTheme(theme) {
        elements.app.className = `theme-${theme}`;
    }

    function showView(name, theme = 'neutral') {
        clearTimeout(state.timer);
        Object.entries(views).forEach(([key, view]) => {
            view.hidden = key !== name;
        });
        if (name !== 'practice') {
            setNumericKeypadVisible(false);
        }
        const headerHome = document.getElementById('btn-header-home');
        if (headerHome) {
            if (name === 'hub') {
                headerHome.setAttribute('aria-current', 'page');
            } else {
                headerHome.removeAttribute('aria-current');
            }
        }
        setTheme(theme);
    }

    function goHome() {
        clearTimeout(state.timer);
        state.exercise = null;
        state.answered = false;
        closeHelpPanel();
        setNumericKeypadVisible(false);
        elements.answerInput.value = '';
        if (!elements.feedback.hidden) elements.feedback.hidden = true;
        const data = Storage.getData();
        renderIdentity();
        showView(data.name ? 'hub' : 'name');
    }

    function renderIdentity() {
        const data = Storage.getData();
        const unlock = Storage.getStoryUnlockStatus(data);
        const hasName = Boolean(data.name);
        elements.hubName.textContent = data.name;
        elements.nameLabel.textContent = data.name;
        elements.nameLabel.hidden = !hasName;
        elements.editName.hidden = !hasName;
        elements.recoveryBadge.hidden = !data.modoRecuperacion;
        elements.recoveryBadge.textContent = 'Refuerzo 2º activo';
        document.body.classList.toggle('focused-itinerary', data.modoKiko);
        elements.languageCard.hidden = data.modoKiko;
        elements.mysteryCard.hidden = data.modoKiko;
        elements.mathCardTitle.textContent = data.modoKiko
            ? 'Práctica de Matemáticas'
            : 'Dragón Matemático';
        elements.mathCardDescription.textContent = data.modoKiko
            ? 'Números, cálculo y resolución de problemas'
            : 'Cálculo mental y estrategias numéricas';
        const openChapterCount = Story.getChapters().filter(chapter =>
            isChapterOpen(chapter.id, data)
        ).length;
        elements.mysteryUnlockStatus.textContent =
            `${openChapterCount} de 4 capítulos abierto${openChapterCount === 1 ? '' : 's'}. El primero está disponible desde el inicio.`;
        renderContinuationPanel(data, unlock);
    }

    function availableCategoriesFor(data, subject) {
        if (data.modoKiko) {
            return (kikoCategories[subject] || []).filter(([id]) =>
                subject !== 'math' || Storage.isStrategyActive('kiko', id)
            );
        }
        const list = data.modoRecuperacion
            ? recoveryCategories[subject]
            : categories[subject];
        if (subject === 'lengua') {
            const itinerary = data.modoRecuperacion ? 'language2' : 'language3';
            return list.filter(([id]) => Storage.isStrategyActive(itinerary, id));
        }
        const itinerary = data.modoRecuperacion ? 'math2' : 'math3';
        return list.filter(([id]) => Storage.isStrategyActive(itinerary, id));
    }

    function activeSessions(data) {
        return data.modoKiko ? (data.sesionesKiko || []) : (data.sesiones || []);
    }

    function activeCompletedActivities(data) {
        return data.modoKiko
            ? (data.actividadesCompletadasKiko || [])
            : (data.actividadesCompletadas || []);
    }

    function pendingActivities(data) {
        const completed = new Set(activeCompletedActivities(data).map(activity =>
            `${activity.subject}:${Number(activity.strategyId)}`
        ));
        const available = new Map();

        ['math', 'lengua'].forEach(subject => {
            availableCategoriesFor(data, subject).forEach(([id, title, description]) => {
                available.set(`${subject}:${Number(id)}`, {
                    subject,
                    id: Number(id),
                    title,
                    description
                });
            });
        });

        const pending = new Map();
        activeSessions(data).forEach(session => {
            const key = `${session.subject}:${Number(session.strategyId)}`;
            if (!available.has(key) || completed.has(key)) return;
            const item = available.get(key);
            const timestamp = Date.parse(session.fecha) || 0;
            if (!pending.has(key) || timestamp > pending.get(key).timestamp) {
                pending.set(key, { ...item, timestamp });
            }
        });

        return [...pending.values()].sort((a, b) => b.timestamp - a.timestamp);
    }

    function nextSuggestedActivity(data) {
        const pending = pendingActivities(data);
        if (pending.length) return pending[0];

        const passed = data.modoKiko
            ? new Set(activeCompletedActivities(data)
                .filter(activity => activity.superada)
                .map(activity => `${activity.subject}:${Number(activity.strategyId)}`))
            : new Set(Storage.getMasteredStrategies(data).map(item =>
                `${item.subject}:${Number(item.strategyId)}`
            ));
        const subjectOrder = ['math', 'lengua'];

        for (const subject of subjectOrder) {
            const candidate = availableCategoriesFor(data, subject).find(([id]) =>
                !passed.has(`${subject}:${Number(id)}`)
            );
            if (candidate) {
                return {
                    subject,
                    id: Number(candidate[0]),
                    title: candidate[1],
                    description: candidate[2]
                };
            }
        }
        return null;
    }

    function createContinuationButton(activity, label) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'action-btn primary continuation-button';
        button.textContent = label;
        button.addEventListener('click', () => {
            state.subject = activity.subject;
            startSession(activity.id, activity.title);
        });
        return button;
    }

    function renderContinuationPanel(data, unlock) {
        const pending = pendingActivities(data);
        const suggestion = nextSuggestedActivity(data);
        elements.continuationActions.replaceChildren();
        elements.continuationPending.replaceChildren();

        if (data.modoKiko) {
            const visibleCount = availableCategoriesFor(data, 'math').length;
            elements.continuationMessage.textContent =
                visibleCount
                    ? `Tienes ${visibleCount} ${visibleCount === 1 ? 'actividad disponible' : 'actividades disponibles'}. Puedes continuar con tu siguiente propuesta cuando quieras.`
                    : 'Todavía no hay actividades disponibles. El profesor puede preparar la siguiente propuesta desde su panel.';
        } else {
            const openChapterCount = Story.getChapters().filter(chapter =>
                isChapterOpen(chapter.id, data)
            ).length;
            elements.continuationMessage.textContent =
                `Crónicas de la Antigua Bañeza: tienes ${openChapterCount} de 4 capítulos abiertos. El primer capítulo ya se puede leer.`;
            const mysteryButton = document.createElement('button');
            mysteryButton.type = 'button';
            mysteryButton.className = 'action-btn mystery-action continuation-button';
            mysteryButton.textContent = 'Continuar la crónica';
            mysteryButton.addEventListener('click', openMystery);
            elements.continuationActions.appendChild(mysteryButton);
        }

        if (suggestion) {
            elements.continuationActions.appendChild(createContinuationButton(
                suggestion,
                pending.length ? 'Retomar propuesta' : 'Probar una actividad'
            ));
        }

        if (pending.length) {
            const intro = document.createElement('p');
            intro.textContent = `También puedes retomar ${pending.length === 1 ? 'esta actividad empezada' : 'estas actividades empezadas'}:`;
            elements.continuationPending.appendChild(intro);

            pending.slice(0, 3).forEach(activity => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'continuation-link';
                button.textContent = activity.title;
                button.addEventListener('click', () => {
                    state.subject = activity.subject;
                    startSession(activity.id, activity.title);
                });
                elements.continuationPending.appendChild(button);
            });
        }
        elements.continuationPending.hidden = pending.length === 0;
    }

    function start() {
        renderIdentity();
        showView(Storage.getData().name ? 'hub' : 'name');
    }

    function openSubject(subject) {
        if (Storage.getData().modoKiko && subject !== 'math') {
            subject = 'math';
        }
        if (subject === 'mystery') {
            openMystery();
            return;
        }
        state.subject = subject;
        state.categoryId = null;
        renderCategories();
        showView('categories', subject);
    }

    function renderCategories() {
        const subject = state.subject;
        const data = Storage.getData();
        const list = availableCategoriesFor(data, subject);
        const subjectName = data.modoKiko
            ? 'Matemáticas'
            : subject === 'math' ? 'Dragón Matemático' : 'Dragón de Lengua';
        elements.categoryTitle.textContent = subjectName;
        elements.categorySubject.textContent = data.modoKiko
            ? 'Práctica'
            : subject === 'math' ? 'Matemáticas' : 'Lengua';
        elements.categoryGrid.replaceChildren();

        if (!list.length) {
            const empty = document.createElement('p');
            empty.className = 'category-empty-message';
            empty.textContent = 'Todavía no hay actividades preparadas. El profesor puede activar la siguiente desde su panel.';
            elements.categoryGrid.appendChild(empty);
            return;
        }

        list.forEach(([id, title, description]) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'category-btn';
            if (id === 200) {
                button.className += ' remember-category';
            }

            const level = getActivityLevel(id);
            if (level) {
                button.classList.add(`category-level-${level.level}`);
                button.setAttribute(
                    'aria-label',
                    `${title}. Realizada. ${level.source === 'mejor' ? 'Mejor' : 'Nivel'}: ${level.percentage} por ciento`
                );

                const resultBadge = document.createElement('span');
                resultBadge.className = 'activity-result-badge';
                resultBadge.innerHTML = `<span aria-hidden="true">✓</span><span>${level.source === 'mejor' ? 'Mejor' : 'Nivel'} ${level.percentage}%</span>`;
                button.appendChild(resultBadge);
            }

            const strong = document.createElement('strong');
            strong.textContent = title;
            const small = document.createElement('small');
            small.textContent = description;
            button.append(strong, small);
            button.addEventListener('click', () => startSession(id, title));
            elements.categoryGrid.appendChild(button);
        });
    }

    function startSession(categoryId, categoryName) {
        state.categoryId = categoryId;
        state.categoryName = categoryName;
        state.exerciseIndex = 0;
        state.score = 0;
        state.sessionLength = categoryId === 200 ? 10 : SESSION_LENGTH;
        state.exercise = null;
        state.seenExerciseSignatures = [];
        state.completionRecorded = false;
        state.helpConsultations = 0;
        state.helpOpen = false;
        showView('practice', state.subject);
        nextExercise();
    }

    function nextExercise() {
        clearTimeout(state.timer);
        if (state.exerciseIndex >= state.sessionLength) {
            finishSession();
            return;
        }
        state.exerciseIndex += 1;
        state.answered = false;
        state.exercise = selectFreshExercise();
        renderExercise();
    }

    function exerciseSignature(exercise) {
        return JSON.stringify({
            prompt: String(exercise && exercise.prompt || ''),
            answer: String(exercise && exercise.answer != null ? exercise.answer : '')
        });
    }

    function selectFreshExercise() {
        const data = Storage.getData();
        const options = {
            questionNumber: state.exerciseIndex,
            recovery2: data.modoRecuperacion,
            modoKiko: data.modoKiko
        };
        const priorSignatures = new Set(Storage.getRecentExercises(state.subject, state.categoryId));
        let selected = null;
        let selectedSignature = '';

        for (let attempt = 0; attempt < 12; attempt += 1) {
            const candidate = state.subject === 'math'
                ? MathGenerator.generateByStrategy(state.categoryId, options)
                : LanguageGenerator.generateByStrategy(state.categoryId, options);
            const signature = exerciseSignature(candidate);
            const inSession = state.seenExerciseSignatures.filter(value => value === signature).length;
            const priorSeen = priorSignatures.has(signature);
            const consecutive = state.seenExerciseSignatures[state.seenExerciseSignatures.length - 1] === signature;

            if (!consecutive && inSession < 2 && !priorSeen) {
                selected = candidate;
                selectedSignature = signature;
                break;
            }
            if (!selected && !consecutive && inSession < 3) {
                selected = candidate;
                selectedSignature = signature;
            }
        }

        if (!selected) {
            selected = state.subject === 'math'
                ? MathGenerator.generateByStrategy(state.categoryId, options)
                : LanguageGenerator.generateByStrategy(state.categoryId, options);
            selectedSignature = exerciseSignature(selected);
        }
        state.seenExerciseSignatures.push(selectedSignature);
        Storage.recordRecentExercise(state.subject, state.categoryId, selected);
        return selected;
    }

    function normalizeAnswer(value) {
        return String(value)
            .trim()
            .toLocaleLowerCase('es')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/,/g, '.')
            .replace(/[¿?¡!;:]+/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function getActivityLevel(categoryId) {
        const data = Storage.getData();
        const subject = state.subject;
        const progressMap = data.modoKiko && subject === 'math'
            ? data.progresoKiko
            : subject === 'lengua' ? data.progresoLengua : data.progresoMath;
        const record = progressMap[String(categoryId)];
        const completed = activeCompletedActivities(data)
            .filter(activity =>
                activity.subject === (subject === 'lengua' ? 'lengua' : 'math')
                && Number(activity.strategyId) === Number(categoryId)
            );

        if (!record && !completed.length) {
            return null;
        }

        if (!completed.length && record && (Number(record.intentos) || 0) <= 0) {
            return null;
        }

        let percentage = 0;
        let source = 'actividad';

        if (completed.length) {
            percentage = completed.reduce((best, activity) => {
                const total = Math.max(1, Number(activity.total) || 1);
                const score = Math.max(0, Math.min(total, Number(activity.score) || 0));
                return Math.max(best, Math.round((score / total) * 100));
            }, 0);
            source = 'mejor';
        } else if (record) {
            const attempts = Math.max(0, Number(record.intentos) || 0);
            const correct = Math.max(0, Number(record.aciertos) || 0);
            percentage = attempts > 0
                ? Math.round((correct / attempts) * 100)
                : Math.max(0, Math.min(100, Number(record.dominio) || 0));
            source = 'progreso';
        }

        const safePercentage = Math.max(0, Math.min(100, Number(percentage) || 0));
        if (safePercentage >= 75) return { level: 'achieved', percentage: safePercentage, source };
        if (safePercentage >= 50) return { level: 'intermediate', percentage: safePercentage, source };
        return { level: 'reinforce', percentage: safePercentage, source };
    }

    function isNumericOpenAnswer(exercise) {
        if (state.subject !== 'math' || !exercise) return false;
        if (Array.isArray(exercise.options) && exercise.options.length > 0) return false;
        return !['drag', 'place-number', 'order', 'match'].includes(exercise.activityType);
    }

    function setNumericKeypadVisible(visible) {
        elements.numericKeypad.hidden = !visible;
        elements.practiceAnswerLayout.classList.toggle('numeric-keypad-active', visible);
        if (!visible) {
            elements.numericSymbolPanel.hidden = true;
            elements.numericSymbolToggle.setAttribute('aria-expanded', 'false');
            return;
        }
        elements.numericKeypad.classList.toggle('minimized', state.numericKeypadMinimized);
        elements.numericKeypadToggle.textContent = state.numericKeypadMinimized ? 'Mostrar' : 'Minimizar';
        elements.numericKeypadToggle.setAttribute('aria-expanded', String(!state.numericKeypadMinimized));
        if (state.numericKeypadMinimized) {
            elements.numericSymbolPanel.hidden = true;
            elements.numericSymbolToggle.setAttribute('aria-expanded', 'false');
        }
    }

    function insertNumericText(text) {
        if (elements.answerInput.disabled) return;
        const input = elements.answerInput;
        const start = input.selectionStart ?? input.value.length;
        const end = input.selectionEnd ?? input.value.length;
        input.value = `${input.value.slice(0, start)}${text}${input.value.slice(end)}`;
        const cursor = start + text.length;
        input.setSelectionRange(cursor, cursor);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.focus();
    }

    function handleNumericKeypadAction(action) {
        if (elements.answerInput.disabled) return;
        if (action === 'clear') {
            elements.answerInput.value = '';
            elements.answerInput.dispatchEvent(new Event('input', { bubbles: true }));
        } else if (action === 'backspace') {
            const input = elements.answerInput;
            const start = input.selectionStart ?? input.value.length;
            const end = input.selectionEnd ?? input.value.length;
            if (start !== end) {
                input.value = `${input.value.slice(0, start)}${input.value.slice(end)}`;
                input.setSelectionRange(start, start);
            } else if (start > 0) {
                input.value = `${input.value.slice(0, start - 1)}${input.value.slice(end)}`;
                input.setSelectionRange(start - 1, start - 1);
            }
            input.dispatchEvent(new Event('input', { bubbles: true }));
        } else if (action === 'symbols') {
            const isOpen = !elements.numericSymbolPanel.hidden;
            elements.numericSymbolPanel.hidden = isOpen;
            elements.numericSymbolToggle.setAttribute('aria-expanded', String(!isOpen));
        } else if (action === 'confirm') {
            elements.answerForm.requestSubmit();
        }
        elements.answerInput.focus();
    }

    function lockAnswers(locked) {
        elements.answerInput.disabled = locked;
        elements.answerForm.querySelector('button').disabled = locked;
        elements.options.querySelectorAll('button').forEach(button => {
            button.disabled = locked;
        });
        elements.numericKeypadPanel.querySelectorAll('button').forEach(button => {
            button.disabled = locked;
        });
    }

    function remainingHelpUses() {
        return Math.max(0, 3 - state.helpConsultations);
    }

    function updateHelpCounter() {
        const remaining = remainingHelpUses();
        elements.helpCounter.textContent =
            `Oportunidades de ayuda: ${remaining}/3`;
        elements.helpToggle.setAttribute(
            'aria-label',
            `Consejo del pergamino. ${remaining} de 3 oportunidades restantes`
        );
    }

    function closeHelpPanel() {
        state.helpOpen = false;
        elements.helpPanel.hidden = true;
        elements.helpToggle.setAttribute('aria-expanded', 'false');
    }

    function getActivityHelpConsultation(exercise) {
        if (state.helpConsultations === 1) {
            return `Primera pista del pergamino: ${exercise.paso1 || 'Lee con calma el enunciado y subraya los datos más importantes.'}`;
        }
        if (state.helpConsultations === 2) {
            return `Segunda pista del pergamino: ${exercise.paso2 || 'Revisa qué operación o regla te puede ayudar y hazlo paso a paso.'}`;
        }
        return '🔔 Has agotado las 3 consultas mágicas de este pergamino. ¡Pon toda tu atención, inténtalo con ingenio o avisa al profe para que te lo explique!';
    }

    function consultActivityHelp() {
        if (state.helpOpen) {
            closeHelpPanel();
            return;
        }

        if (state.helpConsultations >= 3) {
            elements.helpContent.textContent =
                '🔔 Has agotado las 3 consultas mágicas de este pergamino. ¡Pon toda tu atención, inténtalo con ingenio o avisa al profe para que te lo explique!';
        } else {
            state.helpConsultations += 1;
            elements.helpContent.textContent =
                getActivityHelpConsultation(state.exercise);
        }

        updateHelpCounter();
        state.helpOpen = true;
        elements.helpPanel.hidden = false;
        elements.helpToggle.setAttribute('aria-expanded', 'true');
    }

    function renderExercisePrompt(exercise) {
        elements.prompt.replaceChildren();

        const title = document.createElement('div');
        title.className = 'visual-prompt-title';
        title.textContent = exercise.prompt;
        elements.prompt.appendChild(title);

        if (!exercise.visual) return;

        if (exercise.visual.type === 'rounding-line') {
            elements.prompt.appendChild(renderRoundingScale(exercise));
            return;
        }

        if (exercise.visual.type === 'sacks') {
            const sacks = document.createElement('div');
            sacks.className = 'sacks-visual';
            sacks.setAttribute('aria-label', `Sacos con ${exercise.visual.values.join(', ')} piedras`);
            exercise.visual.values.forEach((value, index) => {
                const sack = document.createElement('div');
                sack.className = 'dragon-sack';
                sack.setAttribute('aria-label', `Saco ${index + 1}: ${value}`);

                const stones = document.createElement('span');
                stones.className = 'sack-stones';
                stones.textContent = String(value);
                sack.appendChild(stones);
                sacks.appendChild(sack);
            });
            elements.prompt.appendChild(sacks);
            return;
        }

        if (exercise.visual.type === 'number-line') {
            const line = document.createElement('div');
            line.className = 'number-line-visual';
            if (Array.isArray(exercise.visual.ticks)) {
                line.classList.add('scale');
                line.setAttribute('aria-label', `Recta numérica con un hueco para completar; marca de referencia ${exercise.visual.marker ?? ''}`);
                exercise.visual.ticks.forEach(value => {
                    const tick = document.createElement('div');
                    tick.className = value === null
                        ? 'number-line-node finish scale-target'
                        : 'number-line-node scale-tick';
                    tick.textContent = value === null ? '?' : String(value);
                    if (value === null) tick.dataset.placementTarget = 'true';
                    line.appendChild(tick);
                });
                if (exercise.visual.marker !== undefined) {
                    const marker = document.createElement('div');
                    marker.className = 'scale-marker';
                    marker.textContent = `▼ ${exercise.visual.marker}`;
                    line.insertBefore(marker, line.children[Math.max(1, Math.floor(line.children.length / 2))]);
                }
                elements.prompt.appendChild(line);
                return;
            }
            line.setAttribute(
                'aria-label',
                `Recta numérica desde ${exercise.visual.start} con saltos ${exercise.visual.jumps.join(', ')}`
            );

            const start = document.createElement('div');
            start.className = 'number-line-node start';
            start.textContent = String(exercise.visual.start);
            line.appendChild(start);

            exercise.visual.jumps.forEach(jump => {
                const step = document.createElement('div');
                step.className = 'number-line-jump';
                step.innerHTML = `<span>+${jump}</span><span class=\"number-line-arrow\" aria-hidden=\"true\">→</span>`;
                line.appendChild(step);
            });

            const finish = document.createElement('div');
            finish.className = 'number-line-node finish';
            finish.textContent = '?';
            line.appendChild(finish);
            elements.prompt.appendChild(line);
        }
    }

    function roundingPosition(value, visual) {
        return Math.max(0, Math.min(100, ((value - visual.min) / (visual.max - visual.min)) * 100));
    }

    function selectRoundingDestination(value) {
        state.roundingSelection = Number(value);
        elements.prompt.querySelectorAll('.rounding-endpoint').forEach(endpoint => {
            const selected = Number(endpoint.dataset.value) === state.roundingSelection;
            endpoint.classList.toggle('selected', selected);
            endpoint.setAttribute('aria-pressed', String(selected));
        });
        const confirm = elements.options.querySelector('.rounding-confirm');
        if (confirm) confirm.disabled = state.roundingSelection === null;
    }

    function renderRoundingScale(exercise) {
        const visual = exercise.visual;
        const scale = document.createElement('div');
        scale.className = 'rounding-scale';
        scale.setAttribute(
            'aria-label',
            `Recta del ${visual.min} al ${visual.max}, graduada de ${visual.step} en ${visual.step}. El número ${visual.marker} está señalado.`
        );

        const rail = document.createElement('div');
        rail.className = 'rounding-rail';

        for (let value = visual.min; value <= visual.max; value += visual.step) {
            const tick = document.createElement(value === visual.min || value === visual.max ? 'button' : 'span');
            const endpoint = value === visual.min || value === visual.max;
            tick.className = `rounding-tick${endpoint ? ' rounding-endpoint' : ''}`;
            tick.style.left = `${roundingPosition(value, visual)}%`;
            tick.dataset.value = String(value);
            tick.innerHTML = `<span class=\"rounding-tick-mark\" aria-hidden=\"true\"></span><span class=\"rounding-tick-label\">${value}</span>`;
            if (endpoint) {
                tick.type = 'button';
                tick.setAttribute('aria-label', `Elegir ${value}`);
                tick.setAttribute('aria-pressed', 'false');
                tick.addEventListener('click', () => selectRoundingDestination(value));
                tick.addEventListener('dragover', event => event.preventDefault());
                tick.addEventListener('drop', event => {
                    event.preventDefault();
                    selectRoundingDestination(value);
                });
            }
            rail.appendChild(tick);
        }

        const pin = document.createElement('div');
        pin.className = 'rounding-pin';
        pin.style.left = `${roundingPosition(visual.marker, visual)}%`;
        pin.draggable = true;
        pin.tabIndex = 0;
        pin.setAttribute('role', 'img');
        pin.setAttribute(
            'aria-label',
            `${visual.marker}, situado al ${Math.round(roundingPosition(visual.marker, visual))} por ciento de la escala`
        );
        pin.innerHTML = `<span class=\"rounding-pin-value\">${visual.marker}</span><span class=\"rounding-pin-head\" aria-hidden=\"true\"></span>`;
        pin.addEventListener('dragstart', event => {
            event.dataTransfer.setData('text/plain', String(visual.marker));
        });
        pin.addEventListener('pointerdown', () => {
            document.addEventListener('pointerup', event => {
                const released = document.elementFromPoint(event.clientX, event.clientY);
                const endpoint = released && released.closest('.rounding-endpoint');
                if (endpoint) selectRoundingDestination(endpoint.dataset.value);
            }, { once: true });
        });
        rail.appendChild(pin);
        scale.appendChild(rail);

        const help = document.createElement('p');
        help.className = 'rounding-scale-help';
        help.textContent = 'Pulsa un extremo o arrastra el marcador hasta el valor que consideres más cercano.';
        scale.appendChild(help);
        return scale;
    }

    function renderRoundingControls() {
        const confirm = document.createElement('button');
        confirm.type = 'button';
        confirm.className = 'action-btn primary visual-confirm rounding-confirm';
        confirm.textContent = 'Comprobar aproximación';
        confirm.disabled = state.roundingSelection === null;
        confirm.addEventListener('click', () => checkAnswer(state.roundingSelection));
        return confirm;
    }

    function showRoundingJump(exercise) {
        if (exercise.activityType !== 'rounding-line' || !exercise.visual) return;
        const visual = exercise.visual;
        const scale = elements.prompt.querySelector('.rounding-scale');
        if (!scale) return;
        const from = roundingPosition(visual.marker, visual);
        const to = roundingPosition(Number(exercise.answer), visual);
        const jump = document.createElement('div');
        jump.className = `rounding-jump ${to < from ? 'to-left' : 'to-right'}`;
        jump.style.left = `${Math.min(from, to)}%`;
        jump.style.width = `${Math.abs(to - from)}%`;
        jump.setAttribute('aria-hidden', 'true');
        scale.appendChild(jump);
        scale.querySelector('.rounding-rail').classList.add('resolved');
    }

    function renderPlaceNumber(exercise) {
        const workspace = document.createElement('div');
        workspace.className = 'visual-choice-workspace';
        const cards = document.createElement('div');
        cards.className = 'number-card-bank';
        let selected = '';
        let pointerValue = '';
        const target = elements.prompt.querySelector('[data-placement-target="true"]');
        let confirm;

        const selectCard = value => {
            selected = String(value);
            cards.querySelectorAll('button').forEach(button => {
                button.classList.toggle('selected', button.dataset.value === selected);
            });
            if (target) target.textContent = selected;
            if (confirm) confirm.disabled = !selected;
        };

        exercise.options.forEach(value => {
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'number-card';
            card.dataset.value = String(value);
            card.draggable = true;
            card.textContent = String(value);
            card.setAttribute('aria-label', `Colocar ${value} en el hueco`);
            card.addEventListener('click', () => selectCard(value));
            card.addEventListener('pointerdown', () => {
                pointerValue = String(value);
                document.addEventListener('pointerup', event => {
                    if (!pointerValue) return;
                    const releaseTarget = document.elementFromPoint(event.clientX, event.clientY);
                    if (releaseTarget && releaseTarget.closest('[data-placement-target="true"]')) {
                        selectCard(pointerValue);
                    }
                    pointerValue = '';
                }, { once: true });
            });
            card.addEventListener('dragstart', event => {
                event.dataTransfer.setData('text/plain', String(value));
            });
            cards.appendChild(card);
        });

        if (target) {
            target.classList.add('drop-enabled');
            target.tabIndex = 0;
            target.addEventListener('dragover', event => {
                event.preventDefault();
                target.classList.add('drag-over');
            });
            target.addEventListener('dragleave', () => target.classList.remove('drag-over'));
            target.addEventListener('drop', event => {
                event.preventDefault();
                target.classList.remove('drag-over');
                selectCard(event.dataTransfer.getData('text/plain'));
            });
            target.addEventListener('keydown', event => {
                if ((event.key === 'Enter' || event.key === ' ') && selected) {
                    event.preventDefault();
                    target.textContent = selected;
                }
            });
        }

        confirm = document.createElement('button');
        confirm.type = 'button';
        confirm.className = 'action-btn primary visual-confirm';
        confirm.textContent = 'Comprobar colocación';
        confirm.disabled = true;
        confirm.addEventListener('click', () => checkAnswer(selected));
        cards.addEventListener('click', () => {
            confirm.disabled = !selected;
        });
        cards.addEventListener('keydown', () => {
            confirm.disabled = !selected;
        });
        workspace.append(cards, confirm);
        return workspace;
    }

    function renderOrder(exercise) {
        const workspace = document.createElement('div');
        workspace.className = 'order-workspace';
        const list = document.createElement('div');
        list.className = 'order-card-list';
        list.setAttribute('role', 'list');
        list.setAttribute('aria-label', 'Tarjetas para ordenar de menor a mayor');
        let selectedIndex = -1;
        let pointerIndex = -1;

        const values = exercise.options.map(String);
        const renderCards = () => {
            list.replaceChildren();
            values.forEach((value, index) => {
                const card = document.createElement('button');
                card.type = 'button';
                card.className = 'number-card order-card';
                card.classList.toggle('selected', selectedIndex === index);
                card.draggable = true;
                card.dataset.index = String(index);
                card.innerHTML = `<span>${index + 1}</span><strong>${escapeHtml(value)}</strong>`;
                card.setAttribute('aria-label', `${value}, posición ${index + 1}. Selecciona para intercambiar o usa las flechas.`);
                card.addEventListener('click', () => {
                    if (selectedIndex < 0) selectedIndex = index;
                    else if (selectedIndex === index) selectedIndex = -1;
                    else {
                        [values[selectedIndex], values[index]] = [values[index], values[selectedIndex]];
                        selectedIndex = -1;
                    }
                    renderCards();
                });
                card.addEventListener('dragstart', event => {
                    event.dataTransfer.setData('text/plain', String(index));
                });
                card.addEventListener('pointerdown', () => {
                    pointerIndex = index;
                    document.addEventListener('pointerup', event => {
                        if (pointerIndex < 0) return;
                        const releaseTarget = document.elementFromPoint(event.clientX, event.clientY);
                        const releasedCard = releaseTarget && releaseTarget.closest('.order-card');
                        if (releasedCard && Number(releasedCard.dataset.index) !== pointerIndex) {
                            const targetIndex = Number(releasedCard.dataset.index);
                            [values[pointerIndex], values[targetIndex]] = [values[targetIndex], values[pointerIndex]];
                            selectedIndex = -1;
                            renderCards();
                        }
                        pointerIndex = -1;
                    }, { once: true });
                });
                card.addEventListener('dragover', event => event.preventDefault());
                card.addEventListener('drop', event => {
                    event.preventDefault();
                    const from = Number(event.dataTransfer.getData('text/plain'));
                    if (Number.isInteger(from) && from !== index) {
                        [values[from], values[index]] = [values[index], values[from]];
                        selectedIndex = -1;
                        renderCards();
                    }
                });
                card.addEventListener('keydown', event => {
                    const delta = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1
                        : event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : 0;
                    if (!delta) return;
                    event.preventDefault();
                    const next = Math.min(values.length - 1, Math.max(0, index + delta));
                    [values[index], values[next]] = [values[next], values[index]];
                    renderCards();
                    list.children[next].focus();
                });
                list.appendChild(card);
            });
        };

        const confirm = document.createElement('button');
        confirm.type = 'button';
        confirm.className = 'action-btn primary visual-confirm';
        confirm.textContent = 'Comprobar orden';
        confirm.addEventListener('click', () => checkAnswer(values.join(' ')));
        renderCards();
        workspace.append(list, confirm);
        return workspace;
    }

    function renderMatch(exercise) {
        const pairs = exercise.visual.pairs;
        const workspace = document.createElement('div');
        workspace.className = 'match-workspace';
        const leftColumn = document.createElement('div');
        const rightColumn = document.createElement('div');
        leftColumn.className = 'match-column';
        rightColumn.className = 'match-column';
        const selected = { left: '' };
        const matches = new Map();
        const rightValues = [...pairs.map(pair => pair.right)]
            .sort(() => Math.random() - 0.5);

        const update = () => {
            workspace.querySelectorAll('[data-left]').forEach(button => {
                button.classList.toggle('selected', button.dataset.left === selected.left);
                button.classList.toggle('matched', matches.has(button.dataset.left));
            });
            workspace.querySelectorAll('[data-right]').forEach(button => {
                const isMatched = [...matches.values()].includes(button.dataset.right);
                button.classList.toggle('matched', isMatched);
                button.disabled = isMatched;
            });
            confirm.disabled = matches.size !== pairs.length;
        };

        const connect = (left, right) => {
            const previous = [...matches.entries()].find(([, value]) => value === right);
            if (previous) matches.delete(previous[0]);
            matches.set(left, right);
            selected.left = '';
            update();
        };

        pairs.forEach(pair => {
            const left = document.createElement('button');
            left.type = 'button';
            left.className = 'match-card';
            left.dataset.left = pair.left;
            left.draggable = true;
            left.textContent = pair.left;
            left.addEventListener('click', () => {
                selected.left = pair.left;
                update();
            });
            left.addEventListener('dragstart', event => {
                selected.left = pair.left;
                event.dataTransfer.setData('text/plain', pair.left);
            });
            leftColumn.appendChild(left);
        });
        rightValues.forEach(value => {
            const right = document.createElement('button');
            right.type = 'button';
            right.className = 'match-card';
            right.dataset.right = value;
            right.textContent = value;
            right.addEventListener('click', () => {
                if (selected.left) connect(selected.left, value);
            });
            right.addEventListener('dragover', event => event.preventDefault());
            right.addEventListener('drop', event => {
                event.preventDefault();
                const left = event.dataTransfer.getData('text/plain');
                if (left) connect(left, value);
            });
            rightColumn.appendChild(right);
        });

        const confirm = document.createElement('button');
        confirm.type = 'button';
        confirm.className = 'action-btn primary visual-confirm';
        confirm.textContent = 'Comprobar uniones';
        confirm.disabled = true;
        confirm.addEventListener('click', () => {
            const answer = pairs.map(pair => `${pair.left}|${matches.get(pair.left)}`).join(';');
            checkAnswer(answer);
        });
        workspace.append(leftColumn, rightColumn, confirm);
        update();
        return workspace;
    }

    function renderExercise() {
        const exercise = state.exercise;
        closeHelpPanel();
        updateHelpCounter();
        elements.progress.textContent = `Ejercicio ${state.exerciseIndex} de ${state.sessionLength}`;
        elements.practiceCategory.textContent = state.categoryName;
        renderExercisePrompt(exercise);
        elements.feedback.hidden = true;
        elements.feedback.className = 'feedback-box';
        elements.options.replaceChildren();
        elements.answerInput.value = '';
        state.roundingSelection = null;

        const hasOptions = Array.isArray(exercise.options) && exercise.options.length > 0;
        elements.options.hidden = !hasOptions;
        elements.answerForm.hidden = hasOptions;
        setNumericKeypadVisible(isNumericOpenAnswer(exercise));
        if (exercise.activityType === 'rounding-line') {
            elements.options.hidden = false;
            elements.answerForm.hidden = true;
            elements.options.className = 'interactive-visual-options';
            elements.options.appendChild(renderRoundingControls());
        } else if (exercise.activityType === 'place-number') {
            elements.options.hidden = false;
            elements.answerForm.hidden = true;
            elements.options.className = 'interactive-visual-options';
            elements.options.appendChild(renderPlaceNumber(exercise));
        } else if (exercise.activityType === 'order') {
            elements.options.hidden = false;
            elements.answerForm.hidden = true;
            elements.options.className = 'interactive-visual-options';
            elements.options.appendChild(renderOrder(exercise));
        } else if (exercise.activityType === 'match') {
            elements.options.hidden = false;
            elements.answerForm.hidden = true;
            elements.options.className = 'interactive-visual-options';
            elements.options.appendChild(renderMatch(exercise));
        } else if (exercise.activityType === 'drag') {
            elements.options.className = 'drag-workspace';

            const dropZone = document.createElement('button');
            dropZone.type = 'button';
            dropZone.className = 'drag-drop-zone';
            dropZone.textContent = 'Arrastra aquí la respuesta';
            dropZone.addEventListener('dragover', event => {
                event.preventDefault();
                dropZone.classList.add('drag-over');
            });
            dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
            dropZone.addEventListener('drop', event => {
                event.preventDefault();
                dropZone.classList.remove('drag-over');
                const value = event.dataTransfer.getData('text/plain');
                if (value) {
                    dropZone.textContent = value;
                    checkAnswer(value);
                }
            });
            elements.options.appendChild(dropZone);

            const wordBank = document.createElement('div');
            wordBank.className = 'drag-word-bank';
            exercise.options.forEach(value => {
                const word = document.createElement('button');
                word.type = 'button';
                word.className = 'drag-word';
                word.textContent = String(value);
                word.draggable = true;
                word.addEventListener('dragstart', event => {
                    event.dataTransfer.setData('text/plain', String(value));
                });
                word.addEventListener('click', () => {
                    dropZone.textContent = String(value);
                    checkAnswer(value);
                });
                wordBank.appendChild(word);
            });
            elements.options.appendChild(wordBank);
        } else if (hasOptions) {
            elements.options.className = 'options-grid';
            exercise.options.forEach(value => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'option-btn';
                button.textContent = String(value);
                button.addEventListener('click', () => checkAnswer(value));
                elements.options.appendChild(button);
            });
        } else {
            elements.options.className = 'options-grid';
        }
        lockAnswers(false);
        if (!hasOptions) {
            focusAnswerInput();
        }
    }

    function focusAnswerInput() {
        requestAnimationFrame(() => {
            if (!elements.answerForm.hidden && !elements.answerInput.disabled) {
                elements.answerInput.focus();
                elements.answerInput.select();
            }
        });
    }

    function checkAnswer(answer) {
        if (state.answered) return;
        const cleanAnswer = String(answer).trim();
        if (!cleanAnswer) {
            elements.answerInput.focus();
            return;
        }

        state.answered = true;
        const correct = state.subject === 'lengua'
            ? cleanAnswer.localeCompare(String(state.exercise.answer).trim(), 'es', {
                sensitivity: 'accent',
                usage: 'search'
            }) === 0
            : normalizeAnswer(cleanAnswer) === normalizeAnswer(state.exercise.answer);
        if (correct) state.score += 1;
        showRoundingJump(state.exercise);
        Storage.updateProgress(state.subject, state.categoryId, correct);
        lockAnswers(true);
        showFeedback(correct);
    }

    function showFeedback(correct) {
        elements.feedback.hidden = false;
        elements.feedback.classList.add(correct ? 'success' : 'error');
        if (correct) {
            elements.feedback.innerHTML = `
                <h2>✅ ¡Correcto!</h2>
                <p>${escapeHtml(state.exercise.paso2 || '¡Excelente trabajo!')}</p>
            `;
            state.timer = setTimeout(nextExercise, 700);
            return;
        }

        elements.feedback.innerHTML = `
            <h2>💡 Vamos a verlo</h2>
            <p><strong>Paso 1:</strong> ${escapeHtml(state.exercise.paso1)}</p>
            <p><strong>Paso 2:</strong> ${escapeHtml(state.exercise.paso2)}</p>
            <p><strong>Respuesta:</strong> ${escapeHtml(String(state.exercise.answer))}</p>
            <button id="btn-continue-exercise" class="action-btn primary" type="button">Continuar</button>
        `;
        document.getElementById('btn-continue-exercise').addEventListener('click', nextExercise);
    }

    function finishSession() {
        if (!state.completionRecorded) {
            Storage.completeActivity(state.subject, state.categoryId, state.score, state.sessionLength);
            state.completionRecorded = true;
        }
        const unlock = Storage.getStoryUnlockStatus();
        state.answered = true;
        elements.progress.textContent = 'Sesión completada';
        elements.practiceCategory.textContent = state.categoryName;
        elements.prompt.textContent = '🏆 ¡Sesión completada!';
        elements.options.hidden = true;
        elements.answerForm.hidden = true;
        setNumericKeypadVisible(false);
        elements.feedback.hidden = false;
        elements.feedback.className = 'feedback-box success';
        elements.feedback.innerHTML = `
            <h2>¡Buen trabajo, ${escapeHtml(Storage.getData().name)}!</h2>
            <p>Has acertado <strong>${state.score} de ${state.sessionLength}</strong> ejercicios.</p>
            <p>${escapeHtml(Storage.getData().modoKiko
                ? 'Tu resultado se ha guardado. Puedes repetir la actividad o elegir otra.'
                : activityUnlockMessage(unlock, state.score))}</p>
            <button id="btn-finish-session" class="action-btn primary" type="button">Elegir otra categoría</button>
        `;
        document.getElementById('btn-finish-session').addEventListener('click', () => {
            renderCategories();
            showView('categories', state.subject);
        });
    }

    function storyProgressMessage(status) {
        const parts = [];
        if (status.missingMath) {
            parts.push(`${status.missingMath} actividad${status.missingMath === 1 ? '' : 'es'} de Matemáticas`);
        }
        if (status.missingLanguage) {
            parts.push(`${status.missingLanguage} actividad${status.missingLanguage === 1 ? '' : 'es'} de Lengua`);
        }
        if (!parts.length) {
            return '¡Ya puedes crear una nueva historia de misterio!';
        }
        return `¡Casi lo tienes! Aún te faltan ${parts.join(' y ')}.`;
    }

    function activityUnlockMessage(status, score) {
        if (score < Math.ceil(state.sessionLength * 0.8)) {
            return `${storyProgressMessage(status)} Supera una actividad al 80 % para avanzar hacia tu próxima historia.`;
        }
        return status.nextStoryReady || status.canCreate
            ? `¡Actividad superada! Ya puedes crear una historia de misterio. ${storyProgressMessage(status)}`
            : `¡Actividad superada! ${storyProgressMessage(status)}`;
    }

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function getChapterProgress(data, chapterId) {
        const stored = Number(data.misterioProgreso[`baneza-${chapterId}`]) || 0;
        return Math.min(3, Math.max(0, stored));
    }

    function missionActivityIds(chapter, subject, data) {
        if (!chapter.unlock) return [];
        if (data.modoRecuperacion) {
            return subject === 'math' ? [101, 102] : [401, 402, 403];
        }
        return chapter.unlock[subject];
    }

    function isGreenActivity(data, subject, strategyId) {
        return (data.actividadesCompletadas || []).some(activity =>
            activity.subject === subject
            && Number(activity.strategyId) === Number(strategyId)
            && activity.superada
        );
    }

    function isGreenMissionActivity(data, subject, strategyId) {
        const list = availableCategoriesFor(data, subject);
        const definition = list.find(([id]) => Number(id) === Number(strategyId));
        if (!definition) return isGreenActivity(data, subject, strategyId);
        return list
            .filter(([, title]) => title === definition[1])
            .some(([id]) => isGreenActivity(data, subject, id));
    }

    function isMissionAreaComplete(chapter, subject, data) {
        return missionActivityIds(chapter, subject, data).some(id =>
            isGreenMissionActivity(data, subject, id)
        );
    }

    function isChapterMissionComplete(chapter, data) {
        return !chapter.unlock || (
            isMissionAreaComplete(chapter, 'math', data)
            && isMissionAreaComplete(chapter, 'lengua', data)
        );
    }

    function isChapterOpen(chapterId, data) {
        const chapters = Story.getChapters();
        const index = chapters.findIndex(chapter => chapter.id === Number(chapterId));
        if (index <= 0) return true;
        const previous = chapters[index - 1];
        return getChapterProgress(data, previous.id) >= previous.questions.length
            && isChapterMissionComplete(previous, data);
    }

    function renderStorySelector() {
        const selector = document.getElementById('mystery-story-selector');
        const data = Storage.getData();
        selector.replaceChildren();
        Story.getChapters().forEach(chapter => {
            const open = isChapterOpen(chapter.id, data);
            const completed = getChapterProgress(data, chapter.id) >= chapter.questions.length;
            const option = document.createElement('option');
            option.value = String(chapter.id);
            option.textContent = `${open ? '🔓' : '🔒'} Capítulo ${chapter.id}${completed ? ' · Completado' : ''}`;
            option.disabled = !open;
            option.selected = chapter.id === state.mysteryStoryId;
            selector.appendChild(option);
        });
    }

    function renderChapterStatuses(data) {
        const container = document.getElementById('mystery-chapters');
        container.replaceChildren();
        Story.getChapters().forEach(chapter => {
            const open = isChapterOpen(chapter.id, data);
            const completed = getChapterProgress(data, chapter.id) >= chapter.questions.length;
            const button = document.createElement('button');
            button.type = 'button';
            button.className = `chapter-status ${open ? 'open' : 'locked'}${completed ? ' completed' : ''}`;
            button.textContent = `${completed ? '✓' : open ? '🔓' : '🔒'} ${chapter.id}. ${chapter.title.replace(/^Capítulo \d+: /, '')}`;
            button.disabled = !open;
            button.setAttribute('aria-current', chapter.id === state.mysteryStoryId ? 'step' : 'false');
            button.addEventListener('click', () => {
                state.mysteryStoryId = chapter.id;
                renderMystery();
            });
            container.appendChild(button);
        });
    }

    function missionEntry(subject, id, data) {
        const passed = isGreenMissionActivity(data, subject, id);
        const definition = availableCategoriesFor(data, subject)
            .find(([categoryId]) => Number(categoryId) === Number(id));
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `mission-activity ${passed ? 'passed' : ''}`;
        button.dataset.subject = subject;
        button.dataset.categoryId = String(id);
        button.innerHTML = `
            <span class="mission-check" aria-hidden="true">${passed ? '✓' : '○'}</span>
            <span><strong>${escapeHtml(definition ? definition[1] : categoryName(subject, id))}</strong>
            <small>${escapeHtml(definition ? definition[2] : `Actividad ${id}`)}</small></span>
        `;
        if (passed) {
            button.disabled = true;
            button.setAttribute('aria-label', `${categoryName(subject, id)}, superada en verde`);
        } else {
            button.setAttribute('aria-label', `${categoryName(subject, id)}, pendiente`);
            button.addEventListener('click', () => {
                state.subject = subject;
                startSession(id, definition ? definition[1] : categoryName(subject, id));
            });
        }
        return button;
    }

    function renderChapterMission(chapter, data) {
        const mission = document.getElementById('mystery-mission');
        mission.replaceChildren();
        if (!chapter.unlock) {
            mission.hidden = true;
            return;
        }
        mission.hidden = false;
        const mathDone = isMissionAreaComplete(chapter, 'math', data);
        const languageDone = isMissionAreaComplete(chapter, 'lengua', data);
        const heading = document.createElement('div');
        heading.innerHTML = `
            <p class="eyebrow">${data.modoRecuperacion ? 'Misión de Recuperación 2.º' : 'Misión para abrir el capítulo siguiente'}</p>
            <h2>${mathDone && languageDone ? '¡Misión completada!' : 'Supera una actividad de cada área'}</h2>
            <p>Solo necesitas 1 de Matemáticas y 1 de Lengua en verde.</p>
        `;
        mission.appendChild(heading);
        [['math', 'Matemáticas'], ['lengua', 'Lengua']].forEach(([subject, label]) => {
            const group = document.createElement('div');
            group.className = 'mission-group';
            const title = document.createElement('h3');
            title.textContent = `${subject === 'math' ? mathDone ? '✓' : '○' : languageDone ? '✓' : '○'} ${label}`;
            group.appendChild(title);
            missionActivityIds(chapter, subject, data).forEach(id => group.appendChild(missionEntry(subject, id, data)));
            mission.appendChild(group);
        });
    }

    function openMystery() {
        const data = Storage.getData();
        const openChapters = Story.getChapters().filter(chapter => isChapterOpen(chapter.id, data));
        state.mysteryStoryId = (
            openChapters.find(chapter => getChapterProgress(data, chapter.id) < chapter.questions.length)
            || openChapters[openChapters.length - 1]
        ).id;
        renderMystery();
        showView('mystery', 'mystery');
    }

    function renderMystery() {
        const data = Storage.getData();
        const chapter = Story.getChapter(state.mysteryStoryId);
        if (!isChapterOpen(chapter.id, data)) {
            state.mysteryStoryId = 1;
            return renderMystery();
        }
        const progress = getChapterProgress(data, chapter.id);
        const question = chapter.questions[progress];
        document.getElementById('mystery-title').textContent = chapter.title;
        document.getElementById('mystery-subtitle').textContent = chapter.subtitle;
        document.getElementById('mystery-step').textContent =
            progress < chapter.questions.length
                ? `Comprensión ${progress + 1} de ${chapter.questions.length}`
                : `Capítulo completado · ${chapter.questions.length} de ${chapter.questions.length}`;
        const fictionNotice = Story.getFictionNotice();
        const notice = document.getElementById('mystery-fiction-note');
        notice.hidden = chapter.id !== 1;
        if (chapter.id === 1) {
            document.getElementById('mystery-fiction-note-title').textContent = fictionNotice.title;
            document.getElementById('mystery-fiction-note-text').textContent = fictionNotice.text;
        }
        const storyText = document.getElementById('mystery-text');
        storyText.innerHTML = chapter.text.map(paragraph =>
            paragraph.trim().startsWith('<blockquote>')
                ? paragraph
                : `<p>${paragraph}</p>`
        ).join('');
        const glossary = document.getElementById('mystery-glossary');
        glossary.innerHTML = chapter.glossary.map(([word, meaning]) =>
            `<p><strong>${word}:</strong> ${meaning}</p>`
        ).join('');
        const feedback = document.getElementById('mystery-feedback');
        feedback.hidden = true;
        feedback.className = 'feedback-box';
        const prompt = document.getElementById('mystery-prompt');
        const container = document.getElementById('mystery-options');
        container.replaceChildren();
        renderChapterStatuses(data);
        renderStorySelector();
        renderChapterMission(chapter, data);

        if (!question) {
            prompt.textContent = 'Lectura completada';
            feedback.hidden = false;
            feedback.className = 'feedback-box success';
            const missionComplete = isChapterMissionComplete(chapter, data);
            const nextChapter = Story.getChapter(chapter.id + 1);
            const hasNext = chapter.id < Story.getChapters().length;
            feedback.innerHTML = hasNext
                ? `<h2>🏆 ¡Capítulo completado!</h2><p>${missionComplete ? 'La misión está en verde. Ya puedes abrir el siguiente capítulo.' : 'Ahora completa la misión de Matemáticas y Lengua para abrir el siguiente capítulo.'}</p>${missionComplete ? '<button id="btn-story-next" class="action-btn primary" type="button">Abrir capítulo siguiente</button>' : ''}`
                : '<h2>🎄 ¡Crónica completada!</h2><p>El dragón descansa junto a la academia. La aventura continuará tras las vacaciones de Navidad.</p><button id="btn-mystery-finished" class="action-btn primary" type="button">Volver al menú</button>';
            const finished = document.getElementById('btn-mystery-finished');
            if (finished) finished.addEventListener('click', () => showView('hub'));
            const nextButton = document.getElementById('btn-story-next');
            if (nextButton) nextButton.addEventListener('click', () => {
                state.mysteryStoryId = nextChapter.id;
                renderMystery();
            });
            return;
        }

        prompt.textContent = question.prompt;
        question.options.forEach(optionValue => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'option-btn';
            button.textContent = optionValue;
            button.addEventListener('click', () => answerMystery(optionValue, question, progress));
            container.appendChild(button);
        });
    }

    function answerMystery(answer, question, currentIndex) {
        const correct = normalizeAnswer(answer) === normalizeAnswer(question.answer);
        const feedback = document.getElementById('mystery-feedback');
        feedback.hidden = false;
        feedback.className = `feedback-box ${correct ? 'success' : 'error'}`;
        if (!correct) {
            feedback.innerHTML = `
                <h2>🔎 Atiende al detalle</h2>
                <p>${escapeHtml(question.paso1)}</p>
                <button id="btn-retry-mystery" class="action-btn primary" type="button">Releer y repetir</button>
            `;
            document.getElementById('btn-retry-mystery').addEventListener('click', renderMystery);
            return;
        }

        const nextIndex = currentIndex + 1;
        Storage.updateMysteryProgress(`baneza-${state.mysteryStoryId}`, nextIndex);
        feedback.innerHTML = `<h2>✨ ¡Bien leído!</h2><p>${escapeHtml(question.paso2)}</p><button id="btn-mystery-continue" class="action-btn primary" type="button">Continuar</button>`;
        document.getElementById('btn-mystery-continue').addEventListener('click', renderMystery);
    }

    function showNamePrompt() {
        const data = Storage.getData();
        const value = prompt('Escribe el nombre del alumno (máximo 20 caracteres):', data.name);
        if (value && value.trim()) {
            Storage.setStudentName(value);
            renderIdentity();
        }
    }

    function openTeacherPanel() {
        const pin = prompt('Introduce el PIN de Profesor:');
        if (pin !== Storage.PIN_SECRET) {
            if (pin !== null) alert('PIN incorrecto.');
            return;
        }
        renderTeacherPanel();
        showView('teacher', 'neutral');
    }

    function totalProgress(progress) {
        return Object.values(progress).reduce((total, record) => {
            total.attempts += Number(record.intentos) || 0;
            total.correct += Number(record.aciertos) || 0;
            return total;
        }, { attempts: 0, correct: 0 });
    }

    function categoryName(subject, categoryId) {
        const data = Storage.getData();
        const list = data.modoKiko && subject === 'math'
            ? kikoCategories.math
            : subject === 'math'
                ? [...categories.math, ...recoveryCategories.math]
                : [...categories.lengua, ...recoveryCategories.lengua];
        const category = list.find(([id]) => Number(id) === Number(categoryId));
        return category ? category[1] : `Categoría ${categoryId}`;
    }

    function performanceLevel(percentage) {
        if (percentage >= 75) return 'achieved';
        if (percentage >= 50) return 'intermediate';
        return 'reinforce';
    }

    function teacherActivityData(data, subject) {
        const progress = data.modoKiko && subject === 'math'
            ? data.progresoKiko
            : subject === 'lengua' ? data.progresoLengua : data.progresoMath;
        const completed = activeCompletedActivities(data).filter(activity => activity.subject === subject);
        const ids = new Set([
            ...Object.keys(progress || {}).filter(id =>
                Number.isFinite(Number(id))
                && (Number(progress[id].intentos) || 0) > 0
            ),
            ...completed
                .filter(activity => Number.isFinite(Number(activity.strategyId)))
                .map(activity => String(Number(activity.strategyId)))
        ]);

        return [...ids].map(id => {
            const record = (progress && progress[id]) || {};
            const sessions = completed.filter(activity => Number(activity.strategyId) === Number(id));
            let attempts = Math.max(0, Number(record.intentos) || 0);
            let correct = Math.max(0, Number(record.aciertos) || 0);
            if (!attempts && sessions.length) {
                attempts = sessions.reduce((sum, activity) => sum + Math.max(0, Number(activity.total) || 0), 0);
                correct = sessions.reduce((sum, activity) => sum + Math.max(0, Number(activity.score) || 0), 0);
            }
            const failures = Math.max(0, attempts - correct);
            const accumulated = attempts ? Math.round((correct / attempts) * 100) : 0;
            const best = sessions.reduce((maximum, activity) => {
                const total = Math.max(1, Number(activity.total) || 1);
                const score = Math.max(0, Math.min(total, Number(activity.score) || 0));
                return Math.max(maximum, Math.round((score / total) * 100));
            }, -1);
            return {
                id,
                subject,
                name: categoryName(subject, id),
                attempts,
                correct,
                failures,
                accumulated,
                percentage: best >= 0 ? best : accumulated,
                source: best >= 0 ? 'Mejor resultado' : 'Progreso acumulado'
            };
        });
    }

    function renderTeacherActivityProgress(data) {
        const rows = data.modoKiko
            ? teacherActivityData(data, 'math')
            : [
                ...teacherActivityData(data, 'math'),
                ...teacherActivityData(data, 'lengua')
            ];
        const progressContainer = document.getElementById('teacher-activity-progress');
        const summaryContainer = document.getElementById('teacher-failure-summary');

        if (!rows.length) {
            progressContainer.innerHTML = '<p class="teacher-empty">Todavía no hay actividades realizadas.</p>';
            summaryContainer.innerHTML = '<p class="teacher-empty">Al registrar respuestas aparecerán sugerencias de refuerzo.</p>';
            return;
        }

        progressContainer.innerHTML = `
            <div class="activity-progress-list">
                ${rows.map(row => `
                    <article class="activity-progress-row level-${performanceLevel(row.percentage)}">
                        <div class="activity-progress-copy">
                            <strong>${escapeHtml(row.name)}</strong>
                            <span>${row.subject === 'math' ? 'Matemáticas' : 'Lengua'} · ${escapeHtml(row.source)}</span>
                        </div>
                        <div class="activity-progress-metrics">
                            <span class="activity-percent">${row.percentage}%</span>
                            <span>${row.correct}/${row.attempts} aciertos</span>
                            <span>${row.failures} ${row.failures === 1 ? 'error' : 'errores'}</span>
                            <button class="activity-reset-btn" type="button" data-subject="${row.subject}" data-category-id="${row.id}">
                                Restablecer
                            </button>
                        </div>
                    </article>
                `).join('')}
            </div>
        `;

        const priorities = rows
            .filter(row => row.failures > 0)
            .sort((a, b) => a.accumulated - b.accumulated || b.failures - a.failures)
            .slice(0, 3);
        if (!priorities.length) {
            summaryContainer.innerHTML = '<p class="teacher-positive">De momento no hay fallos registrados. Conviene mantener una práctica variada.</p>';
            return;
        }
        summaryContainer.innerHTML = `
            <ol class="failure-summary-list">
                ${priorities.map(row => `
                    <li>
                        <strong>${escapeHtml(row.name)}</strong>
                        <span>${row.failures} ${row.failures === 1 ? 'respuesta para revisar' : 'respuestas para revisar'} · ${row.accumulated}% acumulado.</span>
                        <small>Volver a practicar esta estrategia ayudará a consolidar el contenido.</small>
                    </li>
                `).join('')}
            </ol>
        `;
    }

    function renderStrategyControls() {
        const definitions = [
            ['math3', 'Estándar 3.º', categories.math],
            ['math2', 'Refuerzo 2.º', recoveryCategories.math],
            ['kiko', 'Para Kiko', kikoCategories.math],
            ['language3', 'Lengua estándar 3.º', categories.lengua],
            ['language2', 'Lengua refuerzo 2.º', recoveryCategories.lengua]
        ];
        elements.strategyList.replaceChildren();

        definitions.forEach(([itinerary, title, list]) => {
            const group = document.createElement('fieldset');
            group.className = 'itinerary-strategy-group';
            const legend = document.createElement('legend');
            legend.textContent = title;
            const options = document.createElement('div');
            options.className = 'kiko-strategy-list';

            list.forEach(([id, strategyTitle, strategyContent]) => {
                const label = document.createElement('label');
                label.className = 'kiko-strategy-option';
                label.title = strategyTitle;
                const input = document.createElement('input');
                input.type = 'checkbox';
                input.dataset.itinerary = itinerary;
                input.dataset.strategyId = String(id);
                input.checked = Storage.isStrategyActive(itinerary, id);
                const copy = document.createElement('span');
                copy.className = 'kiko-strategy-copy';
                const code = document.createElement('strong');
                code.textContent = String(id);
                const content = document.createElement('span');
                content.className = 'kiko-strategy-content';
                content.textContent = strategyContent || strategyTitle;
                copy.append(code, content);
                label.append(input, copy);
                options.appendChild(label);
            });

            group.append(legend, options);
            elements.strategyList.appendChild(group);
        });
    }

    function renderTeacherPanel() {
        const data = Storage.getData();
        document.getElementById('teacher-student-name').value = data.name;
        document.getElementById('teacher-toggle-rec').checked = data.modoRecuperacion;
        document.getElementById('teacher-toggle-kiko').checked = data.modoKiko;
        document.getElementById('teacher-toggle-rec').disabled = data.modoKiko;
        document.getElementById('teacher-rec-status').textContent = data.modoKiko
            ? 'Para Kiko activo · progreso independiente'
            : data.modoRecuperacion ? 'Refuerzo 2º activo' : 'Estándar 3º';
        renderStrategyControls();
        const math = totalProgress(data.modoKiko ? data.progresoKiko : data.progresoMath);
        const language = totalProgress(data.progresoLengua);
        const attempts = data.modoKiko ? math.attempts : math.attempts + language.attempts;
        const correct = data.modoKiko ? math.correct : math.correct + language.correct;
        const percentage = attempts ? Math.round(correct / attempts * 100) : 0;
        document.getElementById('teacher-stats-text').innerHTML = `
            <div class="stats-line">
                <span class="stat-pill">Ejercicios: ${attempts}</span>
                <span class="stat-pill">Aciertos: ${correct}</span>
                <span class="stat-pill">Dominio: ${percentage}%</span>
                <span class="stat-pill">Matemáticas: ${math.attempts}</span>
                ${data.modoKiko ? '' : `<span class="stat-pill">Lengua: ${language.attempts}</span>`}
            </div>
        `;
        renderTeacherActivityProgress(data);
    }

    function toggleKikoMode(enabled, returnToHub = true) {
        clearTimeout(state.timer);
        const data = Storage.setModoKiko(enabled);
        state.exercise = null;
        state.answered = false;
        state.subject = 'math';
        renderIdentity();
        renderTeacherPanel();
        if (returnToHub) showView(data.name ? 'hub' : 'name');
    }

    document.getElementById('name-form').addEventListener('submit', event => {
        event.preventDefault();
        const name = elements.nameInput.value.trim();
        if (!name) return;
        Storage.setStudentName(name);
        renderIdentity();
        showView('hub');
    });
    document.querySelectorAll('[data-subject]').forEach(button => {
        button.addEventListener('click', () => openSubject(button.dataset.subject));
    });
    document.getElementById('btn-home').addEventListener('click', goHome);
    document.getElementById('btn-header-home').addEventListener('click', goHome);
    elements.editName.addEventListener('click', showNamePrompt);
    document.getElementById('btn-category-back').addEventListener('click', () => showView('hub'));
    document.getElementById('btn-practice-back').addEventListener('click', () => {
        renderCategories();
        showView('categories', state.subject);
    });
    elements.answerForm.addEventListener('submit', event => {
        event.preventDefault();
        checkAnswer(elements.answerInput.value);
    });
    elements.numericKeypadToggle.addEventListener('click', () => {
        state.numericKeypadMinimized = !state.numericKeypadMinimized;
        setNumericKeypadVisible(!elements.numericKeypad.hidden);
    });
    elements.numericKeypadPanel.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        if (button.dataset.number !== undefined) {
            insertNumericText(button.dataset.number);
        } else if (button.dataset.action) {
            handleNumericKeypadAction(button.dataset.action);
        }
    });
    elements.numericSymbolPanel.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        if (button.dataset.number !== undefined) {
            insertNumericText(button.dataset.number);
        }
    });
    document.getElementById('btn-mystery-back').addEventListener('click', () => showView('hub'));
    elements.helpToggle.addEventListener('click', consultActivityHelp);
    document.getElementById('mystery-story-selector').addEventListener('change', event => {
        state.mysteryStoryId = Number(event.target.value);
        renderMystery();
    });
    document.getElementById('btn-teacher-panel').addEventListener('click', openTeacherPanel);
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    document.getElementById('teacher-activity-progress').addEventListener('click', event => {
        const button = event.target.closest('[data-category-id]');
        if (!button) return;
        const subject = button.dataset.subject;
        const categoryId = Number(button.dataset.categoryId);
        const label = categoryName(subject, categoryId);
        if (!confirm(`¿Restablecer «${label}»?\n\nSe eliminarán únicamente sus intentos y sesiones; el perfil y las demás actividades no cambiarán.`)) {
            return;
        }
        Storage.resetActivity(subject, categoryId);
        renderTeacherPanel();
        renderIdentity();
    });
    document.getElementById('btn-close-teacher').addEventListener('click', () => showView(Storage.getData().name ? 'hub' : 'name'));
    document.getElementById('btn-export-csv').addEventListener('click', () => Storage.exportCSV());
    document.getElementById('btn-save-name').addEventListener('click', () => {
        const name = document.getElementById('teacher-student-name').value.trim();
        if (!name) return;
        Storage.setStudentName(name);
        renderIdentity();
        alert('Nombre guardado.');
    });
    document.getElementById('teacher-toggle-rec').addEventListener('change', event => {
        Storage.setRecuperacion(event.target.checked);
        renderTeacherPanel();
        renderIdentity();
    });
    document.getElementById('teacher-toggle-kiko').addEventListener('change', event => {
        toggleKikoMode(event.target.checked, false);
    });
    elements.strategyList.addEventListener('change', event => {
        const input = event.target.closest('[data-itinerary][data-strategy-id]');
        if (!input) return;
        const updated = Storage.toggleStrategy(
            input.dataset.itinerary,
            input.dataset.strategyId
        );
        renderIdentity();
        renderStrategyControls(updated);
    });
    document.getElementById('btn-reset-data').addEventListener('click', () => {
        if (!confirm('¿Seguro que quieres borrar el nombre y todo el progreso de este portátil?')) return;
        Storage.resetData();
        renderIdentity();
        elements.nameInput.value = '';
        showView('name');
    });

    applyTheme(getSavedTheme());
    start();
});
