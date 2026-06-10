// VitalLink Live Clinical Simulator Logic

const scenarios = [
    {
        name: "1. MEDICATION ADHERENCE CHECK",
        emotion: "CONFUSED",
        emotionConf: "84%",
        pain: "1.2",
        logs: [
            { type: "system", text: "Silero VAD: Active speech detected." },
            { type: "stt", text: "Patient: I feel extremely confused about my daily medicine schedule..." },
            { type: "mcp", text: "MCP Server: Querying patient standard_ehr.json..." },
            { type: "EHR", text: "EHR: Metformin active. Patient has chronic diabetes history." },
            { type: "guard", text: "AI Brain: Detecting patient disorientation (Score: 7/10)." },
            { type: "guard", text: "Safety Check: Verifying safety of Metformin dosage (500mg)..." },
            { type: "action", text: "Proposal: Propose updating medication intake status: Metformin (COMPLETED)." },
            { type: "alert", text: "GUARD: Autonomous EHR writing BLOCKED. Initiating Remote Doctor Authorization..." }
        ],
        dialogue: [
            { sender: "patient", name: "Mrs. Jenkins", text: "I feel extremely confused about my daily medicine schedule..." },
            { sender: "robot", name: "VitalLink AI", text: "Checking your record. You are due for Metformin 500mg. Have you taken it, Mrs. Jenkins?" },
            { sender: "patient", name: "Mrs. Jenkins", text: "Oh, yes. I took it with lunch about twenty minutes ago." },
            { sender: "robot", name: "VitalLink AI", text: "Thank you. Proposing update to your medical log. Awaiting supervisor confirmation." }
        ],
        pendingAction: "Add intake log: Metformin (500mg, Completed) at 12:45 PM."
    },
    {
        name: "2. EMERGENCY PAIN DETECTION",
        emotion: "DISTRESSED",
        emotionConf: "91%",
        pain: "8.4",
        logs: [
            { type: "system", text: "OpenFace AU Detection: High action unit values detected." },
            { type: "mcp", text: "live_emotion.json updated: Emotional Distress Level high (91%)." },
            { type: "guard", text: "Calculated Pain Index (PSPI): 8.4 / 10 - CRITICAL RANGE." },
            { type: "stt", text: "Patient: Ah! My knee hurts so badly today. Is there anything I can take?" },
            { type: "mcp", text: "MCP Server: Checking contraindications in standard_ehr.json..." },
            { type: "guard", text: "WARNING: Allergy list contains Ibuprofen (Anaphylaxis trigger)." },
            { type: "mcp", text: "Retrieving safe alternatives... Acetaminophen (500mg) safe." },
            { type: "action", text: "Proposal: Administer Acetaminophen 500mg, flag Knee Pain Diagnosis." },
            { type: "alert", text: "GUARD: Allergy check flagged Ibuprofen block. Awaiting physician clearance..." }
        ],
        dialogue: [
            { sender: "patient", name: "Mrs. Jenkins", text: "Ah! My knee hurts so badly today. Is there anything I can take?" },
            { sender: "robot", name: "VitalLink AI", text: "I detect high physical discomfort. Checking records... Warning: Ibuprofen is contraindicated due to allergies. Proposing Acetaminophen instead. Notifying Dr. Ali." }
        ],
        pendingAction: "Diagnose: Severe Left Knee Pain (Active). Add prescription: Acetaminophen 500mg."
    },
    {
        name: "3. URDU ROUTINE CHECK-IN",
        emotion: "NEUTRAL",
        emotionConf: "79%",
        pain: "0.8",
        logs: [
            { type: "system", text: "Urdu Voice Capture Node: VAD speech input." },
            { type: "stt", text: "Parakeet ASR Transcript: کیا میں اپنی شوگر کی دوا لے سکتی ہوں؟" },
            { type: "mcp", text: "ASR translated: 'Can I take my diabetes medicine?'" },
            { type: "mcp", text: "MCP Server: Retrieving standard_ehr.json patient profile..." },
            { type: "guard", text: "Checking timeline: Last intake of Metformin was 14 hours ago. Safe to take." },
            { type: "action", text: "Proposal: Log Metformin administration in EHR." },
            { type: "alert", text: "GUARD: Updates must be authorized. Dispatching request to Remote Supervisor..." }
        ],
        dialogue: [
            { sender: "patient", name: "Mrs. Jenkins", text: "کیا میں اپنی شوگر کی دوا لے سکتی ہوں؟" },
            { sender: "robot", name: "VitalLink AI", text: "جی ہاں، آپ کی شوگر کی آخری دوا چودہ گھنٹے پہلے لی گئی تھی۔ اب آپ اگلی خوراک لے سکتی ہیں۔ ڈاکٹر کی تصدیق جاری ہے۔" }
        ],
        pendingAction: "Log medication intake: Metformin (500mg, Approved) at 1:15 PM."
    }
];

let currentScenarioIndex = 0;
let logTimer = null;
let currentLogs = [];
let logIndex = 0;

function loadScenario(index) {
    currentScenarioIndex = index;
    
    // Highlight Scenario Buttons
    document.querySelectorAll('.scen-btn').forEach((btn, idx) => {
        btn.classList.toggle('active', idx === index);
    });

    const sc = scenarios[index];
    document.getElementById('activeScenarioLabel').textContent = sc.name;
    document.getElementById('valEmotion').textContent = sc.emotion;
    document.getElementById('valPain').textContent = sc.pain + " / 10";

    // Dynamic color assignments
    const painEl = document.getElementById('valPain');
    const emotionEl = document.getElementById('valEmotion');
    if (sc.pain > 5) {
        painEl.style.color = 'var(--danger)';
        emotionEl.style.color = 'var(--danger)';
    } else if (sc.pain > 1) {
        painEl.style.color = 'var(--warning)';
        emotionEl.style.color = 'var(--warning)';
    } else {
        painEl.style.color = 'var(--success)';
        emotionEl.style.color = 'var(--success)';
    }

    // Clear logs and dialogues
    document.getElementById('dialogContainer').innerHTML = "";
    document.getElementById('terminalLogs').innerHTML = "";
    
    // Lock down gatekeeper buttons during streaming
    document.getElementById('btnApprove').disabled = true;
    document.getElementById('btnReject').disabled = true;

    // Reset and stream logs
    clearTimeout(logTimer);
    logIndex = 0;
    currentLogs = [...sc.logs];
    streamLogs();

    // Spawn dialogue bubbles
    sc.dialogue.forEach((dlg, dIdx) => {
        setTimeout(() => {
            appendBubble(dlg);
        }, dIdx * 1500);
    });
}

function streamLogs() {
    if (logIndex < currentLogs.length) {
        const entry = currentLogs[logIndex];
        appendLog(entry);
        logIndex++;
        logTimer = setTimeout(streamLogs, 1000);
    } else {
        // Log stream completed, unlock Physician gatekeeper actions
        document.getElementById('btnApprove').disabled = false;
        document.getElementById('btnReject').disabled = false;
    }
}

function appendLog(entry) {
    const container = document.getElementById('terminalLogs');
    if (!container) return;
    const logRow = document.createElement('div');
    logRow.className = 'log-entry';

    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}.${(now.getMilliseconds()/10).toFixed(0).padStart(2,'0')}`;
    
    let classType = 'info';
    if (entry.type === 'alert') classType = 'warn';
    if (entry.type === 'action') classType = 'success';
    if (entry.type === 'system') classType = 'ts';

    logRow.innerHTML = `<span class="ts">[${timeStr}]</span><span class="${classType}">${entry.text}</span>`;
    container.appendChild(logRow);
    container.scrollTop = container.scrollHeight;
}

function appendBubble(dlg) {
    const container = document.getElementById('dialogContainer');
    if (!container) return;
    const bubble = document.createElement('div');
    bubble.className = `bubble bubble-${dlg.sender}`;
    
    let icon = 'fa-user';
    if (dlg.sender === 'robot') icon = 'fa-robot';
    if (dlg.sender === 'doctor') icon = 'fa-user-doctor';

    bubble.innerHTML = `
        <div class="author"><i class="fa-solid ${icon}"></i> ${dlg.name}</div>
        <div>${dlg.text}</div>
    `;
    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;
}

function approveEHR() {
    appendLog({ type: "system", text: "Remote consent received: APPROVED BY PHYSICIAN." });
    appendLog({ type: "mcp", text: "MCP Server: JSON-RPC request to tool 'update_clinical_status' validated." });
    appendLog({ type: "mcp", text: "FHIR: Schema check passed. Updating standard_ehr.json..." });
    appendLog({ type: "action", text: "COMMIT SUCCESS: Patient database updated successfully! Audit log signed." });

    appendBubble({
        sender: "doctor",
        name: "Dr. Ali Raza",
        text: "Update authorized. Record updated successfully."
    });

    document.getElementById('btnApprove').disabled = true;
    document.getElementById('btnReject').disabled = true;
}

function rejectEHR() {
    appendLog({ type: "alert", text: "Remote consent received: REJECTED BY PHYSICIAN." });
    appendLog({ type: "mcp", text: "MCP Server: Action aborted. Rollback initiated." });
    appendLog({ type: "system", text: "EHR: Database file locked. No changes committed." });

    appendBubble({
        sender: "doctor",
        name: "Dr. Ali Raza",
        text: "Update rejected. Please reassess Mrs. Jenkins' comfort before making any changes."
    });

    document.getElementById('btnApprove').disabled = true;
    document.getElementById('btnReject').disabled = true;
}

// Silero VAD Visual Monitor (Dynamic Wave Animation)
function drawAudioWave() {
    const container = document.getElementById('waveContainer');
    if (!container) return;
    container.innerHTML = "";
    const numBars = 24;
    for (let i = 0; i < numBars; i++) {
        const bar = document.createElement('div');
        bar.className = 'wave-bar';
        container.appendChild(bar);
    }

    setInterval(() => {
        const bars = document.querySelectorAll('.wave-bar');
        const isSpeaking = currentScenarioIndex === 0 || currentScenarioIndex === 2;
        const statusEl = document.getElementById('vadStatus');
        if (statusEl) {
            statusEl.textContent = isSpeaking ? "SPEECH DETECTED" : "SILENCE (WAITING)";
            statusEl.style.color = isSpeaking ? "var(--success)" : "var(--text-muted)";
        }

        bars.forEach(bar => {
            const rnd = isSpeaking ? Math.random() * 80 + 10 : Math.random() * 10 + 5;
            bar.style.height = `${rnd}%`;
            bar.style.backgroundColor = isSpeaking ? 'var(--primary)' : 'rgba(255,255,255,0.1)';
        });
    }, 100);
}

// Camera Feed Face Tracking Overlay Line Renderer
function runCameraCanvasOverlay() {
    const canvas = document.getElementById('canvasFx');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = canvas.width = canvas.offsetWidth;
    let h = canvas.height = canvas.offsetHeight;

    window.addEventListener('resize', () => {
        if(canvas) {
            w = canvas.width = canvas.offsetWidth;
            h = canvas.height = canvas.offsetHeight;
        }
    });

    function draw() {
        if (!canvas) return;
        ctx.clearRect(0, 0, w, h);
        const isDiscomfort = currentScenarioIndex === 1;

        ctx.strokeStyle = isDiscomfort ? 'rgba(248, 113, 113, 0.25)' : 'rgba(56, 189, 248, 0.15)';
        ctx.lineWidth = 1;

        ctx.strokeRect(w/2 - 50, h/2 - 60, 100, 120);

        ctx.fillStyle = isDiscomfort ? '#f87171' : '#38bdf8';
        const landmarks = [
            {x: w/2 - 20, y: h/2 - 30}, {x: w/2 + 20, y: h/2 - 30},
            {x: w/2, y: h/2},
            {x: w/2 - 25, y: h/2 + 25}, {x: w/2 + 25, y: h/2 + 25}
        ];

        landmarks.forEach(pt => {
            ctx.beginPath();
            ctx.arc(pt.x + (Math.random()*2 - 1), pt.y + (Math.random()*2 - 1), 2, 0, Math.PI*2);
            ctx.fill();
        });

        const bracketSize = 15;
        ctx.beginPath();
        ctx.moveTo(20, 20 + bracketSize); ctx.lineTo(20, 20); ctx.lineTo(20 + bracketSize, 20);
        ctx.moveTo(w - 20, 20 + bracketSize); ctx.lineTo(w - 20, 20); ctx.lineTo(w - 20 - bracketSize, 20);
        ctx.moveTo(20, h - 20 - bracketSize); ctx.lineTo(20, h - 20); ctx.lineTo(20 + bracketSize, h - 20);
        ctx.moveTo(w - 20, h - 20 - bracketSize); ctx.lineTo(w - 20, h - 20); ctx.lineTo(w - 20 - bracketSize, h - 20);
        ctx.stroke();

        requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
}

// Smart Video fallback initializer
function initializeVideoFallback() {
    const video = document.getElementById('feedVideo');
    const image = document.getElementById('feedImg');
    
    if (video && image) {
        // Try playing the video
        video.addEventListener('playing', () => {
            image.style.display = 'none';
            video.style.display = 'block';
        });

        // Trigger loading and playback
        video.load();
        video.play().catch(err => {
            console.log("Video playback fell back to static image. To activate video, add assets/robot_video.mp4.");
        });
    }
}
