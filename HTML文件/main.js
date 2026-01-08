const App = {
  state: {
    mood: { text: 'neutral', val: 3 },
    isBreathing: false
  },

  init() {
    this.bindEvents();
    this.renderStats();
    this.initChart();
  },

  bindEvents() {
    document.querySelectorAll('.mood-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        document.querySelectorAll('.mood-btn')
          .forEach(b => b.classList.remove('selected'));
        e.target.classList.add('selected');
        this.state.mood = {
          text: e.target.dataset.mood,
          val: parseInt(e.target.dataset.val)
        };
      });
    });
  },

  startBreathing() {
    if (this.state.isBreathing) return;
    this.state.isBreathing = true;

    const circle = document.getElementById('breath-circle');
    const text = document.getElementById('breath-text');
    const btn = document.getElementById('breath-btn');

    if (!circle || !text || !btn) return;

    btn.innerText = 'Focus on your breath...';
    btn.disabled = true;

    text.innerText = 'Inhale (4s)';
    circle.className = 'breath-circle inhale';

    setTimeout(() => {
      text.innerText = 'Hold (7s)';
      circle.className = 'breath-circle hold';

      setTimeout(() => {
        text.innerText = 'Exhale (8s)';
        circle.className = 'breath-circle exhale';

        setTimeout(() => {
          text.innerText = 'Relaxed?';
          btn.innerText = 'Start 4-7-8 Cycle';
          btn.disabled = false;
          this.state.isBreathing = false;
        }, 8000);
      }, 7000);
    }, 4000);
  },

  addFlame() {
    let count = parseInt(localStorage.getItem('flame')) || 0;
    localStorage.setItem('flame', count + 1);
    this.renderStats();
    if (navigator.vibrate) navigator.vibrate(50);
  },

  saveThought() {
    const input = document.getElementById('thought');
    if (!input || !input.value.trim()) return;

    const thoughts = JSON.parse(localStorage.getItem('thoughts') || '[]');
    thoughts.unshift({
      text: input.value,
      moodVal: this.state.mood.val,
      date: new Date().toLocaleDateString()
    });

    localStorage.setItem('thoughts', JSON.stringify(thoughts));
    input.value = '';
    alert('Entry saved locally.');
  },

  renderStats() {
    const flame = localStorage.getItem('flame') || 0;
    document.querySelectorAll('#flame')
      .forEach(el => (el.innerText = flame));

    const savingsEl = document.getElementById('savings');
    if (savingsEl) {
      savingsEl.innerText = (flame * 3.5).toFixed(2);
    }
  },

  initChart() {
    const ctx = document.getElementById('moodChart');
    if (!ctx || typeof Chart === 'undefined') return;

    const thoughts = JSON.parse(localStorage.getItem('thoughts') || '[]');
    const recent = thoughts.slice(0, 7).reverse();

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: recent.map(t => t.date),
        datasets: [{
          data: recent.map(t => t.moodVal),
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, max: 5 } }
      }
    });
  },

  exportData() {
    const data = {
      flame: localStorage.getItem('flame'),
      thoughts: JSON.parse(localStorage.getItem('thoughts') || '[]')
    };
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'breath_data.json';
    a.click();
  }
};

window.startBreathing = () => App.startBreathing();
window.addFlame = () => App.addFlame();
window.saveThought = () => App.saveThought();
window.exportData = () => App.exportData();
document.addEventListener('DOMContentLoaded', () => App.init());
