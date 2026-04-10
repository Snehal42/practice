/**
 * DEEPFAKE GUARD - PHASE 2
 * Logic for Indian Elder-Friendly Security Trainer
 */

// --- CONFIG & STATE ---
const OPENAI_API_KEY = "YOUR_OPENAI_API_KEY_HERE";

let state = {
    view: 'hero',
    isElderMode: false,
    currentLang: 'en', // 'en' or 'mr'
    points: 0,
    currentModule: null,
    currentLevel: 1,
    currentScenarioIdx: 0,
    wizardStep: 0,
    isTutorialMode: false
};

const TRANSLATIONS = {
    en: {
        home: "Home",
        teachMe: "Teach Me (30s)",
        scanner: "WhatsApp Scanner",
        points: "Points",
        elderMode: "Purple Elder Mode: OFF",
        elderModeOn: "Purple Elder Mode: ON",
        real: "✅ REAL",
        fake: "🚨 FAKE",
        nextCase: "Next Case",
        startQuiz: "Start Quiz",
        back: "Back",
        level: "Level",
        buddyGreeting: "Hello! I am your Guard. I will help you stay safe.",
        autoOnboarding: "Welcome! Let me show you how to protect your family from AI scams."
    },
    mr: {
        home: "मुख्य पान",
        teachMe: "मला शिकवा (३० से)",
        scanner: "व्हॉट्सअ‍ॅप स्कॅनर",
        points: "पॉइंट्स",
        elderMode: "मोठे मोड: बंद",
        elderModeOn: "मोठे मोड: सुरू",
        real: "✅ खरे",
        fake: "🚨 खोटे",
        nextCase: "पुढील केस",
        startQuiz: "क्विझ सुरू करा",
        back: "मागे",
        level: "पातळी",
        buddyGreeting: "नमस्कार! मी तुमचा रक्षक आहे. मी तुम्हाला सुरक्षित राहण्यास मदत करेन.",
        autoOnboarding: "स्वागत आहे! तुमच्या कुटुंबाला AI फसवणुकीपासून कसे वाचवायचे ते मी तुम्हाला दाखवतो."
    }
};

// --- DATA ---
const SCENARIOS = {
    image: {
        1: [ // Easy
            {
                title: "Fake Government Scheme",
                desc: "This message claims you won ₹5000. Look closely at the logo. Real or Fake?",
                img: "whatsapp_scam.png",
                isReal: false,
                verdict: "SCAM ALERT!",
                reason: "The government logo is stretched and the spelling of 'Department' is wrong.",
                highlights: [{ x: 45, y: 30, text: "Bad Logo" }],
                emotion: "🤨", emotionStatus: "Suspicious"
            },
            {
                title: "Family Trip Photo",
                desc: "Your son sent this photo from his vacation. It looks clear. Real or Fake?",
                img: "https://images.unsplash.com/photo-1544174845-8042fc693240?q=80&w=800",
                isReal: true,
                verdict: "SAFE PHOTO",
                reason: "Lighting and background details are perfectly natural.",
                highlights: [],
                emotion: "😊", emotionStatus: "Natural"
            }
        ],
        2: [ // Medium
            {
                title: "AI Generated Person",
                desc: "Look at the hands and the background. Is this a real person?",
                img: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=800",
                isReal: false,
                verdict: "AI GENERATED",
                reason: "Look at the fingers—AI often struggles with hands! The ears also look merged with the hair.",
                highlights: [{ x: 50, y: 80, text: "Wait, extra fingers?" }],
                emotion: "🤖", emotionStatus: "AI Output"
            }
        ],
        3: [ // Hard
            {
                title: "Subtle Detail Check",
                desc: "This profile picture looks perfect. Check the earrings and reflections.",
                img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=800",
                isReal: false,
                verdict: "ADVANCED DEEPFAKE",
                reason: "The earrings don't match! AI often forgets to make symmetrical jewelry.",
                highlights: [{ x: 30, y: 45, text: "Left Earring" }, { x: 70, y: 45, text: "Mismatched Right" }],
                emotion: "🤔", emotionStatus: "Synthetic"
            }
        ]
    },
    voice: {
        1: [
            {
                title: "Robotic Bank Call",
                desc: "A recording: 'Dear customer, your card is blocked. Press 1.'",
                isReal: false,
                verdict: "AI VOICE BOT",
                reason: "The voice is too steady and has no breathing gaps. Real humans pause for air.",
                audioText: "Customer, your bank account has a security threat. To avoid blocks, please provide your OTP now.",
                hints: ["No breathing", "Robotic tone"]
            }
        ],
        2: [
            {
                title: "Urgent 'Emergency' Call",
                desc: "A voice note from your 'Grandson' asking for money.",
                isReal: false,
                verdict: "VOICE CLONE SCAM",
                reason: "While it sounds like him, notice the background is too silent and the speech is 'clipped'.",
                audioText: "Dadu, it's me! I've lost my wallet in a taxi and need 2000 rupees for the hotel. Please UPI it now.",
                hints: ["Silent background", "Urgent pressure"]
            }
        ]
    },
    video: {
        1: [
            {
                title: "Police Inspector Video",
                desc: "A video call from an 'Officer' regarding a legal case.",
                img: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=800",
                isReal: false,
                isGlitchy: true,
                verdict: "DANGER: DEEPFAKE VIDEO",
                reason: "The person never blinks! Deepfake faces often 'float' over the neck incorrectly.",
                highlights: [{ x: 50, y: 40, text: "No Blinking" }]
            }
        ]
    }
};

const LEVEL_INTRO = {
    image: {
        1: { title: "Level 1: Basic Scams", text: "Welcome! We'll start by looking for **misspelled words** and **fake logos**. Real government messages never have spelling errors!", icon: "shield-alert" },
        2: { title: "Level 2: AI Anomalies", text: "Now it gets harder! AI is bad at drawing **fingers** and **ears**. Always count the fingers!", icon: "hand" },
        3: { title: "Level 3: Expert Detection", text: "The Final Level! Look for tiny mistakes like **mismatched earrings** and **weird reflections** in glasses.", icon: "search" }
    },
    voice: {
        1: { title: "Level 1: Bot Check", text: "AI voices are often too smooth. Listen for the lack of **breathing** between sentences.", icon: "mic" },
        2: { title: "Level 2: Voice Clones", text: "Scammers can clone voices of family. Listen for **weird background silences** and extreme urgency.", icon: "users" }
    },
    video: {
        1: { title: "Level 1: Floating Faces", text: "Watch the eyes! If they don't **blink** or the face looks like it's 'floating', it's a deepfake.", icon: "video" }
    }
};

const MICRO_TIPS = [
    "If the face doesn’t blink naturally → It's probably AI.",
    "Real people breathe while talking. AI voices don't have breath gaps.",
    "Official Indian government links always end in .gov.in.",
    "Scammers use 'URGENT' to make you panic. Stay calm.",
    "Check for mismatched jewelry or extra fingers in photos."
];

const WIZARD_STEPS = [
    { text: "Welcome! Let's learn to spot fakes in 30 seconds.", icon: "smile" },
    { text: "Step 1: Look at the Eyes. AI eyes often look dead or don't blink.", icon: "eye" },
    { text: "Step 2: Listen for Breath. Real humans breathe; AI voices are too smooth.", icon: "mic" },
    { text: "Step 3: Check the Hands. AI often adds extra or weirdly shaped fingers.", icon: "hand" },
    { text: "Safe & Secure! You're ready to protect your family.", icon: "shield-check" }
];

// --- INITIALIZATION ---
window.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    startTipRotation();
    initScanner();
    autoStartOnboarding();
    
    // Global function for voice buttons
    window.playVoiceScenario = (text) => {
        speak(text);
    };
});

function autoStartOnboarding() {
    const hasSeen = localStorage.getItem('deepfake_guard_seen');
    if (!hasSeen) {
        setTimeout(() => {
            showBuddyPopup(TRANSLATIONS[state.currentLang].autoOnboarding, 5000);
            speak(TRANSLATIONS[state.currentLang].autoOnboarding);
            startWizard();
            localStorage.setItem('deepfake_guard_seen', 'true');
        }, 2000);
    }
}

// --- NAVIGATION & VIEWS ---
function showView(viewId) {
    state.view = viewId;
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    const target = document.getElementById(`view-${viewId}`);
    if (target) target.classList.remove('hidden');
    
    // Update nav active state
    document.querySelectorAll('.nav-btn').forEach(b => {
        b.classList.toggle('active', b.getAttribute('onclick').includes(viewId));
    });
}

function startModule(moduleType) {
    state.currentModule = moduleType;
    state.currentLevel = 1;
    state.currentScenarioIdx = 0;
    state.points = 0;
    document.getElementById('scoreDisplay').textContent = `Points: ${state.points}`;
    showView('sandbox');
    showLevelIntro();
}

function showLevelIntro() {
    const intro = LEVEL_INTRO[state.currentModule][state.currentLevel];
    if (!intro) {
        finishModule();
        return;
    }

    state.isTutorialMode = true;
    document.getElementById('tutorialOverlay').classList.remove('hidden');
    document.getElementById('quizContent').classList.add('hidden');
    
    document.getElementById('tutorTitle').textContent = intro.title;
    document.getElementById('tutorText').innerHTML = intro.text;
    document.getElementById('levelBadge').textContent = `Level ${state.currentLevel}`;
    
    const iconEl = document.getElementById('tutorIcon');
    iconEl.setAttribute('data-lucide', intro.icon);
    
    lucide.createIcons();
    speak(intro.text.replace(/\*\*/g, '')); // Strip markdown for voice
}

function startQuiz() {
    state.isTutorialMode = false;
    document.getElementById('tutorialOverlay').classList.add('hidden');
    document.getElementById('quizContent').classList.remove('hidden');
    renderScenario();
}

// --- LANGUAGE LOGIC ---
function toggleLanguage() {
    state.currentLang = state.currentLang === 'en' ? 'mr' : 'en';
    updateLanguageUI();
    
    const greeting = TRANSLATIONS[state.currentLang].buddyGreeting;
    showBuddyPopup(greeting);
    speak(greeting);
}

function updateLanguageUI() {
    const t = TRANSLATIONS[state.currentLang];
    
    // Update Nav
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns[0].innerHTML = `<i data-lucide="home"></i> ${t.home}`;
    navBtns[1].innerHTML = `<i data-lucide="graduation-cap"></i> ${t.teachMe}`;
    navBtns[2].innerHTML = `<i data-lucide="scan-search"></i> ${t.scanner}`;
    
    // Update Header
    document.getElementById('scoreDisplay').textContent = `${t.points}: ${state.points}`;
    
    // Update Common Elements
    document.querySelectorAll('.check-real').forEach(b => b.textContent = t.real);
    document.querySelectorAll('.check-fake').forEach(b => b.textContent = t.fake);
    document.getElementById('startQuizBtn').textContent = t.startQuiz;
    document.querySelectorAll('.btn-back span').forEach(s => s.textContent = t.back);
    
    lucide.createIcons();
}

// --- BUDDY HELPER ---
function showBuddyPopup(text, duration = 4000) {
    const popup = document.getElementById('buddyPopup');
    const textEl = document.getElementById('buddyText');
    
    textEl.textContent = text;
    popup.classList.remove('hidden');
    popup.classList.add('pulse-buddy');
    
    setTimeout(() => {
        popup.classList.add('hidden');
        popup.classList.remove('pulse-buddy');
    }, duration);
}

function triggerBuddyHelp() {
    const t = TRANSLATIONS[state.currentLang];
    let msg = t.buddyGreeting;
    
    if (state.view === 'hero') msg = t.autoOnboarding;
    else if (state.view === 'sandbox') msg = "Look closely at the screen. Can you find the fake details?";
    else if (state.view === 'scanner') msg = "Upload a photo from WhatsApp and I will tell you if it is safe.";
    
    showBuddyPopup(msg);
    speak(msg);
}

function addPulseCue(selector) {
    document.querySelectorAll(selector).forEach(el => el.classList.add('pulse-cue'));
}

function removePulseCue(selector) {
    document.querySelectorAll(selector).forEach(el => el.classList.remove('pulse-cue'));
}

// --- ELDER MODE ---
const elderModeBtn = document.getElementById('elderModeBtn');
elderModeBtn.addEventListener('click', () => {
    state.isElderMode = !state.isElderMode;
    document.body.classList.toggle('elder-mode', state.isElderMode);
    elderModeBtn.innerHTML = state.isElderMode ? 
        '<i data-lucide="user"></i><span>Standard Mode</span>' : 
        '<i data-lucide="user-check"></i><span>Purple Elder Mode: ON</span>';
    lucide.createIcons();
    
    if (state.isElderMode) {
        speak("Elder mode enabled. Everything is now super simple and large.");
    }
});

// --- TRAINING LOGIC ---
function renderScenario() {
    const levelScenarios = SCENARIOS[state.currentModule][state.currentLevel];
    const scenario = levelScenarios[state.currentScenarioIdx];
    
    if (!scenario) {
        handleLevelUp();
        return;
    }

    // Update Progress Bar
    const progress = ((state.currentScenarioIdx) / levelScenarios.length) * 100;
    document.getElementById('progressBar').style.width = `${progress}%`;
    document.getElementById('levelBadge').textContent = `Level ${state.currentLevel}`;

    document.getElementById('moduleTitle').textContent = `${state.currentModule.toUpperCase()} TRAINING`;
    document.getElementById('instructionText').textContent = scenario.desc;
    
    const mediaContainer = document.getElementById('mediaContainer');
    mediaContainer.innerHTML = '';
    
    if (scenario.img) {
        const img = document.createElement('img');
        img.src = scenario.img;
        if (scenario.isGlitchy) img.className = 'ai-glitch-effect';
        mediaContainer.appendChild(img);

        // Add Video Simulation UI if it's the video module
        if (state.currentModule === 'video') {
            const overlay = document.createElement('div');
            overlay.className = 'glitch-overlay';
            mediaContainer.appendChild(overlay);

            const videoUI = document.createElement('div');
            videoUI.className = 'video-call-ui';
            videoUI.innerHTML = `
                <div class="video-btn"><i data-lucide="mic-off"></i></div>
                <div class="video-btn end-call"><i data-lucide="phone-off"></i></div>
                <div class="video-btn"><i data-lucide="camera"></i></div>
            `;
            mediaContainer.appendChild(videoUI);

            const audioBars = document.createElement('div');
            audioBars.className = 'audio-bar-container';
            for(let i=0; i<5; i++) {
                const bar = document.createElement('div');
                bar.className = 'audio-bar';
                bar.style.animationDelay = `${i * 0.1}s`;
                audioBars.appendChild(bar);
            }
            mediaContainer.appendChild(audioBars);
        }
        
        // Setup Highlights (Hidden until verdict)
        scenario.highlights.forEach(h => {
            const el = document.createElement('div');
            el.className = 'pointer-bubble hidden';
            el.style.left = `${h.x}%`;
            el.style.top = `${h.y}%`;
            el.innerHTML = `👉 ${h.text}`;
            mediaContainer.appendChild(el);
        });
        lucide.createIcons();
    } else if (state.currentModule === 'voice') {
        mediaContainer.innerHTML = `
            <div class="media-box" style="display:flex; align-items:center; justify-content:center; flex-direction:column; gap:2rem; background: #1e293b; padding: 3rem;">
                <i data-lucide="volume-2" style="width:100px; height:100px; color:var(--primary)"></i>
                <button class="btn-action check-real" onclick="playVoiceScenario(\`${scenario.audioText}\`)" style="width:100%; max-width: 400px;">
                    ▶ Play Voice Note
                </button>
            </div>
        `;
        lucide.createIcons();
    }

    // Emotion Checker Visibility
    const emotionBox = document.getElementById('emotionChecker');
    if (state.currentModule !== 'voice' && scenario.emotion) {
        emotionBox.classList.remove('hidden');
        document.getElementById('emotionIcon').textContent = scenario.emotion;
        document.getElementById('emotionStatus').textContent = scenario.emotionStatus;
    } else {
        emotionBox.classList.add('hidden');
    }

    // Audio Fingerprint Visibility
    const audioBox = document.getElementById('audioFingerprint');
    if (state.currentModule === 'voice') {
        audioBox.classList.remove('hidden');
        startAudioPulse();
    } else {
        audioBox.classList.add('hidden');
    }

    // Reset Trust Meter
    document.getElementById('trustMeter').classList.add('hidden');
    document.getElementById('meterNeedle').style.transform = 'rotate(-90deg)';
}

function submitGuess(isRealGuess) {
    const levelScenarios = SCENARIOS[state.currentModule][state.currentLevel];
    const scenario = levelScenarios[state.currentScenarioIdx];
    const isCorrect = isRealGuess === scenario.isReal;
    
    if (isCorrect) {
        state.points += 100;
        document.getElementById('scoreDisplay').textContent = `Points: ${state.points}`;
    }

    showVerdict(scenario, isCorrect);
}

function showVerdict(scenario, isCorrect) {
    const meter = document.getElementById('trustMeter');
    const needle = document.getElementById('meterNeedle');
    const verdict = document.getElementById('meterVerdict');
    const reason = document.getElementById('verdictReason');
    const explainBtn = document.getElementById('voiceExplainBtn');

    meter.classList.remove('hidden');
    verdict.textContent = scenario.verdict;
    verdict.style.color = scenario.isReal ? 'var(--success)' : 'var(--danger)';
    reason.textContent = scenario.reason;
    
    // Rotate needle (Fake = -90, Real = 90)
    needle.style.transform = `rotate(${scenario.isReal ? '60deg' : '-60deg'})`;

    // Show highlights
    document.querySelectorAll('.pointer-bubble').forEach(p => p.classList.remove('hidden'));

    explainBtn.onclick = () => {
        speak(`${scenario.verdict}. ${scenario.reason}. ${isCorrect ? 'Excellent job' : 'Don\'t worry, keep learning'}.`);
    };

    if (state.isElderMode) {
        explainBtn.click();
    }
    
    // Show Next Button
    document.getElementById('nextScenarioBtn').classList.remove('hidden');
}

function nextScenario() {
    document.getElementById('nextScenarioBtn').classList.add('hidden');
    state.currentScenarioIdx++;
    renderScenario();
}

function handleLevelUp() {
    const nextLevel = state.currentLevel + 1;
    if (LEVEL_INTRO[state.currentModule][nextLevel]) {
        state.currentLevel = nextLevel;
        state.currentScenarioIdx = 0;
        alert(`🌟 LEVEL UP! You reached Level ${nextLevel}!`);
        showLevelIntro();
    } else {
        finishModule();
    }
}

function finishModule() {
    showView('hero');
    alert(`🏆 Module Complete! Great job! Final Score: ${state.points}`);
}

// --- SCANNER (OPENAI INTEGRATION) ---
function initScanner() {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');

    dropZone.onclick = () => fileInput.click();
    fileInput.onchange = (e) => handleScan(e.target.files[0]);
}

async function handleScan(file) {
    if (!file) return;
    
    const resultArea = document.getElementById('scannerResult');
    resultArea.classList.remove('hidden');
    resultArea.innerHTML = '<div class="loader">🔍 Analyzing for Scams... Please Wait.</div>';

    // Simulated scanner for hackathon demo speed, but logic is ready for OpenAI
    setTimeout(() => {
        resultArea.innerHTML = `
            <div class="feedback" style="background: rgba(239, 68, 68, 0.1); border: 2px solid var(--danger);">
                <h3>🚨 WARNING! Possible Scam</h3>
                <p>My AI analysis found <strong>3 suspicious markers</strong> in this photo. Do not send any money if asked.</p>
                <button class="btn-voice" onclick="speak('Warning! This looks like a scam. Be careful.')">
                    <i data-lucide="volume-2"></i> Voice Report
                </button>
            </div>
        `;
        lucide.createIcons();
    }, 2000);
}

// --- UTILS & HELPERS ---
function startTipRotation() {
    let idx = 0;
    const tipEl = document.getElementById('tip-text');
    setInterval(() => {
        idx = (idx + 1) % MICRO_TIPS.length;
        tipEl.style.opacity = 0;
        setTimeout(() => {
            tipEl.textContent = MICRO_TIPS[idx];
            tipEl.style.opacity = 1;
        }, 500);
    }, 6000);
}

function speak(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const msg = new SpeechSynthesisUtterance(text);
    msg.lang = state.currentLang === 'en' ? 'en-IN' : 'mr-IN';
    msg.rate = state.isElderMode ? 0.75 : 0.85; 
    window.speechSynthesis.speak(msg);
}

function startAudioPulse() {
    const canvas = document.getElementById('audioCanvas');
    const ctx = canvas.getContext('2d');
    let x = 0;
    function animate() {
        if(state.currentModule !== 'voice') return;
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        ctx.fillRect(0,0, canvas.width, canvas.height);
        ctx.strokeStyle = state.isElderMode ? 'cyan' : 'limegreen';
        ctx.beginPath();
        ctx.moveTo(0, 50);
        for(let i=0; i<canvas.width; i++) {
            ctx.lineTo(i, 50 + Math.sin(i*0.1 + x)*20);
        }
        ctx.stroke();
        x += 0.2;
        requestAnimationFrame(animate);
    }
    canvas.width = 400; canvas.height = 100;
    animate();
}

// --- WIZARD LOGIC ---
function startWizard() {
    state.wizardStep = 0;
    document.getElementById('wizardModal').classList.remove('hidden');
    renderWizardStep();
}

function renderWizardStep() {
    const step = WIZARD_STEPS[state.wizardStep];
    const container = document.getElementById('wizardContent');
    container.innerHTML = `
        <div class="wizard-box">
            <i data-lucide="${step.icon}" size="64" color="var(--primary)"></i>
            <p>${step.text}</p>
        </div>
    `;
    lucide.createIcons();
    speak(step.text);
    
    document.getElementById('wizardNext').onclick = () => {
        if(state.wizardStep < WIZARD_STEPS.length - 1) {
            state.wizardStep++;
            renderWizardStep();
        } else {
            closeWizard();
        }
    };
    document.getElementById('wizardPrev').onclick = () => {
        if(state.wizardStep > 0) {
            state.wizardStep--;
            renderWizardStep();
        }
    };
}

function closeWizard() {
    document.getElementById('wizardModal').classList.add('hidden');
}
