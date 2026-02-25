// exam.js — Sınav sistemi

const ExamPage = (() => {
  let currentExam = null;
  let timerInterval = null;
  let timeLeft = 0;
  let answers = {};

  const DURATION_PER_QUESTION = 60; // seconds

  const start = async (params) => {
    if (!Auth.requireAuth()) return;
    const mod = await ModulesPage.getModule(params.id);
    if (!mod || !mod.questions || !mod.questions.length) {
      App.showToast('Bu modül için sınav bulunamadı.', 'error');
      Router.navigate('modules');
      return;
    }
    currentExam = { mod, questions: mod.questions };
    answers = {};
    timeLeft = mod.questions.length * DURATION_PER_QUESTION;
    renderExam();
    startTimer();
  };

  const startTimer = () => {
    clearInterval(timerInterval);
    updateTimerDisplay();
    timerInterval = setInterval(() => {
      timeLeft--;
      updateTimerDisplay();
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        submit(true);
      }
    }, 1000);
  };

  const updateTimerDisplay = () => {
    const el = document.getElementById('examTimer');
    if (!el) return;
    const m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
    const s = (timeLeft % 60).toString().padStart(2, '0');
    el.textContent = `${m}:${s}`;
    if (timeLeft < 60) el.classList.add('timer-danger');
    else el.classList.remove('timer-danger');
  };

  const renderExam = () => {
    const { mod, questions } = currentExam;
    const m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
    const s = (timeLeft % 60).toString().padStart(2, '0');

    document.getElementById('app').innerHTML = `
      <div class="exam-wrapper">
        <div class="exam-header">
          <div class="exam-header__info">
            <h2 class="exam-title">${mod.title}</h2>
            <span class="exam-count">${questions.length} Soru</span>
          </div>
          <div class="exam-timer-wrap">
            <span class="timer-label">Kalan Süre</span>
            <span class="exam-timer" id="examTimer">${m}:${s}</span>
          </div>
        </div>
        <div class="exam-body">
          <div class="questions-list" id="questionsList">
            ${questions.map((q, idx) => renderQuestion(q, idx)).join('')}
          </div>
          <div class="exam-footer">
            <div class="answer-summary" id="answerSummary">
              ${questions.map((_, i) => `<span class="answer-dot" id="dot-${i}" data-idx="${i}"></span>`).join('')}
            </div>
            <button class="btn btn-primary btn-lg" onclick="ExamPage.submit(false)">Sınavı Tamamla</button>
          </div>
        </div>
      </div>
    `;
  };

  const renderQuestion = (q, idx) => {
    return `
      <div class="question-card" id="question-${idx}">
        <div class="question-number">Soru ${idx + 1}</div>
        <div class="question-text">${q.text}</div>
        <div class="question-options">
          ${q.options.map((opt, oIdx) => `
            <label class="option-label" id="opt-${idx}-${oIdx}">
              <input type="radio" name="q${idx}" value="${oIdx}" onchange="ExamPage.selectAnswer(${idx}, ${oIdx})">
              <span class="option-letter">${String.fromCharCode(65 + oIdx)}</span>
              <span class="option-text">${opt}</span>
            </label>
          `).join('')}
        </div>
      </div>
    `;
  };

  const selectAnswer = (qIdx, optIdx) => {
    answers[qIdx] = optIdx;
    // Update dot indicator
    const dot = document.getElementById(`dot-${qIdx}`);
    if (dot) dot.classList.add('answered');
    // Visual feedback on options
    const card = document.getElementById(`question-${qIdx}`);
    if (card) {
      card.querySelectorAll('.option-label').forEach(el => el.classList.remove('selected'));
      const selected = card.querySelector(`#opt-${qIdx}-${optIdx}`);
      if (selected) selected.classList.add('selected');
    }
  };

  const submit = (autoSubmit = false) => {
    clearInterval(timerInterval);
    const { mod, questions } = currentExam;
    const user = Auth.getCurrentUser();

    // Calculate results
    let correct = 0;
    const details = questions.map((q, idx) => {
      const userAnswer = answers[idx] !== undefined ? answers[idx] : -1;
      const isCorrect = userAnswer === q.correct;
      if (isCorrect) correct++;
      return { question: q.text, userAnswer, correctAnswer: q.correct, isCorrect, options: q.options, explanation: q.explanation };
    });

    const score = Math.round((correct / questions.length) * 100);
    const passed = correct === questions.length; // All correct for badge

    // Save result
    Storage.saveExamResult({ userId: user.id, moduleId: mod.id, moduleName: mod.title, score, correct, total: questions.length, passed });

    // Award badge if all correct
    let badgeAwarded = null;
    if (passed && window.BADGES_DEF) {
      const badgeDef = window.BADGES_DEF.find(b => b.moduleId === mod.id);
      if (badgeDef) {
        const awarded = Storage.awardBadge(user.id, badgeDef);
        if (awarded) badgeAwarded = badgeDef;
      }
    }

    renderResult({ mod, details, correct, total: questions.length, score, passed, badgeAwarded, autoSubmit });
  };

  const renderResult = ({ mod, details, correct, total, score, passed, badgeAwarded, autoSubmit }) => {
    const scoreClass = score >= 80 ? 'result-excellent' : score >= 60 ? 'result-good' : 'result-poor';

    document.getElementById('app').innerHTML = `
      <div class="page-container">
        <div class="result-wrapper">
          <div class="result-header ${scoreClass}">
            <div class="result-score-circle">
              <span class="result-score-num">${score}</span>
              <span class="result-score-label">PUAN</span>
            </div>
            <div class="result-info">
              <h2 class="result-title">${passed ? 'Tebrikler!' : autoSubmit ? 'Süre Doldu' : 'Sınav Tamamlandı'}</h2>
              <p class="result-subtitle">${mod.title}</p>
              <p class="result-stats">${correct} / ${total} doğru cevap</p>
              ${badgeAwarded ? `<div class="badge-awarded"><span class="badge-icon-sm">${badgeAwarded.icon}</span> <strong>${badgeAwarded.title}</strong> rozeti kazanıldı!</div>` : ''}
              ${passed && !badgeAwarded ? '<p class="badge-info">Rozet daha önce kazanılmış.</p>' : ''}
              ${!passed ? `<p class="pass-info">Rozet kazanmak için tüm soruları doğru cevaplamanız gerekiyor. (${total - correct} hata)</p>` : ''}
            </div>
          </div>
          <div class="result-actions">
            <button class="btn btn-outline" onclick="Router.navigate('modules')">Modüllere Dön</button>
            <button class="btn btn-primary" onclick="Router.navigate('profile')">Profilimi Gör</button>
          </div>
          <div class="result-review">
            <h3 class="review-title">Soru Değerlendirmesi</h3>
            ${details.map((d, i) => `
              <div class="review-item ${d.isCorrect ? 'correct' : 'incorrect'}">
                <div class="review-q">
                  <span class="review-num">${i + 1}</span>
                  <span class="review-status">${d.isCorrect ? '✓' : '✗'}</span>
                  <span class="review-text">${d.question}</span>
                </div>
                ${!d.isCorrect ? `
                  <div class="review-detail">
                    <div class="review-answers">
                      <span class="your-ans">Cevabınız: <em>${d.userAnswer >= 0 ? d.options[d.userAnswer] : 'Boş bırakıldı'}</em></span>
                      <span class="correct-ans">Doğru cevap: <strong>${d.options[d.correctAnswer]}</strong></span>
                    </div>
                    <p class="review-explanation">${d.explanation}</p>
                  </div>
                ` : `<p class="review-explanation-correct">${d.explanation}</p>`}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  };

  return { start, selectAnswer, submit };
})();

window.ExamPage = ExamPage;
