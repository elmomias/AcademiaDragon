window.DragonApp = window.DragonApp || {};

(function () {
    const STORAGE_KEY = 'dragon_data_local_v2';
    const PIN_SECRET = '5210';
    const DEFAULT_ACTIVE_STRATEGIES = Object.freeze({
        math3: Object.freeze([1, 2, 3, 4]),
        math2: Object.freeze([101, 102]),
        kiko: Object.freeze([301, 302, 303, 304]),
        language3: Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]),
        language2: Object.freeze([401, 402, 403])
    });
    const VALID_STRATEGIES = Object.freeze({
        math3: Object.freeze([200, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16]),
        math2: Object.freeze([101, 102]),
        kiko: Object.freeze([301, 302, 303, 304, 305, 306, 307, 308]),
        language3: Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]),
        language2: Object.freeze([401, 402, 403])
    });

    function normalizeActiveStrategies(value, legacyKiko) {
        const source = value && typeof value === 'object' ? value : {};
        const normalized = {};
        Object.entries(DEFAULT_ACTIVE_STRATEGIES).forEach(([itinerary, defaults]) => {
            const raw = Array.isArray(source[itinerary]) ? source[itinerary] : null;
            if (raw) {
                normalized[itinerary] = [...new Set(raw
                    .map(Number)
                    .filter(id => VALID_STRATEGIES[itinerary].includes(id)))];
                return;
            }
            if (itinerary === 'kiko' && legacyKiko && typeof legacyKiko === 'object') {
                normalized.kiko = VALID_STRATEGIES.kiko.filter(id => legacyKiko[id] === true);
                return;
            }
            normalized[itinerary] = [...defaults];
        });
        return normalized;
    }

    function createDefaultData() {
        return {
            name: '',
            modoRecuperacion: false,
            modoKiko: false,
            progresoMath: {},
            progresoLengua: {},
            progresoKiko: {},
            estrategiasActivas: normalizeActiveStrategies(),
            historialEjerciciosRecientes: {},
            misterioProgreso: {},
            sesiones: [],
            sesionesKiko: [],
            actividadesCompletadas: [],
            actividadesCompletadasKiko: []
        };
    }

    function normalizeData(rawData) {
        let source = rawData && typeof rawData === 'object' ? rawData : {};
        if (Array.isArray(source.students)) {
            source = source.students[0] || {};
        }

        let name = typeof source.name === 'string' ? source.name.trim().slice(0, 20) : '';
        if (name === 'Dragón' || /^DRAGON\s+\d+$/i.test(name)) {
            name = '';
        }

        return {
            name,
            modoRecuperacion: Boolean(source.modoRecuperacion),
            modoKiko: Boolean(source.modoKiko),
            progresoMath: source.progresoMath && typeof source.progresoMath === 'object' ? source.progresoMath : {},
            progresoLengua: source.progresoLengua && typeof source.progresoLengua === 'object' ? source.progresoLengua : {},
            progresoKiko: source.progresoKiko && typeof source.progresoKiko === 'object' ? source.progresoKiko : {},
            estrategiasActivas: normalizeActiveStrategies(source.estrategiasActivas, source.estrategiasKiko),
            historialEjerciciosRecientes: source.historialEjerciciosRecientes
                && typeof source.historialEjerciciosRecientes === 'object'
                && !Array.isArray(source.historialEjerciciosRecientes)
                ? source.historialEjerciciosRecientes
                : {},
            misterioProgreso: source.misterioProgreso && typeof source.misterioProgreso === 'object' ? source.misterioProgreso : {},
            sesiones: Array.isArray(source.sesiones) ? source.sesiones : [],
            sesionesKiko: Array.isArray(source.sesionesKiko) ? source.sesionesKiko : [],
            actividadesCompletadas: Array.isArray(source.actividadesCompletadas)
                ? source.actividadesCompletadas
                : [],
            actividadesCompletadasKiko: Array.isArray(source.actividadesCompletadasKiko)
                ? source.actividadesCompletadasKiko
                : []
        };
    }

    function saveData(data) {
        const normalized = normalizeData(data);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        } catch (error) {
            console.error('No se pudieron guardar los datos del alumno.', error);
            throw error;
        }
        return normalized;
    }

    function getData() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                return createDefaultData();
            }
            const normalized = normalizeData(JSON.parse(raw));
            if (!raw || JSON.stringify(normalized) !== JSON.stringify(JSON.parse(raw))) {
                saveData(normalized);
            }
            return normalized;
        } catch (error) {
            console.error('No se pudieron leer los datos guardados.', error);
            return createDefaultData();
        }
    }

    function setStudentName(name) {
        const data = getData();
        data.name = String(name || '').trim().slice(0, 20);
        return saveData(data);
    }

    function setRecuperacion(enabled) {
        const data = getData();
        data.modoRecuperacion = Boolean(enabled);
        return saveData(data);
    }

    function setModoKiko(enabled) {
        const data = getData();
        data.modoKiko = Boolean(enabled);
        return saveData(data);
    }

    function getItineraryKey(subject) {
        const key = String(subject || '');
        if (!Object.prototype.hasOwnProperty.call(DEFAULT_ACTIVE_STRATEGIES, key)) {
            throw new Error(`Itinerario no válido: ${key}`);
        }
        return key;
    }

    function isStrategyActive(subject, strategyId) {
        const itinerary = getItineraryKey(subject);
        const data = getData();
        return data.estrategiasActivas[itinerary].includes(Number(strategyId));
    }

    function toggleStrategy(subject, strategyId) {
        const itinerary = getItineraryKey(subject);
        const id = Number(strategyId);
        if (!VALID_STRATEGIES[itinerary].includes(id)) {
            throw new Error(`Estrategia no válida para ${itinerary}: ${strategyId}`);
        }
        const data = getData();
        const active = new Set(data.estrategiasActivas[itinerary]);
        if (active.has(id)) active.delete(id);
        else active.add(id);
        data.estrategiasActivas[itinerary] = VALID_STRATEGIES[itinerary].filter(value =>
            active.has(value)
        );
        return saveData(data);
    }

    function exerciseHistoryKey(subject, strategyId) {
        return `${subject === 'lengua' ? 'lengua' : 'math'}:${Number(strategyId)}`;
    }

    function getRecentExercises(subject, strategyId) {
        const data = getData();
        const history = data.historialEjerciciosRecientes || {};
        const values = history[exerciseHistoryKey(subject, strategyId)];
        return Array.isArray(values) ? values.slice(-40) : [];
    }

    function recordRecentExercise(subject, strategyId, exercise) {
        const data = getData();
        const history = data.historialEjerciciosRecientes || {};
        const key = exerciseHistoryKey(subject, strategyId);
        const signatures = Array.isArray(history[key]) ? history[key] : [];
        const signature = JSON.stringify({
            prompt: String(exercise.prompt || ''),
            answer: String(exercise.answer ?? '')
        });
        signatures.push(signature);
        history[key] = signatures.slice(-40);
        data.historialEjerciciosRecientes = history;
        return saveData(data);
    }

    function updateProgress(subject, strategyId, isCorrect) {
        const data = getData();
        const isKikoMath = data.modoKiko && subject === 'math';
        const property = isKikoMath
            ? 'progresoKiko'
            : subject === 'lengua' ? 'progresoLengua' : 'progresoMath';
        const id = String(strategyId);
        const record = data[property][id] || { intentos: 0, aciertos: 0, dominio: 0 };

        record.intentos = Number(record.intentos) + 1;
        if (isCorrect) record.aciertos = Number(record.aciertos) + 1;
        record.dominio = Math.round((record.aciertos / record.intentos) * 100);
        data[property][id] = record;
        const sessions = isKikoMath ? data.sesionesKiko : data.sesiones;
        sessions.push({
            fecha: new Date().toISOString(),
            subject,
            strategyId,
            isCorrect: Boolean(isCorrect)
        });
        return saveData(data);
    }

    function updateMysteryProgress(storyId, paragraphIndex) {
        const data = getData();
        const id = String(storyId);
        data.misterioProgreso[id] = Math.max(
            Number(data.misterioProgreso[id]) || 0,
            Number(paragraphIndex) || 0
        );
        return saveData(data);
    }

    function completeActivity(subject, strategyId, score, total) {
        const data = getData();
        const safeTotal = Math.max(1, Number(total) || 1);
        const safeScore = Math.max(0, Math.min(safeTotal, Number(score) || 0));
        const isKikoMath = data.modoKiko && subject === 'math';
        const completed = isKikoMath
            ? data.actividadesCompletadasKiko
            : data.actividadesCompletadas;
        completed.push({
            fecha: new Date().toISOString(),
            subject: subject === 'lengua' ? 'lengua' : 'math',
            strategyId: Number(strategyId),
            score: safeScore,
            total: safeTotal,
            superada: safeScore / safeTotal >= 0.8
        });
        return saveData(data);
    }

    function resetActivity(subject, strategyId) {
        const data = getData();
        const safeSubject = subject === 'lengua' ? 'lengua' : 'math';
        const isKikoMath = data.modoKiko && safeSubject === 'math';
        const id = String(strategyId);
        const progressProperty = isKikoMath
            ? 'progresoKiko'
            : safeSubject === 'lengua' ? 'progresoLengua' : 'progresoMath';

        delete data[progressProperty][id];
        const completedProperty = isKikoMath
            ? 'actividadesCompletadasKiko'
            : 'actividadesCompletadas';
        const sessionsProperty = isKikoMath ? 'sesionesKiko' : 'sesiones';
        data[completedProperty] = (data[completedProperty] || []).filter(activity =>
            activity.subject !== safeSubject
            || Number(activity.strategyId) !== Number(strategyId)
        );
        data[sessionsProperty] = (data[sessionsProperty] || []).filter(session =>
            session.subject !== safeSubject
            || Number(session.strategyId) !== Number(strategyId)
        );

        return saveData(data);
    }

    function getPassedActivities(data = getData()) {
        return (data.actividadesCompletadas || []).filter(activity => activity.superada);
    }

    function getStoryUnlockStatus(data = getData()) {
        const passed = getPassedActivities(data);
        const mathActivities = passed.filter(activity => activity.subject === 'math').length;
        const languageActivities = passed.filter(activity => activity.subject === 'lengua').length;
        const unlockedStories = Math.min(6, Math.floor(mathActivities / 2), Math.floor(languageActivities / 2));
        const nextTarget = Math.min(12, (unlockedStories + 1) * 2);
        const missingMath = unlockedStories >= 6 ? 0 : Math.max(0, nextTarget - mathActivities);
        const missingLanguage = unlockedStories >= 6 ? 0 : Math.max(0, nextTarget - languageActivities);

        return {
            mathActivities,
            languageActivities,
            unlockedStories,
            missingMath,
            missingLanguage,
            canCreate: unlockedStories > 0,
            nextStoryReady: missingMath === 0 && missingLanguage === 0
        };
    }

    function getMasteredStrategies(data = getData()) {
        const unique = new Map();
        getPassedActivities(data).forEach(activity => {
            const subject = activity.subject;
            const strategyId = Number(activity.strategyId);
            unique.set(`${subject}:${strategyId}`, { subject, strategyId });
        });
        return [...unique.values()];
    }

    function resetData() {
        return saveData(createDefaultData());
    }

    function csvCell(value) {
        return `"${String(value).replace(/"/g, '""')}"`;
    }

    function exportCSV() {
        const data = getData();
        const rows = [
            ['Alumno', 'Asignatura', 'Categoría', 'Intentos', 'Aciertos', 'Dominio']
        ];

        [
            ['Matemáticas', data.progresoMath],
            ['Lengua', data.progresoLengua],
            ['Para Kiko', data.progresoKiko]
        ].forEach(([subject, progress]) => {
            Object.entries(progress).forEach(([strategyId, record]) => {
                rows.push([
                    data.name,
                    subject,
                    strategyId,
                    record.intentos || 0,
                    record.aciertos || 0,
                    `${record.dominio || 0}%`
                ]);
            });
        });

        const csv = '\uFEFF' + rows.map(row => row.map(csvCell).join(';')).join('\r\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const safeName = (data.name || 'alumno').replace(/[^a-z0-9áéíóúüñ_-]+/gi, '_');
        link.href = url;
        link.download = `progreso_${safeName}_${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    }

    window.DragonApp.Storage = {
        STORAGE_KEY,
        PIN_SECRET,
        DEFAULT_ACTIVE_STRATEGIES,
        getData,
        saveData,
        setStudentName,
        setRecuperacion,
        setModoRecuperacion: setRecuperacion,
        setModoKiko,
        isStrategyActive,
        toggleStrategy,
        getRecentExercises,
        recordRecentExercise,
        updateProgress,
        updateMysteryProgress,
        completeActivity,
        resetActivity,
        getStoryUnlockStatus,
        getMasteredStrategies,
        resetData,
        exportCSV
    };
})();
