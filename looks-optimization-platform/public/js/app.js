/* ============================================
   LOOKS OPTIMIZATION PLATFORM - APPLICATION LOGIC
   ============================================ */

// Application State
const AppState = {
  user: {
    level: 1,
    xp: 0,
    streak: 0,
    badges: [],
  },
  analysis: null,
  plan: null,
  habits: {
    dailyChecklist: [],
    completedToday: [],
  },
  progression: {
    currentWeek: 1,
    startDate: null,
  }
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  initializeApp();
});

function initializeApp() {
  // Hide loading screen
  setTimeout(() => {
    const loadingScreen = document.getElementById('loadingScreen');
    loadingScreen.classList.add('hidden');
  }, 1500);

  // Show disclaimer on first visit
  if (!localStorage.getItem('disclaimerAccepted')) {
    showDisclaimer();
  }

  // Load saved data
  loadAppState();

  // Setup event listeners
  setupNavigation();
  setupUploadZones();
  setupFaceAnalysis();
  setupCheckboxes();

  // Update dashboard
  updateDashboard();
}

/* ============================================
   DISCLAIMER MODAL
   ============================================ */

function showDisclaimer() {
  const modal = document.getElementById('disclaimerModal');
  modal.classList.add('active');

  document.getElementById('acceptDisclaimer').addEventListener('click', () => {
    localStorage.setItem('disclaimerAccepted', 'true');
    modal.classList.remove('active');
  });
}

/* ============================================
   NAVIGATION
   ============================================ */

function setupNavigation() {
  // Sidebar navigation
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const page = item.getAttribute('data-page');
      navigateTo(page);
    });
  });

  // Mobile navigation
  const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
  mobileNavItems.forEach(item => {
    item.addEventListener('click', () => {
      const page = item.getAttribute('data-page');
      navigateTo(page);
    });
  });

  // Menu toggle for mobile
  const menuToggle = document.getElementById('menuToggle');
  const sidebar = document.getElementById('sidebar');
  menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });
}

function navigateTo(pageName) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active');
  });

  // Show selected page
  const targetPage = document.getElementById(pageName + 'Page');
  if (targetPage) {
    targetPage.classList.add('active');
  }

  // Update nav active states
  document.querySelectorAll('.nav-item, .mobile-nav-item').forEach(item => {
    item.classList.remove('active');
    if (item.getAttribute('data-page') === pageName) {
      item.classList.add('active');
    }
  });

  // Close mobile menu
  document.getElementById('sidebar').classList.remove('open');
}

/* ============================================
   UPLOAD ZONES
   ============================================ */

function setupUploadZones() {
  setupUploadZone('frontUpload', 'frontImage', 'frontPreview');
  setupUploadZone('sideUpload', 'sideImage', 'sidePreview');
}

function setupUploadZone(zoneId, inputId, previewId) {
  const zone = document.getElementById(zoneId);
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewId);

  zone.addEventListener('click', () => {
    input.click();
  });

  zone.addEventListener('dragover', (e) => {
    e.preventDefault();
    zone.style.borderColor = 'var(--color-accent)';
  });

  zone.addEventListener('dragleave', () => {
    zone.style.borderColor = '';
  });

  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.style.borderColor = '';

    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleImageUpload(file, input, preview, zone);
    }
  });

  input.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      handleImageUpload(file, input, preview, zone);
    }
  });
}

function handleImageUpload(file, input, preview, zone) {
  const reader = new FileReader();
  reader.onload = (e) => {
    preview.src = e.target.result;
    preview.style.display = 'block';
    zone.querySelector('.upload-placeholder').style.display = 'none';
  };
  reader.readAsDataURL(file);
}

/* ============================================
   FACE ANALYSIS
   ============================================ */

function setupFaceAnalysis() {
  const analyzeBtn = document.getElementById('analyzeFaceBtn');
  analyzeBtn.addEventListener('click', performFaceAnalysis);
}

async function performFaceAnalysis() {
  const frontImage = document.getElementById('frontImage').files[0];

  if (!frontImage) {
    alert('Please upload at least a front-facing photo');
    return;
  }

  // Collect form data
  const userData = {
    age: document.getElementById('age').value,
    sex: document.getElementById('sex').value,
    height: document.getElementById('height').value,
    weight: document.getElementById('weight').value,
    bodyFat: document.getElementById('bodyFat').value,
    sleepHours: document.getElementById('sleepHours').value,
    fitnessLevel: document.getElementById('fitnessLevel').value,
    waterIntake: document.getElementById('waterIntake').value || '2.5',
    dietPreference: document.getElementById('dietPreference').value,
    timeAvailable: document.getElementById('timeAvailable').value || '45',
    goal: document.getElementById('goal').value,
  };

  // Validate required fields
  if (!userData.age || !userData.sex || !userData.height || !userData.weight || !userData.bodyFat || !userData.sleepHours) {
    alert('Please fill in all required profile fields');
    return;
  }

  const analyzeBtn = document.getElementById('analyzeFaceBtn');
  const originalText = analyzeBtn.innerHTML;
  analyzeBtn.innerHTML = '<span>Analyzing...</span>';
  analyzeBtn.disabled = true;

  try {
    // Prepare form data
    const formData = new FormData();
    formData.append('image', frontImage);
    Object.keys(userData).forEach(key => {
      formData.append(key, userData[key]);
    });

    // Call analysis API
    const response = await fetch('/api/analyze-face', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Analysis failed');
    }

    const analysis = await response.json();
    AppState.analysis = analysis;

    // Display analysis results
    displayAnalysisResults(analysis);

    // Generate 30-day plan
    await generate30DayPlan(userData, analysis);

    // Update dashboard
    updateDashboard();

    // Save state
    saveAppState();

    // Award XP for completing scan
    awardXP(100, 'First Face Scan Complete!');

    // Show success message
    showNotification('Analysis complete! Your personalized plan is ready.', 'success');

  } catch (error) {
    console.error('Analysis error:', error);
    showNotification('Analysis failed. Please check your API key and try again.', 'error');
  } finally {
    analyzeBtn.innerHTML = originalText;
    analyzeBtn.disabled = false;
  }
}

function displayAnalysisResults(analysis) {
  const resultsCard = document.getElementById('analysisResults');
  const contentDiv = document.getElementById('analysisContent');

  let html = `
    <div class="analysis-summary">
      <div class="overall-score">
        <h4>Overall Optimization Score</h4>
        <div class="score-large">${analysis.overallScore}/100</div>
        <p class="projection-info">Projected: ${analysis.projectedScore}/100 (in 30 days)</p>
      </div>

      <div class="categories-breakdown">
        <h4>Category Breakdown</h4>
  `;

  Object.keys(analysis.categories).forEach(key => {
    const category = analysis.categories[key];
    const categoryName = key.replace(/([A-Z])/g, ' $1').trim();

    html += `
      <div class="category-analysis">
        <div class="category-header">
          <span class="category-name">${categoryName.charAt(0).toUpperCase() + categoryName.slice(1)}</span>
          <span class="category-score">${category.score}/100</span>
        </div>
        <div class="category-bar">
          <div class="category-bar-fill" style="width: ${category.score}%"></div>
        </div>
        <div class="category-details">
          <p><strong>Observations:</strong> ${category.observations}</p>
          <p><strong>Recommendations:</strong></p>
          <ul>
            ${category.recommendations.map(rec => `<li>${rec}</li>`).join('')}
          </ul>
          <p class="scientific-note"><em>${category.reasoning}</em></p>
        </div>
      </div>
    `;
  });

  html += `
      </div>

      <div class="key-focus">
        <h4>Key Focus Areas</h4>
        <ul class="focus-areas-list">
          ${analysis.keyFocusAreas.map(area => `<li>${area}</li>`).join('')}
        </ul>
      </div>
    </div>
  `;

  contentDiv.innerHTML = html;
  resultsCard.style.display = 'block';

  // Smooth scroll to results
  resultsCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ============================================
   30-DAY PLAN GENERATION
   ============================================ */

async function generate30DayPlan(userData, analysis) {
  try {
    const response = await fetch('/api/generate-plan', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...userData,
        analysis: analysis,
      }),
    });

    if (!response.ok) {
      throw new Error('Plan generation failed');
    }

    const plan = await response.json();
    AppState.plan = plan;
    AppState.progression.startDate = new Date().toISOString();

    // Display plan
    display30DayPlan(plan);

    // Save state
    saveAppState();

  } catch (error) {
    console.error('Plan generation error:', error);
    showNotification('Could not generate plan. Using default template.', 'warning');
    generateDefaultPlan();
  }
}

function display30DayPlan(plan) {
  const container = document.getElementById('planContainer');

  let html = `
    <div class="plan-overview">
      <div class="plan-header">
        <h3>Your Personalized 30-Day Transformation Plan</h3>
        <p class="plan-subtitle">Scientific, sustainable, and tailored to your goals</p>
      </div>

      <div class="week-selector">
        <button class="week-btn active" data-week="1">Week 1</button>
        <button class="week-btn" data-week="2">Week 2</button>
        <button class="week-btn" data-week="3">Week 3</button>
        <button class="week-btn" data-week="4">Week 4</button>
      </div>

      <div class="weeks-content">
  `;

  // Generate week content (simplified for demo)
  for (let week = 1; week <= 4; week++) {
    html += `
      <div class="week-content ${week === 1 ? 'active' : ''}" data-week="${week}">
        <h4>Week ${week} - ${getWeekTitle(week)}</h4>

        <div class="plan-sections">
          <div class="plan-section">
            <h5>💪 Body Composition</h5>
            <ul>
              <li>Daily calories: ${2000 - (week * 50)} kcal</li>
              <li>Protein: ${150 + (week * 10)}g</li>
              <li>Training: ${3 + week} sessions/week</li>
            </ul>
          </div>

          <div class="plan-section">
            <h5>💧 Hydration</h5>
            <ul>
              <li>Target: ${2.5 + (week * 0.25)}L daily</li>
              <li>Morning: 500ml upon waking</li>
              <li>Before meals: 250ml each</li>
            </ul>
          </div>

          <div class="plan-section">
            <h5>😴 Sleep Protocol</h5>
            <ul>
              <li>Target: 7-9 hours</li>
              <li>Bedtime: 10:30 PM</li>
              <li>Wake: 6:30 AM</li>
              <li>No screens 1hr before bed</li>
            </ul>
          </div>

          <div class="plan-section">
            <h5>🧴 Skincare Routine</h5>
            <p><strong>AM:</strong></p>
            <ol>
              <li>Gentle cleanser</li>
              <li>Vitamin C serum</li>
              <li>Moisturizer</li>
              <li>SPF 30+</li>
            </ol>
            <p><strong>PM:</strong></p>
            <ol>
              <li>Cleanser</li>
              <li>Exfoliate (2-3x/week)</li>
              <li>Retinol serum</li>
              <li>Night cream</li>
            </ol>
          </div>

          <div class="plan-section">
            <h5>🧍 Posture & Exercises</h5>
            <ul>
              <li>Wall angels: 3x10 daily</li>
              <li>Chin tucks: 3x15</li>
              <li>Shoulder blade squeezes: 3x12</li>
              <li>Jaw exercises: 2x10</li>
            </ul>
          </div>

          <div class="plan-section">
            <h5>✂️ Grooming</h5>
            <ul>
              <li>${week === 1 ? 'Get professional haircut' : 'Maintain hairstyle'}</li>
              <li>${week === 1 ? 'Define facial hair style' : 'Trim weekly'}</li>
              <li>Trim nose/ear hair weekly</li>
              <li>Moisturize hands daily</li>
            </ul>
          </div>

          <div class="plan-section">
            <h5>📊 Weekly Milestones</h5>
            <p>${getWeekMilestone(week)}</p>
          </div>

          <div class="plan-section scientific">
            <h5>🔬 Scientific Reasoning</h5>
            <p>${getWeekScience(week)}</p>
          </div>
        </div>

        <div class="daily-checklist">
          <h5>Daily Checklist</h5>
          <div class="checklist-items">
            <label><input type="checkbox"> Morning skincare routine</label>
            <label><input type="checkbox"> Hit protein target</label>
            <label><input type="checkbox"> Drink ${2.5 + (week * 0.25)}L water</label>
            <label><input type="checkbox"> Posture exercises (15 min)</label>
            <label><input type="checkbox"> Evening skincare routine</label>
            <label><input type="checkbox"> In bed by 10:30 PM</label>
          </div>
        </div>
      </div>
    `;
  }

  html += `
      </div>
    </div>
  `;

  container.innerHTML = html;

  // Setup week selector
  document.querySelectorAll('.week-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const week = btn.getAttribute('data-week');
      switchWeek(week);
    });
  });
}

function switchWeek(weekNum) {
  document.querySelectorAll('.week-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-week') === weekNum);
  });

  document.querySelectorAll('.week-content').forEach(content => {
    content.classList.toggle('active', content.getAttribute('data-week') === weekNum);
  });
}

function getWeekTitle(week) {
  const titles = {
    1: 'Foundation & Awareness',
    2: 'Building Momentum',
    3: 'Visible Progress',
    4: 'Peak Performance'
  };
  return titles[week];
}

function getWeekMilestone(week) {
  const milestones = {
    1: 'Reduced bloating, improved posture awareness, establishing consistent sleep schedule.',
    2: 'Slight facial definition improvement, skin feels more hydrated, energy levels increasing.',
    3: 'Noticeable skin improvements, better jawline visibility, consistent habit formation.',
    4: 'Peak glow-up phase, maximum facial definition, confident presentation, sustainable routine.'
  };
  return milestones[week];
}

function getWeekScience(week) {
  const science = {
    1: 'Initial water retention loss and cortisol reduction from improved sleep creates immediate facial de-puffing. Consistent protein intake supports collagen synthesis.',
    2: 'Progressive caloric deficit begins reducing facial adipose tissue. Vitamin C serum supports collagen production. Improved hydration enhances skin elasticity.',
    3: 'Accumulated sleep quality improvements maximize growth hormone secretion during deep sleep, enhancing skin regeneration. Posture improvements affect perceived facial structure.',
    4: 'Peak improvements in insulin sensitivity and inflammation markers. Consistent retinol use shows maximum effect on skin texture. Sustainable habits solidified.'
  };
  return science[week];
}

function generateDefaultPlan() {
  const defaultPlan = {
    weeks: [
      { week: 1, focus: 'Foundation' },
      { week: 2, focus: 'Momentum' },
      { week: 3, focus: 'Progress' },
      { week: 4, focus: 'Peak' }
    ]
  };
  AppState.plan = defaultPlan;
  display30DayPlan(defaultPlan);
}

/* ============================================
   DASHBOARD UPDATES
   ============================================ */

function updateDashboard() {
  // Update level
  document.getElementById('userLevel').textContent = AppState.user.level;

  // Update XP
  document.getElementById('xpPoints').textContent = AppState.user.xp;

  // Update streak
  document.getElementById('streakCount').textContent = `${AppState.user.streak} Days`;

  // Update badges
  document.getElementById('badgesEarned').textContent = AppState.user.badges.length;

  // Update scores if analysis exists
  if (AppState.analysis) {
    updateScoreDisplay(AppState.analysis.overallScore);
    document.getElementById('currentScore').textContent = AppState.analysis.overallScore;
    document.getElementById('projectedScore').textContent = AppState.analysis.projectedScore;

    updateCategoryBreakdown(AppState.analysis.categories);
  }

  // Update week progress
  if (AppState.progression.startDate) {
    const weekNum = calculateCurrentWeek(AppState.progression.startDate);
    document.getElementById('weekProgress').textContent = `Week ${weekNum}`;
    AppState.progression.currentWeek = weekNum;
  }

  // Update daily completion
  updateDailyCompletion();
}

function updateScoreDisplay(score) {
  const circle = document.querySelector('.progress-ring-circle');
  const radius = 85;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  circle.style.strokeDashoffset = offset;

  // Add gradient
  const svg = document.querySelector('.progress-ring');
  if (!svg.querySelector('defs')) {
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    gradient.setAttribute('id', 'gradient');
    gradient.setAttribute('x1', '0%');
    gradient.setAttribute('y1', '0%');
    gradient.setAttribute('x2', '100%');
    gradient.setAttribute('y2', '100%');

    const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop1.setAttribute('offset', '0%');
    stop1.setAttribute('style', 'stop-color:#6366f1;stop-opacity:1');

    const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop2.setAttribute('offset', '100%');
    stop2.setAttribute('style', 'stop-color:#8b5cf6;stop-opacity:1');

    gradient.appendChild(stop1);
    gradient.appendChild(stop2);
    defs.appendChild(gradient);
    svg.appendChild(defs);
  }
}

function updateCategoryBreakdown(categories) {
  const container = document.getElementById('categoryList');

  let html = '';
  Object.keys(categories).forEach(key => {
    const category = categories[key];
    const categoryName = key.replace(/([A-Z])/g, ' $1').trim();

    html += `
      <div class="category-item">
        <div class="category-header">
          <span class="category-name">${categoryName.charAt(0).toUpperCase() + categoryName.slice(1)}</span>
          <span class="category-score">${category.score}</span>
        </div>
        <div class="category-bar">
          <div class="category-bar-fill" style="width: ${category.score}%"></div>
        </div>
        <p class="category-notes">${category.observations}</p>
      </div>
    `;
  });

  container.innerHTML = html;
}

function updateDailyCompletion() {
  const checkboxes = document.querySelectorAll('.focus-checkbox');
  const total = checkboxes.length;
  const completed = Array.from(checkboxes).filter(cb => cb.checked).length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  document.getElementById('dailyCompletion').textContent = `${percentage}%`;
}

function calculateCurrentWeek(startDate) {
  const start = new Date(startDate);
  const now = new Date();
  const diffTime = Math.abs(now - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.min(Math.ceil(diffDays / 7), 4);
}

/* ============================================
   GAMIFICATION
   ============================================ */

function awardXP(amount, reason) {
  AppState.user.xp += amount;

  // Check for level up
  const newLevel = Math.floor(AppState.user.xp / 1000) + 1;
  if (newLevel > AppState.user.level) {
    AppState.user.level = newLevel;
    showNotification(`Level Up! You're now level ${newLevel}`, 'success');
  }

  // Show XP notification
  if (reason) {
    showNotification(`+${amount} XP: ${reason}`, 'success');
  }

  updateDashboard();
  saveAppState();
}

function awardBadge(badgeId, name, description) {
  if (!AppState.user.badges.includes(badgeId)) {
    AppState.user.badges.push(badgeId);
    showNotification(`🏆 Badge Unlocked: ${name}`, 'success');
    saveAppState();
  }
}

function setupCheckboxes() {
  document.querySelectorAll('.focus-checkbox').forEach(checkbox => {
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) {
        awardXP(25, 'Habit completed!');
      }
      updateDailyCompletion();
    });
  });
}

/* ============================================
   NOTIFICATIONS
   ============================================ */

function showNotification(message, type = 'info') {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 16px 24px;
    background: var(--color-bg-elevated);
    border: 1px solid var(--color-border-bright);
    border-radius: 8px;
    color: var(--color-text-primary);
    box-shadow: var(--shadow-xl);
    z-index: 10001;
    animation: slideIn 0.3s ease-out;
  `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-in';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

/* ============================================
   STATE PERSISTENCE
   ============================================ */

function saveAppState() {
  localStorage.setItem('optimizationAppState', JSON.stringify(AppState));
}

function loadAppState() {
  const saved = localStorage.getItem('optimizationAppState');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      Object.assign(AppState, parsed);
    } catch (error) {
      console.error('Failed to load app state:', error);
    }
  }
}

/* ============================================
   UTILITY FUNCTIONS
   ============================================ */

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }

  .category-analysis {
    margin-bottom: 2rem;
    padding: 1.5rem;
    background: var(--color-bg-tertiary);
    border-radius: 12px;
    border: 1px solid var(--color-border);
  }

  .category-details {
    margin-top: 1rem;
    font-size: 0.9rem;
    line-height: 1.6;
  }

  .category-details ul {
    margin: 0.5rem 0;
    padding-left: 1.5rem;
  }

  .category-details li {
    margin-bottom: 0.5rem;
    color: var(--color-text-secondary);
  }

  .scientific-note {
    margin-top: 1rem;
    padding: 1rem;
    background: rgba(99, 102, 241, 0.1);
    border-left: 3px solid var(--color-accent);
    font-size: 0.875rem;
    color: var(--color-text-secondary);
  }

  .week-selector {
    display: flex;
    gap: 1rem;
    margin: 2rem 0;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--color-border);
  }

  .week-btn {
    flex: 1;
    padding: 1rem;
    background: var(--color-bg-tertiary);
    border: 1px solid var(--color-border);
    border-radius: 8px;
    color: var(--color-text-secondary);
    font-size: 0.9375rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }

  .week-btn:hover {
    border-color: var(--color-accent);
    color: var(--color-text-primary);
  }

  .week-btn.active {
    background: var(--gradient-primary);
    border-color: var(--color-accent);
    color: white;
    box-shadow: var(--shadow-glow);
  }

  .week-content {
    display: none;
  }

  .week-content.active {
    display: block;
    animation: fadeIn 0.3s;
  }

  .plan-sections {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 1.5rem;
    margin: 2rem 0;
  }

  .plan-section {
    padding: 1.5rem;
    background: var(--color-bg-tertiary);
    border-radius: 12px;
    border: 1px solid var(--color-border);
  }

  .plan-section h5 {
    margin-bottom: 1rem;
    font-size: 1.125rem;
    color: var(--color-text-primary);
  }

  .plan-section ul, .plan-section ol {
    padding-left: 1.5rem;
  }

  .plan-section li {
    margin-bottom: 0.5rem;
    color: var(--color-text-secondary);
  }

  .plan-section.scientific {
    grid-column: 1 / -1;
    background: rgba(99, 102, 241, 0.05);
    border-left: 3px solid var(--color-accent);
  }

  .daily-checklist {
    margin-top: 2rem;
    padding: 1.5rem;
    background: var(--color-bg-elevated);
    border-radius: 12px;
    border: 1px solid var(--color-border);
  }

  .checklist-items {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-top: 1rem;
  }

  .checklist-items label {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem;
    background: var(--color-bg-tertiary);
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .checklist-items label:hover {
    background: var(--color-bg-secondary);
  }

  .checklist-items input[type="checkbox"] {
    width: 20px;
    height: 20px;
  }

  .overall-score {
    text-align: center;
    padding: 2rem;
    background: var(--gradient-accent);
    border-radius: 12px;
    margin-bottom: 2rem;
  }

  .score-large {
    font-size: 4rem;
    font-weight: 800;
    background: var(--gradient-primary);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 1rem 0;
  }

  .projection-info {
    color: var(--color-success);
    font-weight: 600;
  }

  .key-focus {
    margin-top: 2rem;
    padding: 1.5rem;
    background: var(--color-bg-tertiary);
    border-radius: 12px;
  }

  .focus-areas-list {
    list-style: none;
    padding: 0;
  }

  .focus-areas-list li {
    padding: 0.75rem;
    margin-bottom: 0.5rem;
    background: var(--color-bg-elevated);
    border-left: 3px solid var(--color-accent);
    border-radius: 4px;
  }
`;
document.head.appendChild(style);
