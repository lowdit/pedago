/* pedago — progression locale, QCM corrigés, validation de chapitre. */
(function () {
  "use strict";
  var root = document.querySelector("[data-pedago-root]");
  if (!root) return;

  var pageId = root.getAttribute("data-pedago-page") || "";
  var storeKeyBase = root.getAttribute("data-pedago-store") || location.host || "pedago";
  var storeKey = "pedago:" + storeKeyBase;

  function load() {
    try {
      var raw = localStorage.getItem(storeKey);
      var data = raw ? JSON.parse(raw) : null;
      if (!data || typeof data !== "object" || !data.pages) data = { v: 1, pages: {} };
      return data;
    } catch (e) {
      return { v: 1, pages: {}, blocked: true };
    }
  }
  function save(data) {
    try {
      localStorage.setItem(storeKey, JSON.stringify(data));
      return true;
    } catch (e) {
      return false;
    }
  }
  var state = load();

  function pageState(id) { return (id && state.pages[id]) ? state.pages[id] : null; }
  function isDone(id) { var p = pageState(id); return !!(p && p.done); }

  // --- Restaurer les radios d'un QCM et marquer la correction ---
  function markOption(form, pickedValue, ok) {
    var options = form.querySelectorAll(".pedago-option");
    var answer = parseInt(form.getAttribute("data-answer"), 10);
    options.forEach(function (opt) {
      var input = opt.querySelector("input");
      var flag = opt.querySelector(".pedago-option__flag");
      opt.classList.remove("is-correct", "is-wrong", "is-picked");
      if (flag) flag.textContent = "";
      if (parseInt(input.value, 10) === answer) {
        opt.classList.add("is-correct");
        if (flag) flag.textContent = "Réponse attendue";
      }
    });
    if (pickedValue !== null) {
      var pickedInput = form.querySelector('input[value="' + pickedValue + '"]');
      if (pickedInput) {
        var pickedOpt = pickedInput.closest(".pedago-option");
        if (pickedOpt) {
          pickedOpt.classList.add("is-picked");
          if (parseInt(pickedValue, 10) !== answer) {
            pickedOpt.classList.add("is-wrong");
            var f = pickedOpt.querySelector(".pedago-option__flag");
            if (f) f.textContent = "Réponse choisie";
          }
        }
      }
    }
  }

  function restoreQuiz(form, quizIndex) {
    if (!pageId) return;
    var ps = pageState(pageId);
    if (!ps || !ps.quiz || !ps.quiz[quizIndex]) return;
    var q = ps.quiz[quizIndex];
    var radio = form.querySelector('input[value="' + q.sel + '"]');
    if (radio) radio.checked = true;
    markOption(form, q.sel, q.ok);
    var feedback = form.querySelector(".pedago-quiz__feedback");
    var explication = form.querySelector(".pedago-quiz__explication");
    if (feedback) {
      feedback.textContent = q.ok ? "Correct." : "À revoir.";
      feedback.classList.toggle("is-ok", !!q.ok);
      feedback.classList.toggle("is-ko", !q.ok);
    }
    if (explication) explication.hidden = false;
  }

  function saveQuiz(quizIndex, selValue, ok) {
    if (!pageId) return;
    if (!state.pages[pageId]) state.pages[pageId] = { quiz: {} };
    if (!state.pages[pageId].quiz) state.pages[pageId].quiz = {};
    state.pages[pageId].quiz[quizIndex] = { sel: selValue, ok: ok, ts: Date.now() };
    save(state);
  }

  function countDone() {
    var total = 0;
    document.querySelectorAll("a[data-pedago-id]").forEach(function (a) {
      if (isDone(a.getAttribute("data-pedago-id"))) total += 1;
    });
    return total;
  }

  function refreshProgress() {
    var total = parseInt((document.querySelector("[data-pedago-total]") || {}).getAttribute("data-pedago-total"), 10) || 0;
    var done = countDone();
    var track = document.querySelector(".pedago-progress__track");
    var fill = track ? track.querySelector(".pedago-progress__fill") : null;
    var label = document.querySelector("[data-pedago-progress-label]");
    if (total > 0) {
      var pct = Math.round((done / total) * 100);
      if (fill) fill.style.width = pct + "%";
      if (label) label.textContent = done + " pages validées sur " + total;
    }
    // Chips d'état sur le rail
    document.querySelectorAll("a[data-pedago-id]").forEach(function (a) {
      var id = a.getAttribute("data-pedago-id");
      var li = a.closest("li");
      if (li) li.classList.toggle("pedago--done", isDone(id));
      // chip textuelle
      var chip = a.querySelector(".pedago-chip");
      if (!chip) {
        chip = document.createElement("span");
        chip.className = "pedago-chip";
        a.appendChild(chip);
      }
      if (isDone(id)) {
        chip.textContent = "Terminé";
        chip.classList.add("pedago-chip--done");
      } else {
        chip.textContent = "À faire";
        chip.classList.remove("pedago-chip--done");
      }
    });
    // Modules : terminé si tous ses chapitres sont terminés
    document.querySelectorAll("[data-pedago-module]").forEach(function (mod) {
      var links = mod.querySelectorAll("a[data-pedago-id]");
      var allDone = links.length > 0;
      links.forEach(function (a) { if (!isDone(a.getAttribute("data-pedago-id"))) allDone = false; });
      mod.classList.toggle("pedago--done", allDone);
    });
  }

  function refreshValidateGating() {
    var forms = document.querySelectorAll(".pedago-quiz");
    var allOk = forms.length === 0;
    forms.forEach(function (f) {
      var idx = f.getAttribute("data-pedago-quiz");
      var ps = pageId ? pageState(pageId) : null;
      var ok = !!(ps && ps.quiz && ps.quiz[idx] && ps.quiz[idx].ok);
      if (!ok) allOk = false;
    });
    var btn = document.querySelector("[data-pedago-validate]");
    if (btn) {
      btn.classList.toggle("is-done", isDone(pageId));
      btn.textContent = isDone(pageId)
        ? "Page terminée"
        : "J’ai terminé cette page";
    }
    return allOk;
  }

  // --- QCM ---
  document.querySelectorAll(".pedago-quiz").forEach(function (form) {
    var quizIndex = form.getAttribute("data-pedago-quiz");
    var feedback = form.querySelector(".pedago-quiz__feedback");
    var explication = form.querySelector(".pedago-quiz__explication");
    restoreQuiz(form, quizIndex);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var picked = form.querySelector("input:checked");
      if (!picked) {
        if (feedback) {
          feedback.textContent = "Choisis une réponse avant de corriger.";
          feedback.classList.remove("is-ok");
          feedback.classList.add("is-ko");
        }
        return;
      }
      var answer = parseInt(form.getAttribute("data-answer"), 10);
      var ok = parseInt(picked.value, 10) === answer;
      markOption(form, picked.value, ok);
      if (feedback) {
        feedback.textContent = ok ? "Correct." : "À revoir.";
        feedback.classList.toggle("is-ok", ok);
        feedback.classList.toggle("is-ko", !ok);
      }
      if (explication) explication.hidden = false;
      saveQuiz(quizIndex, picked.value, ok);
      refreshValidateGating();
    });
  });

  // --- Validation de chapitre ---
  var validateBtn = document.querySelector("[data-pedago-validate]");
  if (validateBtn && pageId) {
    validateBtn.addEventListener("click", function () {
      var forms = document.querySelectorAll(".pedago-quiz");
      var requireQuiz = root.getAttribute("data-pedago-quizrequired") === "true";
      if (requireQuiz && forms.length > 0) {
        var allOk = true;
        forms.forEach(function (f) {
          var idx = f.getAttribute("data-pedago-quiz");
          var ps = pageState(pageId);
          var ok = !!(ps && ps.quiz && ps.quiz[idx] && ps.quiz[idx].ok);
          if (!ok) allOk = false;
        });
        if (!allOk) {
          var fb = validateBtn.parentElement.querySelector(".pedago-validate__feedback");
          if (fb) {
            fb.textContent = "Corrige d’abord les questions de la page.";
            fb.classList.add("is-ko");
          }
          // Focus sur la première question non corrigée
          for (var i = 0; i < forms.length; i++) {
            var f = forms[i];
            var idx = f.getAttribute("data-pedago-quiz");
            var ps = pageState(pageId);
            var ok = !!(ps && ps.quiz && ps.quiz[idx] && ps.quiz[idx].ok);
            if (!ok) { f.querySelector(".pedago-quiz__submit").focus(); break; }
          }
          return;
        }
      }
      if (!state.pages[pageId]) state.pages[pageId] = { quiz: {} };
      state.pages[pageId].done = true;
      state.pages[pageId].ts = Date.now();
      save(state);
      validateBtn.textContent = "Page terminée";
      validateBtn.classList.add("is-done");
      var fb = validateBtn.parentElement.querySelector(".pedago-validate__feedback");
      if (fb) {
        var total = parseInt((document.querySelector("[data-pedago-total]") || {}).getAttribute("data-pedago-total"), 10) || 0;
        fb.textContent = "Progression enregistrée — " + countDone() + " pages validées sur " + total + ".";
        fb.classList.add("is-ok");
      }
      refreshProgress();
      refreshValidateGating();
    });
  }

  // --- Reprendre (accueil) ---
  var resume = document.querySelector("[data-pedago-resume]");
  if (resume) {
    var flatIds = [];
    document.querySelectorAll("a[data-pedago-id]").forEach(function (a) { flatIds.push(a.getAttribute("data-pedago-id")); });
    // associer id -> href et titre
    var firstUndone = null;
    flatIds.forEach(function (id) {
      if (!firstUndone && !isDone(id)) {
        var a = document.querySelector('a[data-pedago-id="' + CSS.escape(id) + '"]');
        if (a) firstUndone = { href: a.getAttribute("href"), title: a.textContent.trim() };
      }
    });
    if (firstUndone) {
      resume.setAttribute("href", firstUndone.href);
      resume.textContent = "Reprendre : " + firstUndone.title;
    } else if (flatIds.length > 0) {
      resume.setAttribute("href", "#");
      resume.textContent = "Parcours terminé — revoir le programme";
    }
  }

  // --- Imprimer ---
  document.querySelectorAll("[data-pedago-print]").forEach(function (b) {
    b.addEventListener("click", function () { window.print(); });
  });

  // --- Réinitialiser ---
  document.querySelectorAll("[data-pedago-reset]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (!confirm("Effacer la progression enregistrée sur cet appareil ?")) return;
      try { localStorage.removeItem(storeKey); } catch (e) {}
      state = { v: 1, pages: {} };
      refreshProgress();
      refreshValidateGating();
      if (validateBtn) {
        validateBtn.textContent = "J’ai terminé cette page";
        validateBtn.classList.remove("is-done");
      }
    });
  });

  // --- Bilan (mes acquis) ---
  var bilan = document.querySelector("[data-pedago-bilan]");
  if (bilan) {
    var list = bilan.querySelector(".pedago-bilan__list");
    var summary = bilan.querySelector(".pedago-bilan__summary");
    var intro = bilan.querySelector(".pedago-bilan__intro");
    if (intro) intro.textContent = "Voici l'état de ton parcours sur cet appareil.";
    if (list) {
      document.querySelectorAll("a[data-pedago-id]").forEach(function (a) {
        var id = a.getAttribute("data-pedago-id");
        var li = document.createElement("li");
        var done = isDone(id);
        li.className = done ? "done" : "todo";
        var score = "";
        var ps = pageState(id);
        if (ps && ps.quiz) {
          var okCount = 0, total = 0;
          Object.keys(ps.quiz).forEach(function (k) { total += 1; if (ps.quiz[k].ok) okCount += 1; });
          if (total > 0) score = " — QCM " + okCount + "/" + total;
        }
        li.textContent = (done ? "✓ " : "○ ") + a.textContent.trim() + score;
        list.appendChild(li);
      });
    }
    if (summary) {
      var total = parseInt((document.querySelector("[data-pedago-total]") || {}).getAttribute("data-pedago-total"), 10) || 0;
      summary.textContent = countDone() + " pages validées sur " + total + ".";
    }
  }

  function initScrolly() {
    document.querySelectorAll("[data-pedago-scrolly]").forEach(function (block) {
      var steps = block.querySelectorAll(".pedago-scrolly__step");
      if (!steps.length) return;
      block.setAttribute("data-active-viz", steps[0].getAttribute("data-viz") || "1");
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        block.classList.add("pedago-scrolly--static");
        return;
      }
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
              var viz = entry.target.getAttribute("data-viz");
              if (viz) block.setAttribute("data-active-viz", viz);
            }
          });
        },
        { root: null, rootMargin: "-35% 0px -35% 0px", threshold: [0.45, 0.65] }
      );
      steps.forEach(function (step) {
        observer.observe(step);
      });
    });
  }

  initScrolly();
  refreshProgress();
  refreshValidateGating();
})();
