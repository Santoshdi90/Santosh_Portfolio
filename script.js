/* ==========================================================================
   Theme Management
   ========================================================================== */
const themeToggleBtn = document.getElementById('theme-toggle');
const body = document.body;

// Check existing theme preference
const currentTheme = localStorage.getItem('theme') || 'dark';
if (currentTheme === 'light') {
  body.classList.remove('dark-theme');
  body.classList.add('light-theme');
} else {
  body.classList.add('dark-theme');
  body.classList.remove('light-theme');
}

themeToggleBtn.addEventListener('click', () => {
  toggleTheme();
});

function toggleTheme() {
  if (body.classList.contains('dark-theme')) {
    body.classList.replace('dark-theme', 'light-theme');
    localStorage.setItem('theme', 'light');
    showToast('Switched to Light Mode');
  } else {
    body.classList.replace('light-theme', 'dark-theme');
    localStorage.setItem('theme', 'dark');
    showToast('Switched to Dark Mode');
  }
  // Reinitialize canvas node colors based on theme
  initCanvasThemeColors();
}

/* ==========================================================================
   Toast Notification
   ========================================================================== */
const toast = document.getElementById('toast-notification');
let toastTimeout;

function showToast(message) {
  clearTimeout(toastTimeout);
  toast.innerText = message;
  toast.classList.remove('hidden');
  
  toastTimeout = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3000);
}

/* ==========================================================================
   Graph Canvas Particle Background
   ========================================================================== */
const canvas = document.getElementById('graph-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
let connectionDistance = 110;
let mouse = { x: null, y: null, radius: 150 };

let nodeColor = 'rgba(0, 240, 255, 0.4)';
let lineColor = 'rgba(0, 240, 255, 0.08)';

function initCanvasThemeColors() {
  const isLight = body.classList.contains('light-theme');
  if (isLight) {
    nodeColor = 'rgba(59, 130, 246, 0.35)';
    lineColor = 'rgba(59, 130, 246, 0.07)';
  } else {
    nodeColor = 'rgba(0, 240, 255, 0.45)';
    lineColor = 'rgba(0, 240, 255, 0.08)';
  }
}

// Particle Class
class Particle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 2 + 1.5;
    this.speedX = (Math.random() - 0.5) * 0.6;
    this.speedY = (Math.random() - 0.5) * 0.6;
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;

    // Boundary check
    if (this.x < 0 || this.x > canvas.width) this.speedX = -this.speedX;
    if (this.y < 0 || this.y > canvas.height) this.speedY = -this.speedY;

    // Mouse interactivity (attract slightly)
    if (mouse.x != null && mouse.y != null) {
      let dx = mouse.x - this.x;
      let dy = mouse.y - this.y;
      let distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < mouse.radius) {
        const force = (mouse.radius - distance) / mouse.radius;
        this.x -= dx * force * 0.02;
        this.y -= dy * force * 0.02;
      }
    }
  }

  draw() {
    ctx.fillStyle = nodeColor;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  initParticles();
}

function initParticles() {
  particles = [];
  // Adjust particle density by screen size
  const area = canvas.width * canvas.height;
  const particleCount = Math.floor(area / 12000);
  const maxParticles = Math.min(particleCount, 120);
  
  for (let i = 0; i < maxParticles; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    particles.push(new Particle(x, y));
  }
}

function drawConnections() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      let dx = particles[i].x - particles[j].x;
      let dy = particles[i].y - particles[j].y;
      let distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < connectionDistance) {
        // Draw line with opacity based on closeness
        const opacityMultiplier = (connectionDistance - distance) / connectionDistance;
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 0.5 * opacityMultiplier;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
      }
    }
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  for (let i = 0; i < particles.length; i++) {
    particles[i].update();
    particles[i].draw();
  }
  
  drawConnections();
  requestAnimationFrame(animateParticles);
}

// Event Listeners for Canvas Interactivity
window.addEventListener('resize', resizeCanvas);
window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});
window.addEventListener('mouseleave', () => {
  mouse.x = null;
  mouse.y = null;
});
canvas.addEventListener('click', (e) => {
  // Spawn temporary particles on click
  for (let i = 0; i < 5; i++) {
    const p = new Particle(e.clientX, e.clientY);
    p.speedX = (Math.random() - 0.5) * 3;
    p.speedY = (Math.random() - 0.5) * 3;
    particles.push(p);
    // Keep list clean, remove oldest particles
    if (particles.length > 150) particles.shift();
  }
});

// Boot Canvas Graph
initCanvasThemeColors();
resizeCanvas();
animateParticles();

/* ==========================================================================
   Project Filters
   ========================================================================== */
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    // Set active filter button styling
    filterButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');

    const filterVal = button.getAttribute('data-filter');

    projectCards.forEach(card => {
      const category = card.getAttribute('data-category');
      if (filterVal === 'all' || category === filterVal) {
        card.style.display = 'flex';
        card.style.opacity = '0';
        setTimeout(() => {
          card.style.opacity = '1';
          card.style.transition = 'opacity 0.4s ease';
        }, 50);
      } else {
        card.style.display = 'none';
      }
    });
  });
});

/* ==========================================================================
   Terminal Emulator Logic
   ========================================================================== */
const terminalWindow = document.getElementById('terminal-window');
const terminalInput = document.getElementById('terminal-input');
const terminalOutput = document.getElementById('terminal-output');
const terminalTrigger = document.getElementById('terminal-trigger');
const heroTerminalBtn = document.getElementById('hero-terminal-btn');
const terminalClose = document.getElementById('terminal-close');
const terminalMinimize = document.getElementById('terminal-minimize');
const terminalMaximize = document.getElementById('terminal-maximize');
const terminalDragBar = document.getElementById('terminal-drag-bar');
const scrollArea = document.getElementById('terminal-scroll-area');

let terminalHistory = [];
let historyIndex = -1;

// Commands Registry
const COMMANDS = {
  help: () => {
    return `Available commands:
  <span class="text-cyan">about</span>       - Print brief biography & introduction
  <span class="text-cyan">projects</span>    - List development projects built
  <span class="text-cyan">skills</span>      - Display technical toolkits & competencies
  <span class="text-cyan">contact</span>     - View communication details & profiles
  <span class="text-cyan">theme</span>       - Switch site between dark and light themes
  <span class="text-cyan">clear</span>       - Wipe the terminal display buffer
  <span class="text-cyan">hack</span>        - Execute a simulated local connection hijack
  <span class="text-cyan">sudo rm -rf /</span>- Warning: Absolute privilege purge command`;
  },
  
  about: () => {
    return `👤 <span class="text-cyan">Santosh Iramani</span>
----------------------------
Computer Science & Engineering Student
Specialization: Full-Stack Web Development (MERN), NLP, & Graph Science.

Bio:
Passionate about software architecture, database efficiency, and automation pipelines. 
Experienced in assembling responsive UIs and robust REST APIs. My final year project models 
conversational graph metrics to locate online hate speech bridges. Currently looking for 
exciting developer challenges and internship opportunities!`;
  },

  projects: () => {
    return `📂 <span class="text-cyan">Projects Summary</span> (Use 'cat &lt;project-name&gt;' for architecture details)
----------------------------
1. <span class="highlight">project-hate</span>      : Online Hate Speech Network Analyzer (Python, React, NetworkX, Plotly)
2. <span class="highlight">project-medimate</span>  : MediMate Consultation Platform (React, Express, PostgreSQL)
3. <span class="highlight">project-travel</span>    : Travel Blog publishing portal (Node.js, Express, MongoDB, Mongoose)
4. <span class="highlight">project-gig</span>       : GIG Portfolio Verification platform (React, Express, MongoDB, Cryptography)

Example: Type <span class="text-cyan">cat project-gig</span> to read project specifications.`;
  },

  skills: (arg) => {
    if (arg === 'mern') {
      return `✨ <span class="text-cyan">MERN Stack Details</span>:
- <span class="highlight">MongoDB</span>: Schema designs, aggregate queries, indexes optimization.
- <span class="highlight">Express.js</span>: Route controllers, REST patterns, error boundary middleware.
- <span class="highlight">React.js</span>: Functional state rendering, custom hook structures, components.
- <span class="highlight">Node.js</span>: Async event handling, file manipulation streams, package modules.`;
    } else if (arg === 'dsa') {
      return `✨ <span class="text-cyan">DSA & Problem Solving Details</span>:
- Structuring memory nodes optimally (Trees, Graphs, Maps).
- Complexity analyses: Big-O runtimes modeling.
- Algorithmic approaches: BFS/DFS traversals, Sorting, Binary search, and Dynamic Programming.`;
    }

    return `🛠️ <span class="text-cyan">Technical Stack & Skills</span> (Type 'skills mern' or 'skills dsa' for details)
----------------------------
• <span class="highlight">Programming Languages</span> : Java, C, Python (Basic), JavaScript (ES6+), SQL, Bash
• <span class="highlight">Web Development</span>       : React.js, Node.js, Express.js, HTML5, CSS3, REST APIs
• <span class="highlight">Databases</span>           : PostgreSQL, MongoDB, MySQL, SQLite, Mongoose, SQLAlchemy
• <span class="highlight">Data Science / Tools</span> : NetworkX, Plotly, Pandas, NLP TF-IDF, Git, npm, pip
• <span class="highlight">Professional Core</span>   : DSA, Problem Solving, Team Management, Quick Learner`;
  },

  contact: () => {
    return `📞 <span class="text-cyan">Connect With Santosh</span>
----------------------------
• Email   : <span class="text-glow">santoshiramani90@gmail.com</span>
• GitHub  : <a href="https://github.com/Santoshdi90" target="_blank" style="color:#00f0ff;">github.com/Santoshdi90</a>
• Location: Bangalore, India
• LinkedIn: <a href="https://www.linkedin.com/in/santosh-iramani-3b0819293/" target="_blank" style="color:#00f0ff;">linkedin.com/in/santosh-iramani-3b0819293</a>`;
  },

  theme: () => {
    toggleTheme();
    return `Theme toggled successfully. Current: ${body.classList.contains('dark-theme') ? 'Dark' : 'Light'}`;
  },

  clear: () => {
    terminalOutput.innerHTML = '';
    return '';
  },

  hack: () => {
    setTimeout(() => {
      writeHackLines();
    }, 100);
    return 'Hijacking sequence initialized...';
  },

  'sudo rm -rf /': () => {
    triggerRebootEasterEgg();
    return 'PURGING CRITICAL SYSTEM FILES...';
  },

  'cat project-hate': () => {
    return `📖 <span class="text-cyan">Online Hate Speech Network Analyzer</span> [Final Year Project]
----------------------------
• <span class="highlight">Core Architecture</span>: React.js SPA (Vite) <--> REST API (Flask) <--> MySQL (SQLAlchemy ORM)
• <span class="highlight">NLP Preprocessing</span>: Custom pipeline tokenizes text, filters stop words, and applies Lemmatization via NLTK.
• <span class="highlight">ML Classifier</span>   : Multiclass Logistic Regression model returns predicted speech category and confidence indices.
• <span class="highlight">Network Science</span> : Feeds database records to NetworkX directed graph; solves node-centralities to highlight bridges.`;
  },

  'cat project-medimate': () => {
    return `📖 <span class="text-cyan">MediMate Consultation Platform</span>
----------------------------
• <span class="highlight">Core Architecture</span>: React (Vite) <--> Node.js / Express API <--> PostgreSQL DB
• <span class="highlight">Key Engineering</span> : Role-based route middleware (patient vs doctor views), token encryption (JWT, Bcrypt), node-pg-migrate schemas, and Framer Motion micro-interactions.`;
  },

  'cat project-travel': () => {
    return `📖 <span class="text-cyan">Travel Blog Space</span>
----------------------------
• <span class="highlight">Core Architecture</span>: MERN stack SPA (MongoDB, Express, React, Node)
• <span class="highlight">Key Engineering</span> : Secure JSON Web Token auth cookies, Express Rate Limiter route security, responsive grid feeds.`;
  },

  'cat project-gig': () => {
    return `📖 <span class="text-cyan">GIG Portfolio Verification</span> [Hackathon Project]
----------------------------
• <span class="highlight">Core Architecture</span>: React.js Web Client <--> Node.js / Express Backend API <--> MongoDB
• <span class="highlight">Key Engineering</span> : Built in 24 hours. Implemented cryptographic SHA-256 signatures for digital credentials, token generation mechanisms, role-based admin check paths, and responsive dashboard stats.`;
  }
};

// Open and Boot Terminal
function openTerminal() {
  terminalWindow.classList.remove('hidden');
  terminalInput.focus();
  showToast('Terminal Session Booted');
}

terminalTrigger.addEventListener('click', openTerminal);
heroTerminalBtn.addEventListener('click', openTerminal);

// Close / Minimize Terminal
terminalClose.addEventListener('click', () => {
  terminalWindow.classList.add('hidden');
});
terminalMinimize.addEventListener('click', () => {
  terminalWindow.classList.add('hidden');
  showToast('Terminal minimized to header actions.');
});
terminalMaximize.addEventListener('click', () => {
  terminalWindow.classList.toggle('maximized');
});

// Handle Commands
terminalInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const inputVal = terminalInput.value.trim();
    if (!inputVal) return;

    // Save to history
    terminalHistory.push(inputVal);
    historyIndex = terminalHistory.length;

    // Print command line
    const commandLine = document.createElement('div');
    commandLine.className = 'terminal-line';
    commandLine.innerHTML = `<span class="terminal-prompt">santosh@portfolio:~$</span> ${inputVal}`;
    terminalOutput.appendChild(commandLine);

    // Parse and execute
    const parts = inputVal.split(' ');
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    let result = '';
    const fullCmd = inputVal.toLowerCase();
    
    if (COMMANDS[fullCmd]) {
      result = COMMANDS[fullCmd]();
    } else if (COMMANDS[cmd]) {
      result = COMMANDS[cmd](arg);
    } else {
      result = `bash: command not found: <span class="text-pink">${cmd}</span>. Type <span class="text-cyan">'help'</span> for instructions.`;
    }

    if (result) {
      const responseLine = document.createElement('div');
      responseLine.className = 'terminal-line';
      responseLine.innerHTML = result;
      terminalOutput.appendChild(responseLine);
    }

    terminalInput.value = '';
    scrollArea.scrollTop = scrollArea.scrollHeight;
  } else if (e.key === 'ArrowUp') {
    // Navigate History Up
    if (historyIndex > 0) {
      historyIndex--;
      terminalInput.value = terminalHistory[historyIndex];
    }
    e.preventDefault();
  } else if (e.key === 'ArrowDown') {
    // Navigate History Down
    if (historyIndex < terminalHistory.length - 1) {
      historyIndex++;
      terminalInput.value = terminalHistory[historyIndex];
    } else {
      historyIndex = terminalHistory.length;
      terminalInput.value = '';
    }
    e.preventDefault();
  }
});

// Quick shortcut executes
function executeQuickCommand(cmdStr) {
  terminalInput.value = cmdStr;
  terminalInput.focus();
  // Simulate Enter press
  const event = new KeyboardEvent('keydown', { key: 'Enter' });
  terminalInput.dispatchEvent(event);
}

function openTerminalCommand(cmdStr) {
  openTerminal();
  executeQuickCommand(cmdStr);
}

// Draggable Terminal Window
let isDragging = false;
let startX, startY;
let initialX = 0, initialY = 0;

terminalDragBar.addEventListener('mousedown', (e) => {
  if (e.target.closest('.terminal-dots')) return; // Avoid drag on dots clicks
  isDragging = true;
  startX = e.clientX;
  startY = e.clientY;
  
  const style = window.getComputedStyle(terminalWindow);
  initialX = parseInt(style.left, 10) || 0;
  initialY = parseInt(style.top, 10) || 0;
  
  // Disable transitions during dragging
  terminalWindow.style.transition = 'none';
  document.addEventListener('mousemove', dragTerminal);
  document.addEventListener('mouseup', stopDragTerminal);
});

function dragTerminal(e) {
  if (!isDragging) return;
  const dx = e.clientX - startX;
  const dy = e.clientY - startY;
  
  // Calculate new coordinates
  let newLeft = initialX + dx;
  let newTop = initialY + dy;
  
  // Boundaries checks
  newLeft = Math.max(0, Math.min(newLeft, window.innerWidth - terminalWindow.offsetWidth));
  newTop = Math.max(0, Math.min(newTop, window.innerHeight - terminalWindow.offsetHeight));
  
  terminalWindow.style.left = `${newLeft}px`;
  terminalWindow.style.top = `${newTop}px`;
  terminalWindow.style.right = 'auto';
  terminalWindow.style.bottom = 'auto';
}

function stopDragTerminal() {
  isDragging = false;
  terminalWindow.style.transition = 'opacity 0.3s, transform 0.3s';
  document.removeEventListener('mousemove', dragTerminal);
  document.removeEventListener('mouseup', stopDragTerminal);
}

// Easter Egg - Matrix-like Connection Hack Animation
function writeHackLines() {
  const hackLogs = [
    "Locating mainframe security vectors...",
    "Injecting buffer payload to local stack index...",
    "Securing handshake protocol authorization...",
    "Exploiting graph node centrality weights...",
    "Bypassing JWT verification middleware modules...",
    "Downloading repository assets database: 100%",
    "SYSTEM HACKED: Santosh's resume download link unlocked: /cv-santosh.pdf"
  ];

  let delay = 300;
  hackLogs.forEach((line, index) => {
    setTimeout(() => {
      const newLine = document.createElement('div');
      newLine.className = `terminal-line ${index === hackLogs.length - 1 ? 'text-green' : 'text-muted'}`;
      newLine.innerHTML = `<i class="fa-solid fa-angle-right"></i> ${line}`;
      terminalOutput.appendChild(newLine);
      scrollArea.scrollTop = scrollArea.scrollHeight;
    }, delay);
    delay += 500;
  });
}

// Easter Egg - Sudo Rm -Rf / System Reboot sequence
const glitchOverlay = document.getElementById('glitch-overlay');
const rebootSec = document.getElementById('reboot-sec');

function triggerRebootEasterEgg() {
  glitchOverlay.classList.remove('hidden');
  let countdown = 5;
  rebootSec.innerText = countdown;
  
  const timer = setInterval(() => {
    countdown--;
    rebootSec.innerText = countdown;
    if (countdown <= 0) {
      clearInterval(timer);
      glitchOverlay.innerHTML = `
        <div style="text-align: left; width: 350px; font-size: 0.9rem; color: #38a169;">
          <div>[ OK ] Loaded Linux System Kernel 6.8.0-31-generic</div>
          <div>[ OK ] Re-mounting Root Filesystem (read-write)</div>
          <div>[ OK ] Initializing PostgreSQL medimate_db instance</div>
          <div>[ OK ] Starting Flask REST classifier pipeline</div>
          <div>[ OK ] Initializing React GUI render elements</div>
          <br>
          <div class="text-green">REBOOT COMPLETE. RESTORING SYSTEM...</div>
        </div>
      `;
      setTimeout(() => {
        glitchOverlay.classList.add('hidden');
        glitchOverlay.innerHTML = `
          <div class="glitch-text">CRITICAL ERROR: SYSTEM COMPROMISED</div>
          <div class="glitch-sub">Rebooting in <span id="reboot-sec">5</span>s...</div>
        `;
        terminalOutput.innerHTML = '';
        const line = document.createElement('div');
        line.className = 'terminal-line text-green';
        line.innerText = 'System recovered from manual purge simulation. All files active.';
        terminalOutput.appendChild(line);
        showToast('System Restored');
      }, 2500);
    }
  }, 1000);
}

/* ==========================================================================
   Contact Form Validation & Storage
   ========================================================================== */
const contactForm = document.getElementById('portfolio-contact-form');
const submitBtn = document.getElementById('submit-btn');
const formFeedback = document.getElementById('form-feedback');

if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // UI Loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Processing...';
    formFeedback.classList.add('hidden');

    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const message = document.getElementById('contact-message').value.trim();

    // Mock API Delay
    setTimeout(() => {
      try {
        // Build payload
        const submission = { name, email, message, timestamp: new Date().toISOString() };
        
        // Save locally to simulate database record
        const submissions = JSON.parse(localStorage.getItem('formSubmissions') || '[]');
        submissions.push(submission);
        localStorage.setItem('formSubmissions', JSON.stringify(submissions));
        
        // Success Feedback
        formFeedback.classList.remove('hidden', 'error');
        formFeedback.classList.add('success');
        formFeedback.innerText = `Thank you, ${name}! Your message has been saved locally.`;
        
        showToast('Message sent successfully!');
        contactForm.reset();
      } catch (err) {
        formFeedback.classList.remove('hidden', 'success');
        formFeedback.classList.add('error');
        formFeedback.innerText = 'Could not submit message. Please try again.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send Message';
      }
    }, 1200);
  });
}

/* ==========================================================================
   Interactive Stats Counters & Scroll Fade-ins
   ========================================================================== */
const statNumbers = document.querySelectorAll('.stat-num');
let statsCounted = false;

function startStatsCounter() {
  statNumbers.forEach(num => {
    const target = parseInt(num.getAttribute('data-val'), 10);
    const suffix = num.getAttribute('data-suffix') || '';
    let count = 0;
    const duration = 1500; // ms
    const increment = target / (duration / 16); // ~60fps
    
    const counterInterval = setInterval(() => {
      count += increment;
      if (count >= target) {
        clearInterval(counterInterval);
        num.innerText = target + suffix;
      } else {
        num.innerText = Math.floor(count) + suffix;
      }
    }, 16);
  });
}

// Fade-in items on Scroll Observer
const fadeObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');
      
      // Trigger counter if stats are intersected
      if (entry.target.id === 'about' && !statsCounted) {
        statsCounted = true;
        setTimeout(startStatsCounter, 300);
      }
    }
  });
}, { threshold: 0.15 });

// Observe sections
document.querySelectorAll('section').forEach(section => {
  section.style.opacity = '0';
  section.style.transform = 'translateY(20px)';
  section.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
  fadeObserver.observe(section);
});

// CSS rule inject for intersection states
const styleSheet = document.createElement("style");
styleSheet.innerText = `
  section.active {
    opacity: 1 !important;
    transform: translateY(0) !important;
  }
`;
document.head.appendChild(styleSheet);

// Setup active link highlighting on scroll
window.addEventListener('scroll', () => {
  let scrollPos = window.scrollY + 100;
  document.querySelectorAll('section').forEach(section => {
    if (scrollPos >= section.offsetTop && scrollPos < section.offsetTop + section.offsetHeight) {
      document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${section.id}`) {
          link.classList.add('active');
        }
      });
    }
  });
});
