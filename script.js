/* 
   ------------------------------------------------------------
   ✦ CUSTOMIZE YOUR ROMANTIC SURPRISE WEBSITE HERE ✦
   ------------------------------------------------------------
*/

const CONFIG = {
    // 1. 6-digit passcode to unlock (default: 442211)
    password: "442211",

    // 2. The birthday date to display
    birthdayDate: "June 18",

    // 3. Romantic birthday wishes text on the surprise screen
    wishText: "Happy Birthday to the one who holds the key to my heart. May your day be as beautiful, radiant, and sweet as you are to me. You make every single moment of my life feel like a fairytale, and I am so grateful to have you. Here's to celebrating you today and forever! ❤️",

    // 4. Personal Love Letter message (Types out character-by-character)
    letterText: `My Dearest,

From the moment you walked into my life, everything changed. You brought color to my world, warmth to my coldest days, and a love so deep that it fills my heart completely.

Today is all about you—the most beautiful, caring, and wonderful person I know. I want to thank you for every smile, every laugh, and every quiet moment we've shared. You are my home, my anchor, and my greatest adventure.

As you blow out your candles today, know that my only wish is to make you the happiest person on earth. I love you more than words can ever express.

Happy Birthday, my love. ✦`,

    // 5. Signature at the bottom of the love letter
    signatureName: "Your Love"
};


/* 
   ------------------------------------------------------------
   ✦ APP LOGIC & ENGINE ✦
   ------------------------------------------------------------
*/

document.addEventListener("DOMContentLoaded", () => {
    // Set up the static date and dynamic day of the week on Screen 2
    const dateText = CONFIG.birthdayDate;
    const yearStr = new Date().getFullYear();
    const clockDateEl = document.getElementById("reveal-clock-date");
    const clockDayEl = document.getElementById("reveal-clock-day");
    
    if (clockDateEl) clockDateEl.textContent = `${dateText}, ${yearStr}`;
    
    try {
        const tempDate = new Date(`${dateText}, ${yearStr}`);
        if (!isNaN(tempDate.getTime())) {
            const dayOfWeek = tempDate.toLocaleDateString("en-US", { weekday: "long" });
            if (clockDayEl) clockDayEl.textContent = dayOfWeek;
        }
    } catch (e) {
        console.error("Error formatting date:", e);
    }

    // Inject customizable text elements into HTML
    document.getElementById("birthday-wishes-text").textContent = CONFIG.wishText;
    document.querySelector(".signature-name").textContent = CONFIG.signatureName;

    // Screen Transitions State
    const screens = {
        landing: document.getElementById("screen-landing"),
        dateReveal: document.getElementById("screen-date-reveal"),
        loading: document.getElementById("screen-loading"),
        surprise: document.getElementById("screen-surprise")
    };

    // UI Interactive Elements
    const pinDots = Array.from(document.querySelectorAll(".pin-dot"));
    const keypadButtons = Array.from(document.querySelectorAll(".keypad-btn"));
    const passwordError = document.getElementById("password-error");
    const openLetterBtn = document.getElementById("open-letter-btn");
    const closeLetterBtn = document.getElementById("close-modal-btn");
    const letterModal = document.getElementById("love-letter-modal");
    const envelopeContainer = document.getElementById("envelope-wrapper");
    const typewriterText = document.getElementById("typewriter-text");
    const envelopePrompt = document.getElementById("envelope-prompt");

    // Passcode State
    let enteredPin = "";

    // Landing Screen Background Canvas Particle Effect
    const landingCanvas = document.getElementById("landing-particle-canvas");
    const landingCtx = landingCanvas ? landingCanvas.getContext("2d") : null;
    let landingParticles = [];
    let landingAnimFrameId = null;
    let landingEffectActive = true;

    function resizeLandingCanvas() {
        if (landingCanvas) {
            landingCanvas.width = window.innerWidth;
            landingCanvas.height = window.innerHeight;
        }
    }
    
    if (landingCanvas) {
        window.addEventListener("resize", resizeLandingCanvas);
        resizeLandingCanvas();
    }

    class LandingParticle {
        constructor() {
            this.reset(true);
        }

        reset(init = false) {
            if (!landingCanvas) return;
            this.x = Math.random() * landingCanvas.width;
            this.y = init ? Math.random() * landingCanvas.height : landingCanvas.height + 20;
            this.size = 6 + Math.random() * 12;
            this.speedX = (Math.random() - 0.5) * 0.4;
            this.speedY = -(0.3 + Math.random() * 0.7);
            this.opacity = 0.1 + Math.random() * 0.45;
            this.type = Math.random() > 0.45 ? "sparkle" : "heart";
            this.color = Math.random() > 0.5 ? "rgba(255, 77, 128, 0.45)" : "rgba(255, 215, 0, 0.35)"; // soft rose or gold
        }

        update() {
            if (!landingCanvas) return;
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.y < -20 || this.x < -20 || this.x > landingCanvas.width + 20) {
                this.reset(false);
            }
        }

        draw() {
            if (!landingCtx) return;
            if (this.type === "heart") {
                drawHeartShape(landingCtx, this.x, this.y, this.size, this.opacity, this.color);
            } else {
                drawSparkleShape(landingCtx, this.x, this.y, this.size / 2.5, this.opacity, this.color);
            }
        }
    }

    function drawHeartShape(ctx, x, y, size, opacity, color) {
        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x - size / 2, y - size / 2, x - size, y + size / 3, x, y + size);
        ctx.bezierCurveTo(x + size, y + size / 3, x + size / 2, y - size / 2, x, y);
        ctx.fill();
        ctx.restore();
    }

    function drawSparkleShape(ctx, x, y, radius, opacity, color) {
        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.shadowBlur = 8;
        ctx.shadowColor = color;
        ctx.fill();
        ctx.restore();
    }

    function initLandingParticles() {
        if (!landingCanvas) return;
        landingParticles = [];
        const particleCount = 45;
        for (let i = 0; i < particleCount; i++) {
            landingParticles.push(new LandingParticle());
        }
        loopLandingParticles();
    }

    function loopLandingParticles() {
        if (!landingEffectActive || !landingCtx || !landingCanvas) return;
        landingAnimFrameId = requestAnimationFrame(loopLandingParticles);
        landingCtx.clearRect(0, 0, landingCanvas.width, landingCanvas.height);
        landingParticles.forEach(p => {
            p.update();
            p.draw();
        });
    }

    if (landingCanvas) {
        initLandingParticles();
    }

    // Event Listeners
    keypadButtons.forEach(btn => {
        btn.addEventListener("click", () => handleKeypadInput(btn.getAttribute("data-val")));
    });

    document.addEventListener("keydown", handleKeyboardInput);

    openLetterBtn.addEventListener("click", showLetterModal);
    closeLetterBtn.addEventListener("click", hideLetterModal);
    envelopeContainer.addEventListener("click", toggleEnvelope);



    // Dynamic Orbs Mouse Follower (subtle parallax)
    document.addEventListener("mousemove", (e) => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        
        const orb1 = document.getElementById("bg-orb-1");
        const orb2 = document.getElementById("bg-orb-2");
        const orb3 = document.getElementById("bg-orb-3");
        
        if (orb1) orb1.style.transform = `translate(${x * 50}px, ${y * 50}px)`;
        if (orb2) orb2.style.transform = `translate(${x * -60}px, ${y * -60}px)`;
        if (orb3) orb3.style.transform = `translate(${x * 40}px, ${y * 40}px)`;
    });

    /* --- Screen Navigation --- */
    function showScreen(screenToShow) {
        Object.values(screens).forEach(screen => {
            if (screen) screen.classList.remove("active");
        });
        if (screenToShow) {
            screenToShow.classList.add("active");
            if (screenToShow === screens.surprise) {
                document.body.classList.add("surprise-active");
            } else {
                document.body.classList.remove("surprise-active");
            }
        }
    }

    /* --- Centered Live Digital Clock --- */
    let clockTimer = null;

    function startClock() {
        function updateClock() {
            const now = new Date();
            let hours = now.getHours();
            let minutes = now.getMinutes();
            let seconds = now.getSeconds();
            const ampm = hours >= 12 ? 'PM' : 'AM';
            
            hours = hours % 12;
            hours = hours ? hours : 12; // convert hour 0 to 12
            minutes = minutes < 10 ? '0' + minutes : minutes;
            seconds = seconds < 10 ? '0' + seconds : seconds;
            
            const timeStr = `${hours}:${minutes}:${seconds} ${ampm}`;
            const clockTimeEl = document.getElementById("reveal-clock-time");
            if (clockTimeEl) clockTimeEl.textContent = timeStr;
        }
        updateClock();
        if (clockTimer) clearInterval(clockTimer);
        clockTimer = setInterval(updateClock, 1000);
    }

    function stopClock() {
        if (clockTimer) {
            clearInterval(clockTimer);
            clockTimer = null;
        }
    }

    /* --- Keypad PIN Input Handler --- */
    function handleKeypadInput(val) {
        if (val === "back") {
            enteredPin = enteredPin.slice(0, -1);
            updatePinDots();
            passwordError.classList.add("hidden");
            playTickSound(600);
        } else {
            if (enteredPin.length < 6) {
                enteredPin += val;
                updatePinDots();
                passwordError.classList.add("hidden");
                playTickSound(800 + enteredPin.length * 50); // slight scale frequency feedback

                if (enteredPin.length === 6) {
                    setTimeout(validatePasscode, 250); // small delay to let user see final dot fill
                }
            }
        }
    }

    /* --- Keyboard Input Support --- */
    function handleKeyboardInput(e) {
        // Only trigger keyboard support when Landing screen is active
        if (!screens.landing.classList.contains("active")) return;

        if ((e.key >= "0" && e.key <= "9") || e.key === ".") {
            handleKeypadInput(e.key);
        } else if (e.key === "Backspace") {
            handleKeypadInput("back");
        }
    }

    /* --- Update Dots Display --- */
    function updatePinDots() {
        pinDots.forEach((dot, idx) => {
            if (idx < enteredPin.length) {
                dot.classList.add("filled");
            } else {
                dot.classList.remove("filled");
            }
        });
    }

    /* --- Validate passcode PIN --- */
    function validatePasscode() {
        if (enteredPin === CONFIG.password) {
            passwordError.classList.add("hidden");
            playUnlockChime();
            
            // Stop landing background animations to free CPU
            landingEffectActive = false;
            if (landingAnimFrameId) cancelAnimationFrame(landingAnimFrameId);
            
            // Wait 250ms and proceed to Screen 2: Date Reveal
            showScreen(screens.dateReveal);
            startClock();
            
            // Wait 3.5 seconds on Date Reveal, then go directly to Celebration
            setTimeout(() => {
                stopClock();
                triggerCelebration();
            }, 3500);
        } else {
            // Shake and error dots
            const dotsContainer = document.getElementById("pin-indicator");
            if (dotsContainer) dotsContainer.classList.add("shake");
            pinDots.forEach(dot => dot.classList.add("error-dot"));
            passwordError.classList.remove("hidden");
            
            playErrorBuzz();

            setTimeout(() => {
                if (dotsContainer) dotsContainer.classList.remove("shake");
                pinDots.forEach(dot => {
                    dot.classList.remove("error-dot");
                    dot.classList.remove("filled");
                });
                enteredPin = "";
            }, 600);
        }
    }

    /* --- Audio Tick sound (Feedback on PIN click) --- */
    function playTickSound(frequency) {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.type = "sine";
            osc.frequency.setValueAtTime(frequency, ctx.currentTime);
            
            gain.gain.setValueAtTime(0.015, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.start();
            osc.stop(ctx.currentTime + 0.05);
        } catch (e) {
            // audio context blocked or unsupported
        }
    }

    /* --- Audio Error buzz --- */
    function playErrorBuzz() {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(100, ctx.currentTime);
            
            gain.gain.setValueAtTime(0.04, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.22);
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.start();
            osc.stop(ctx.currentTime + 0.25);
        } catch (e) {
            // audio blocked
        }
    }



    /* --- Screen 4: Loading Screen --- */
    let loadingTimer;
    let loadingProgress = 0;
    const progressFill = document.getElementById("progress-bar-fill");
    const progressStatus = document.getElementById("progress-status");

    const loadingPhrases = [
        "Unpacking sweet memories... 🌸",
        "Polishing photos... ✨",
        "Lighting up fireworks... 🎇",
        "Blowing balloons... 🎈",
        "Writing letters... 💌",
        "Creating birthday magic... ❤️"
    ];

    function startLoadingScreen() {
        showScreen(screens.loading);
        
        // Spawn continuous background confetti during loading screen
        // startConfetti();

        loadingTimer = setInterval(() => {
            loadingProgress += 5;
            progressFill.style.width = `${loadingProgress}%`;
            
            // Change text phrase based on progress
            const phraseIdx = Math.floor((loadingProgress / 100) * loadingPhrases.length);
            if (loadingPhrases[phraseIdx]) {
                progressStatus.textContent = `${loadingPhrases[phraseIdx]} ${loadingProgress}%`;
            }

            if (loadingProgress >= 100) {
                clearInterval(loadingTimer);
                
                // Transition directly to Surprise Page
                setTimeout(() => {
                    stopConfetti();
                    triggerCelebration();
                }, 600);
            }
        }, 150);
    }

    /* --- Screen 5: Final Celebration --- */
    function triggerCelebration() {
        showScreen(screens.surprise);
        
        // Initialize lightweight floating hearts background
        initSurpriseHearts();

        // Start playing synth music
        // tryPlayMusic();
    }


    /* --- Programmatic Web Audio Synthesizer (Chimes & Music) --- */
    let audioCtx = null;
    let synthPlaying = false;
    let synthInterval = null;
    let analyserNode = null;
    const musicBtn = document.getElementById("music-toggle-btn");
    const musicBtnIcon = document.getElementById("music-btn-icon");
    const musicBtnText = document.getElementById("music-btn-text");

    musicBtn.addEventListener("click", () => {
        if (!synthPlaying) {
            startSynthMusic();
        } else {
            stopSynthMusic();
        }
    });

    // Sound chime played upon entering correct password
    function playUnlockChime() {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const now = ctx.currentTime;
            
            const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
            notes.forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                
                osc.type = "sine";
                osc.frequency.setValueAtTime(freq, now + idx * 0.12);
                
                gain.gain.setValueAtTime(0, now + idx * 0.12);
                gain.gain.linearRampToValueAtTime(0.2, now + idx * 0.12 + 0.05);
                gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.4);
                
                osc.connect(gain);
                gain.connect(ctx.destination);
                
                osc.start(now + idx * 0.12);
                osc.stop(now + idx * 0.12 + 0.5);
            });
        } catch (e) {
            console.log("Audio unlock chime blocked or unsupported by browser:", e);
        }
    }

    function tryPlayMusic() {
        // Automatically start the synth if browser permissions allow
        // Usually browser requires user interaction (clicking unlock button counts!)
        startSynthMusic();
    }

    // Melodic music box progression (Arpeggiated chords: Cmaj7 - Am7 - Fmaj7 - G7)
    const chords = [
        [130.81, 164.81, 196.00, 246.94], // Cmaj7 (C3, E3, G3, B3)
        [110.00, 130.81, 164.81, 196.00], // Am7 (A2, C3, E3, G3)
        [87.31, 130.81, 174.61, 220.00],  // Fmaj7 (F2, C3, F3, A3)
        [98.00, 146.83, 196.00, 246.94]   // G7 (G2, D3, G3, B3)
    ];

    const melodyNotes = [
        [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25], // C Major
        [220.00, 246.94, 261.63, 329.63, 392.00, 440.00, 523.25, 587.33], // A Minor
        [174.61, 196.00, 220.00, 261.63, 329.63, 349.23, 440.00, 523.25], // F Major
        [196.00, 220.00, 246.94, 293.66, 329.63, 392.00, 493.88, 587.33]  // G Dominant
    ];

    let step = 0;
    let chordIdx = 0;

    function startSynthMusic() {
        try {
            if (!audioCtx) {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                
                // Setup visualizer analyser
                analyserNode = audioCtx.createAnalyser();
                analyserNode.fftSize = 64;
                analyserNode.connect(audioCtx.destination);
            }

            if (audioCtx.state === "suspended") {
                audioCtx.resume();
            }

            synthPlaying = true;
            musicBtn.classList.add("playing");
            musicBtnIcon.textContent = "⏸";
            musicBtnText.textContent = "Pause Music";

            // Run sequencer interval (every 300ms)
            synthInterval = setInterval(playSequencerStep, 350);
            
            // Start Canvas Visualizer Animation loop
            animateVisualizer();
        } catch (error) {
            console.log("Could not start synth audio:", error);
        }
    }

    function stopSynthMusic() {
        synthPlaying = false;
        musicBtn.classList.remove("playing");
        musicBtnIcon.textContent = "▶";
        musicBtnText.textContent = "Play Music";

        if (synthInterval) {
            clearInterval(synthInterval);
            synthInterval = null;
        }
    }

    function playSequencerStep() {
        if (!audioCtx || !synthPlaying) return;

        const time = audioCtx.currentTime;

        // Play chord base notes on step 0 and step 8
        if (step % 8 === 0) {
            chordIdx = Math.floor(step / 8) % chords.length;
            const chord = chords[chordIdx];
            
            // Soft pad swell
            chord.forEach(freq => {
                playTone(freq, 0.05, 2.5, 0.04, "triangle");
            });
        }

        // Play a random sweet melody note inside the active key
        if (step % 2 === 0) {
            const scale = melodyNotes[chordIdx];
            const randomNote = scale[Math.floor(Math.random() * scale.length)];
            // Soft bells/chime sound
            playTone(randomNote, 0.01, 1.2, 0.08, "sine");
        }

        step++;
    }

    function playTone(freq, attack, release, volume, type) {
        if (!audioCtx || !analyserNode) return;

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        
        // Attack/Release envelope
        gain.gain.setValueAtTime(0, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(volume, audioCtx.currentTime + attack);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + attack + release);
        
        osc.connect(gain);
        gain.connect(analyserNode); // Route to visualizer analyser
        
        osc.start();
        osc.stop(audioCtx.currentTime + attack + release + 0.1);
    }

    /* --- Simulated/Real-Time Music Visualizer Canvas --- */
    const visualizerCanvas = document.getElementById("visualizer-canvas");
    const visCtx = visualizerCanvas.getContext("2d");
    const barCount = 12;
    const barWidth = 8;
    const gap = 4;
    
    function animateVisualizer() {
        if (!synthPlaying) {
            // Draw idle visualizer
            visCtx.clearRect(0, 0, visualizerCanvas.width, visualizerCanvas.height);
            for (let i = 0; i < barCount; i++) {
                const x = i * (barWidth + gap) + 10;
                visCtx.fillStyle = "rgba(255, 255, 255, 0.15)";
                visCtx.fillRect(x, visualizerCanvas.height - 4, barWidth, 4);
            }
            return;
        }

        requestAnimationFrame(animateVisualizer);

        let dataArray = new Uint8Array(barCount);
        if (analyserNode) {
            const bufferLength = analyserNode.frequencyBinCount;
            const fullData = new Uint8Array(bufferLength);
            analyserNode.getByteFrequencyData(fullData);
            
            // Map full buffer frequencies down to our bar count
            for (let i = 0; i < barCount; i++) {
                dataArray[i] = fullData[Math.floor(i * (bufferLength / barCount))];
            }
        }

        visCtx.clearRect(0, 0, visualizerCanvas.width, visualizerCanvas.height);

        // Draw animated bars
        for (let i = 0; i < barCount; i++) {
            const x = i * (barWidth + gap) + 10;
            // Get frequency level (0 to 255)
            const val = dataArray[i] || 0;
            // Map to height
            let h = (val / 255) * (visualizerCanvas.height - 6);
            if (h < 4) h = 4; // Min height

            // Vibrant cyan gradient matching --color-accent
            const grad = visCtx.createLinearGradient(x, visualizerCanvas.height, x, visualizerCanvas.height - h);
            grad.addColorStop(0, "rgba(0, 240, 255, 0.4)");
            grad.addColorStop(1, "#00f0ff");

            visCtx.fillStyle = grad;
            // Round bar tips
            visCtx.beginPath();
            if (typeof visCtx.roundRect === "function") {
                visCtx.roundRect(x, visualizerCanvas.height - h, barWidth, h, 3);
            } else {
                visCtx.rect(x, visualizerCanvas.height - h, barWidth, h);
            }
            visCtx.fill();
        }
    }


    /* --- Interactive Photo Slider --- */
    const sliderWrapper = document.getElementById("slider-wrapper");
    const slides = Array.from(document.querySelectorAll(".slide"));
    const prevBtn = document.getElementById("slider-prev");
    const nextBtn = document.getElementById("slider-next");
    const dots = Array.from(document.querySelectorAll(".dot"));
    let currentSlide = 0;
    let sliderInterval = null;

    function goToSlide(idx) {
        slides[currentSlide].classList.remove("active");
        dots[currentSlide].classList.remove("active");
        
        currentSlide = (idx + slides.length) % slides.length;
        
        slides[currentSlide].classList.add("active");
        dots[currentSlide].classList.add("active");
    }

    prevBtn.addEventListener("click", () => {
        goToSlide(currentSlide - 1);
        resetAutoplay();
    });

    nextBtn.addEventListener("click", () => {
        goToSlide(currentSlide + 1);
        resetAutoplay();
    });

    dots.forEach((dot, idx) => {
        dot.addEventListener("click", () => {
            goToSlide(idx);
            resetAutoplay();
        });
    });

    function startAutoplay() {
        sliderInterval = setInterval(() => {
            goToSlide(currentSlide + 1);
        }, 4000);
    }

    function resetAutoplay() {
        if (sliderInterval) {
            clearInterval(sliderInterval);
            startAutoplay();
        }
    }
    
    startAutoplay();


    /* --- Balloon Spawner --- */
    let balloonTimers = [];
    const balloonColors = [
        "rgba(255, 77, 128, 0.85)",   // Primary Pink
        "rgba(255, 215, 0, 0.85)",    // Gold
        "rgba(112, 0, 255, 0.85)",    // Soft purple
        "rgba(0, 240, 255, 0.85)",    // Cyan
        "rgba(255, 107, 107, 0.85)"   // Bright coral
    ];

    function startBalloons() {
        const balloonSpawner = () => {
            createBalloon();
            // Spawn a new balloon every 1.5 to 3 seconds
            const nextDelay = 1500 + Math.random() * 1500;
            balloonTimers.push(setTimeout(balloonSpawner, nextDelay));
        };
        balloonSpawner();
    }

    function createBalloon() {
        const b = document.createElement("div");
        b.className = "balloon";
        
        const color = balloonColors[Math.floor(Math.random() * balloonColors.length)];
        b.style.backgroundColor = color;
        b.style.left = `${Math.random() * 90 + 5}%`;
        
        // Random scale (sizes from 0.8x to 1.3x)
        const scale = 0.8 + Math.random() * 0.5;
        b.style.transform = `scale(${scale})`;
        
        // Random duration (floating speed between 8s and 16s)
        const speed = 8 + Math.random() * 8;
        b.style.animationDuration = `${speed}s`;
        
        // String attachment
        const string = document.createElement("div");
        string.className = "balloon-string";
        b.appendChild(string);

        document.body.appendChild(b);

        // Remove balloon when animation ends
        b.addEventListener("animationend", () => {
            b.remove();
        });
    }

    function stopBalloons() {
        balloonTimers.forEach(timer => clearTimeout(timer));
        balloonTimers = [];
        document.querySelectorAll(".balloon").forEach(b => b.remove());
    }


    /* --- Canvas-based Surprise Heart Particle Engine --- */
    const shCanvas = document.getElementById("surprise-heart-canvas");
    const shCtx = shCanvas ? shCanvas.getContext("2d") : null;
    let shAnimationId = null;
    let shParticles = [];
    let shEffectActive = false;

    function resizeSurpriseCanvas() {
        if (shCanvas) {
            shCanvas.width = window.innerWidth;
            shCanvas.height = window.innerHeight;
        }
    }
    
    if (shCanvas) {
        window.addEventListener("resize", resizeSurpriseCanvas);
    }

    class SurpriseHeartParticle {
        constructor() {
            this.reset(true);
        }

        reset(init = false) {
            if (!shCanvas) return;
            this.x = Math.random() * shCanvas.width;
            this.y = init ? Math.random() * shCanvas.height : shCanvas.height + 20;
            this.size = 12 + Math.random() * 18;
            this.speedX = (Math.random() - 0.5) * 0.4;
            this.speedY = -(0.4 + Math.random() * 0.7);
            this.opacity = 0.15 + Math.random() * 0.45;
            this.color = Math.random() > 0.5 ? "rgba(255, 77, 128, 0.55)" : "rgba(255, 182, 193, 0.45)"; // soft rose or light pink
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.y < -25 || this.x < -25 || this.x > (shCanvas ? shCanvas.width : window.innerWidth) + 25) {
                this.reset(false);
            }
        }

        draw() {
            if (!shCtx) return;
            drawHeartShape(shCtx, this.x, this.y, this.size, this.opacity, this.color);
        }
    }

    function initSurpriseHearts() {
        if (!shCanvas) return;
        resizeSurpriseCanvas();
        shParticles = [];
        shEffectActive = true;
        const particleCount = 35; // Soft amount, perfectly lag-free
        for (let i = 0; i < particleCount; i++) {
            shParticles.push(new SurpriseHeartParticle());
        }
        loopSurpriseHearts();
    }

    function loopSurpriseHearts() {
        if (!shEffectActive || !shCtx || !shCanvas) return;
        shAnimationId = requestAnimationFrame(loopSurpriseHearts);
        shCtx.clearRect(0, 0, shCanvas.width, shCanvas.height);
        shParticles.forEach(p => {
            p.update();
            p.draw();
        });
    }

    function stopSurpriseHearts() {
        shEffectActive = false;
        if (shAnimationId) {
            cancelAnimationFrame(shAnimationId);
            shAnimationId = null;
        }
        if (shCtx && shCanvas) {
            shCtx.clearRect(0, 0, shCanvas.width, shCanvas.height);
        }
    }


    /* --- Continuous Confetti Spawner (on Loading & Celebration) --- */
    let confettiTimer = null;
    
    function startConfetti() {
        const colors = ["#ff4d80", "#ffd700", "#00f0ff", "#ae24ff", "#ff8b00"];
        
        confettiTimer = setInterval(() => {
            const piece = document.createElement("div");
            piece.className = "confetti-piece";
            piece.style.left = `${Math.random() * 100}%`;
            piece.style.top = `-20px`;
            piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            
            // Random styling
            const size = 5 + Math.random() * 8;
            piece.style.width = `${size}px`;
            piece.style.height = `${size}px`;
            piece.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
            piece.style.transform = `rotate(${Math.random() * 360}deg)`;
            
            // CSS Animation
            const fallSpeed = 3 + Math.random() * 4;
            piece.style.position = "fixed";
            piece.style.zIndex = "4";
            piece.style.opacity = "0.85";
            piece.style.pointerEvents = "none";
            piece.style.transition = `transform ${fallSpeed}s linear, top ${fallSpeed}s linear`;

            document.body.appendChild(piece);

            // Execute animation trigger
            setTimeout(() => {
                piece.style.top = "110vh";
                piece.style.transform = `rotate(${Math.random() * 720}deg) translateX(${Math.random() * 100 - 50}px)`;
            }, 50);

            // Cleanup
            setTimeout(() => {
                piece.remove();
            }, fallSpeed * 1000 + 100);

        }, 80); // Spawn piece every 80ms
    }

    function stopConfetti() {
        if (confettiTimer) {
            clearInterval(confettiTimer);
            confettiTimer = null;
        }
        document.querySelectorAll(".confetti-piece").forEach(c => c.remove());
    }


    /* --- Love Letter Modal & Typewriter Logic --- */
    let typingTimer = null;
    let isEnvelopeOpen = false;

    function showLetterModal() {
        letterModal.classList.remove("hidden");
        // Reset state
        isEnvelopeOpen = false;
        envelopeContainer.classList.remove("open");
        typewriterText.textContent = "";
        envelopePrompt.style.display = "block";
        envelopePrompt.textContent = "Tap the envelope to open...";
        
        if (typingTimer) {
            clearTimeout(typingTimer);
            typingTimer = null;
        }
    }

    function hideLetterModal() {
        letterModal.classList.add("hidden");
        // Reset states
        isEnvelopeOpen = false;
        envelopeContainer.classList.remove("open");
        typewriterText.textContent = "";
        
        if (typingTimer) {
            clearTimeout(typingTimer);
            typingTimer = null;
        }
    }

    function toggleEnvelope() {
        if (!isEnvelopeOpen) {
            // Open envelope
            isEnvelopeOpen = true;
            envelopeContainer.classList.add("open");
            envelopePrompt.style.display = "none";
            
            // Wait for open slide animation (800ms) then start typewriter
            setTimeout(() => {
                startTypewriter(CONFIG.letterText);
            }, 800);
        } else {
            // Close envelope
            isEnvelopeOpen = false;
            envelopeContainer.classList.remove("open");
            envelopePrompt.style.display = "block";
            envelopePrompt.textContent = "Tap the envelope to open...";
            
            if (typingTimer) {
                clearTimeout(typingTimer);
                typingTimer = null;
            }
            typewriterText.textContent = "";
        }
    }

    function startTypewriter(text) {
        let charIndex = 0;
        typewriterText.textContent = "";
        
        function type() {
            if (charIndex < text.length) {
                typewriterText.textContent += text.charAt(charIndex);
                charIndex++;
                
                // Slightly randomize typing speeds for realistic feel (between 35ms and 65ms)
                const typingSpeed = 35 + Math.random() * 30;
                typingTimer = setTimeout(type, typingSpeed);
            }
        }
        
        type();
    }
});
