// script.js
// Exemple de graphique simple avec tracker (curseur) en pur JavaScript/Canvas

window.onload = function() {
    // Sélectionne le conteneur dans la section analyse de l'actif
    const container = document.getElementById('canvas-container');
    if (!container) return;
    const canvas = document.createElement('canvas');
    canvas.id = 'graph-canvas';
    canvas.width = 600;
    canvas.height = 300;
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    // Données pour chaque période
    const datasets = {
        '1H': {
            data: [185.2, 185.4, 185.6, 185.8, 186.0, 186.2, 186.4, 186.6, 186.8, 187.0, 187.2, 187.4],
            labels: ['09:00', '09:05', '09:10', '09:15', '09:20', '09:25', '09:30', '09:35', '09:40', '09:45', '09:50', '09:55']
        },
        '1J': {
            data: [185.2, 186.1, 185.7, 186.8, 187.5, 186.9, 186.2, 185.8, 185.4, 184.9, 185.1, 185.7],
            labels: ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00']
        },
        '1S': {
            data: [182.5, 183.7, 184.2, 185.1, 186.0, 185.5, 186.8],
            labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
        },
        '1M': {
            data: [170.2, 172.5, 175.1, 178.3, 180.0, 182.7, 185.2, 187.5, 186.0, 184.5, 185.7, 186.9],
            labels: ['Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc', 'Jan']
        }
    };
    let currentPeriod = '1J';

    function getData() {
        return datasets[currentPeriod].data;
    }
    function getLabels() {
        return datasets[currentPeriod].labels;
    }

    const padding = 50;
    const graphWidth = canvas.width - 2 * padding;
    const graphHeight = canvas.height - 2 * padding;

    // Dessin des axes et graduations
    function drawAxes(minData, maxData, labels) {
        ctx.strokeStyle = '#aaa';
        ctx.lineWidth = 1;
        ctx.beginPath();
        // Axe Y
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, padding + graphHeight);
        // Axe X
        ctx.moveTo(padding, padding + graphHeight);
        ctx.lineTo(padding + graphWidth, padding + graphHeight);
        ctx.stroke();

        // Graduations Y (5 graduations)
        ctx.fillStyle = '#333';
        ctx.font = '12px Arial';
        for (let i = 0; i <= 5; i++) {
            const y = padding + graphHeight - (i * graphHeight) / 5;
            const value = minData + ((maxData - minData) * i) / 5;
            ctx.beginPath();
            ctx.moveTo(padding - 5, y);
            ctx.lineTo(padding, y);
            ctx.stroke();
            ctx.fillText(value.toFixed(2), padding - 45, y + 4);
        }

        // Graduations X (labels)
        const n = labels.length;
        for (let i = 0; i < n; i++) {
            const x = padding + (i * graphWidth) / (n - 1);
            ctx.beginPath();
            ctx.moveTo(x, padding + graphHeight);
            ctx.lineTo(x, padding + graphHeight + 5);
            ctx.stroke();
            ctx.save();
            ctx.translate(x, padding + graphHeight + 18);
            ctx.rotate(-Math.PI / 8);
            ctx.fillText(labels[i], 0, 0);
            ctx.restore();
        }
    }

    // Fonction pour dessiner la courbe
    function drawGraph(trackerIdx = null) {
        const data = getData();
        const labels = getLabels();
        const maxData = Math.max(...data);
        const minData = Math.min(...data);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawAxes(minData, maxData, labels);
        ctx.beginPath();
        for (let i = 0; i < data.length; i++) {
            const x = padding + (i * graphWidth) / (data.length - 1);
            const y = padding + graphHeight - ((data[i] - minData) / (maxData - minData)) * graphHeight;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = '#0074D9';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Tracker précis
        if (trackerIdx !== null && trackerIdx >= 0 && trackerIdx < data.length) {
            const x = padding + (trackerIdx * graphWidth) / (data.length - 1);
            const y = padding + graphHeight - ((data[trackerIdx] - minData) / (maxData - minData)) * graphHeight;
            // Ligne verticale
            ctx.beginPath();
            ctx.moveTo(x, padding);
            ctx.lineTo(x, padding + graphHeight);
            ctx.strokeStyle = '#FF4136';
            ctx.lineWidth = 1;
            ctx.stroke();
            // Point sur la courbe
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, 2 * Math.PI);
            ctx.fillStyle = '#FF4136';
            ctx.fill();
            // Affichage de la valeur et abscisse
            ctx.fillStyle = '#111';
            ctx.font = '14px Arial';
            ctx.fillText('x: ' + labels[trackerIdx] + ' | y: ' + data[trackerIdx].toFixed(2), x + 10, y - 10);
            // Affichage du cours actuel
            const valeurCours = document.getElementById('valeur-cours');
            if (valeurCours) valeurCours.textContent = data[trackerIdx].toFixed(2);
        }
    }

    // Tracker précis
    canvas.addEventListener('mousemove', function(e) {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const data = getData();
        const idx = Math.round((mouseX - padding) / (graphWidth / (data.length - 1)));
        drawGraph(idx);
    });

    // Efface le tracker quand la souris quitte le canvas
    canvas.addEventListener('mouseleave', function() {
        drawGraph();
        const valeurCours = document.getElementById('valeur-cours');
        if (valeurCours) valeurCours.textContent = '-';
    });

    // Gestion des boutons de période
    const buttons = document.querySelectorAll('.timeframe-selector button');
    buttons.forEach(btn => {
        btn.addEventListener('click', function() {
            buttons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentPeriod = this.textContent;
            drawGraph();
            const valeurCours = document.getElementById('valeur-cours');
            if (valeurCours) valeurCours.textContent = '-';
        });
    });

    drawGraph();
};
