
let currentMode = 'theory';

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  generateGrid('hybridWorksheets',    'h_ws',  'Worksheet',  10);
  generateGrid('practicalExperiments','p_exp', 'Experiment', 10);
  staggerAnimate();
});

// experiment inputs 
function generateGrid(containerId, prefix, label, count) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';
  for (let i = 1; i <= count; i++) {
    const div = document.createElement('div');
    div.className = 'ws-item';
    div.innerHTML = `
      <label>${label} ${i} <span style="color:var(--accent2);font-size:.68rem;">/ 30</span></label>
      <input type="number" id="${prefix}${i}" min="0" max="30" placeholder="0 – 30" />
    `;
    container.appendChild(div);
  }
}

// Mode selection 
function selectMode(mode) {
  currentMode = mode;

  document.querySelectorAll('.mode-card').forEach(c =>
    c.classList.toggle('active', c.dataset.mode === mode)
  );

  document.querySelectorAll('.marks-form').forEach(f => f.classList.remove('active-form'));
  document.getElementById(mode + 'Form').classList.add('active-form');

  const labels = { theory:'Theory Mode', hybrid:'Hybrid Mode', practical:'Practical Mode' };
  const titles = { theory:'Enter Theory Marks', hybrid:'Enter Hybrid Marks', practical:'Enter Practical Marks' };
  document.getElementById('formModeBadge').textContent = labels[mode];
  document.getElementById('formTitle').textContent     = titles[mode];

  document.getElementById('resultSection').style.display = 'none';
  clearErrors();
  staggerAnimate();
}

// Stagger input 
function staggerAnimate() {
  const els = document.querySelectorAll(
    '.active-form .input-group, .active-form .ws-item, .active-form .worksheets-section'
  );
  els.forEach((el, i) => {
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = `slideIn .35s ${i * 0.045}s ease both`;
  });
}

// Validation 
function getVal(id, max, label) {
  const input = document.getElementById(id);
  const raw   = input ? input.value.trim() : '';

  if (raw === '') { markErr(input, `${label} is required.`); return null; }
  const n = parseFloat(raw);
  if (isNaN(n) || n < 0) { markErr(input, `${label} must be 0 or more.`); return null; }
  if (n > max)            { markErr(input, `${label} cannot exceed ${max}.`); return null; }
  if (input) input.classList.remove('error');
  return n;
}

function markErr(input, msg) {
  if (input) input.classList.add('error');
  const box = document.getElementById('errorBox');
  box.textContent = '⚠️ ' + msg;
  box.style.display = 'block';
}

function clearErrors() {
  document.querySelectorAll('input.error').forEach(i => i.classList.remove('error'));
  const box = document.getElementById('errorBox');
  box.style.display = 'none';
  box.textContent   = '';
}

//  Main calculate 
function calculate() {
  clearErrors();
  if      (currentMode === 'theory')    calcTheory();
  else if (currentMode === 'hybrid')    calcHybrid();
  else                                  calcPractical();
}

//  Theory 
function calcTheory() {
  const mst1     = getVal('t_mst1',    20, 'MST 1');
  const mst2     = getVal('t_mst2',    20, 'MST 2');
  const assign   = getVal('t_assign',  10, 'Assignment');
  const surprise = getVal('t_surprise',12, 'Surprise Test');
  const quiz     = getVal('t_quiz',     4, 'Quiz');
  const attend   = getVal('t_attend',   2, 'Attendance');
  if ([mst1,mst2,assign,surprise,quiz,attend].includes(null)) return;

  showResult(40, [
    { name:'MST 1',         max:10, w: mst1/2       },
    { name:'MST 2',         max:10, w: mst2/2       },
    { name:'Assignment',    max:10, w: assign        },
    { name:'Surprise Test', max:4,  w: surprise/3   },
    { name:'Quiz',          max:4,  w: quiz          },
    { name:'Attendance',    max:2,  w: attend        },
  ]);
}

//  Hybrid 
function calcHybrid() {
  const mst1     = getVal('h_mst1',    20, 'MST 1');
  const mst2     = getVal('h_mst2',    20, 'MST 2');
  const assign   = getVal('h_assign',  10, 'Assignment');
  const surprise = getVal('h_surprise',12, 'Surprise Test');
  const quiz     = getVal('h_quiz',     4, 'Quiz');
  const pmst     = getVal('h_pmst',    10, 'Practical MST');
  const attend   = getVal('h_attend',   2, 'Attendance');
  const endsem   = getVal('h_endsem',  40, 'End Sem Practical');
  if ([mst1,mst2,assign,surprise,quiz,pmst,attend,endsem].includes(null)) return;

  let wsTotal = 0;
  for (let i = 1; i <= 10; i++) {
    const v = getVal(`h_ws${i}`, 30, `Worksheet ${i}`);
    if (v === null) return;
    wsTotal += v;
  }

  showResult(70, [
    { name:'MST 1',             max:5,  w: mst1/4                  },
    { name:'MST 2',             max:5,  w: mst2/4                  },
    { name:'Worksheets',        max:20, w: (wsTotal/300)*20        },
    { name:'Assignment',        max:5,  w: assign/2                },
    { name:'Surprise Test',     max:4,  w: surprise/3              },
    { name:'Quiz',              max:4,  w: quiz                    },
    { name:'Practical MST',     max:5,  w: pmst/2                  },
    { name:'Attendance',        max:2,  w: attend                  },
    { name:'End Sem Practical', max:20, w: endsem/2                },
  ]);
}

// Practical 
function calcPractical() {
  const pmst = getVal('p_pmst', 15, 'Practical MST');
  if (pmst === null) return;

  let expTotal = 0;
  for (let i = 1; i <= 10; i++) {
    const v = getVal(`p_exp${i}`, 30, `Experiment ${i}`);
    if (v === null) return;
    expTotal += v;
  }

  showResult(60, [
    { name:'Experiments (1–10)', max:45, w: (expTotal/300)*45 },
    { name:'Practical MST',      max:15, w: (pmst/15)*15      },
  ]);
}

// Render result 
function showResult(outOf, comps) {
  const total   = comps.reduce((s,c) => s + c.w, 0);
  const rounded = Math.round(total * 100) / 100;
  const pct     = Math.round((total / outOf) * 100);

  // Score
  document.getElementById('scoreObtained').textContent = rounded;
  document.getElementById('scoreTotal').textContent    = outOf;

  // Reaction
  const { emoji, text, color } = getReaction(pct);
  const emojiEl = document.getElementById('reactionEmoji');
  const textEl  = document.getElementById('reactionText');
  emojiEl.textContent  = emoji;
  textEl.textContent   = text;
  textEl.style.color   = color;
  emojiEl.style.animation = 'none';
  void emojiEl.offsetWidth;
  emojiEl.style.animation = 'bounceIn .6s cubic-bezier(.34,1.56,.64,1) both';

  // Ring
  const offset = 314 - (pct / 100) * 314;
  setTimeout(() => {
    document.getElementById('ringCircle').style.strokeDashoffset = offset;
  }, 250);
  document.getElementById('ringPercent').textContent = pct + '%';

  // Bar chart
  const chart = document.getElementById('barChart');
  chart.innerHTML = '';
  comps.forEach((c, i) => {
    const fillPct = Math.min(100, c.max > 0 ? (c.w / c.max) * 100 : 0);
    const row = document.createElement('div');
    row.className = 'bar-row';
    row.innerHTML = `
      <div class="bar-label">${c.name}</div>
      <div class="bar-track"><div class="bar-fill" id="bf${i}" style="width:0%"></div></div>
      <div class="bar-val">${(Math.round(c.w*100)/100)}</div>
    `;
    chart.appendChild(row);
    setTimeout(() => {
      document.getElementById(`bf${i}`).style.width = fillPct + '%';
    }, 180 + i * 70);
  });

  // Breakdown table
  const wrap = document.getElementById('breakdownTable');
  const rows = comps.map(c =>
    `<tr><td>${c.name}</td><td>${Math.round(c.w*100)/100}</td><td>${c.max}</td></tr>`
  ).join('');
  wrap.innerHTML = `
    <table>
      <thead><tr><th>Component</th><th>Marks Obtained</th><th>Max Weightage</th></tr></thead>
      <tbody>${rows}<tr><td>Total</td><td>${rounded}</td><td>${outOf}</td></tr></tbody>
    </table>`;

  // Show
  const sec = document.getElementById('resultSection');
  sec.style.display = 'block';
  setTimeout(() => sec.scrollIntoView({ behavior:'smooth', block:'start' }), 80);
}

// Reaction 
function getReaction(pct) {
  if (pct >= 90) return { emoji:'🤩', text:'Outstanding! You are a legend!',          color:'#16a34a' };
  if (pct >= 75) return { emoji:'😄', text:'Great job! Keep it up!',                  color:'#6366f1' };
  if (pct >= 60) return { emoji:'🙂', text:'Not bad! You can do better!',             color:'#0ea5e9' };
  if (pct >= 50) return { emoji:'😐', text:'Okay okay... you passed!',                color:'#d97706' };
  if (pct >= 35) return { emoji:'😟', text:'Needs improvement. Study harder!',        color:'#ea580c' };
  return             { emoji:'😭', text:'Oh no! Please talk to your professor!',   color:'#dc2626' };
}

// Reset
function resetForm() {
  document.getElementById('resultSection').style.display = 'none';
  document.querySelectorAll('input[type="number"]').forEach(el => {
    el.value = '';
    el.classList.remove('error');
  });
  clearErrors();
  document.getElementById('ringCircle').style.strokeDashoffset = '314';
  document.querySelector('.form-section').scrollIntoView({ behavior:'smooth', block:'start' });
}