/* Interactive trace player for the Student Manager lesson.
   Reads window.SM_TRACES (see student-manager-traces.js) and drives the
   code panel, call stack, heap, console, keyboard buffer, rail and controls. */

(function () {
  "use strict";

  var data = window.SM_TRACES;
  if (!data || !data.scenarios) {
    return;
  }

  var sections = data.sections;
  var scenarios = data.scenarios;

  var els = {
    root: document.getElementById("debugger"),
    tabs: document.getElementById("dbg-tabs"),
    title: document.getElementById("dbg-title"),
    sub: document.getElementById("dbg-sub"),
    badge: document.getElementById("dbg-badge"),
    file: document.getElementById("dbg-file"),
    lineLabel: document.getElementById("dbg-line-label"),
    code: document.getElementById("dbg-code"),
    clear: document.getElementById("dbg-clear"),
    stack: document.getElementById("dbg-stack"),
    heap: document.getElementById("dbg-heap"),
    console: document.getElementById("dbg-console"),
    input: document.getElementById("dbg-input"),
    note: document.getElementById("dbg-note"),
    why: document.getElementById("dbg-why"),
    rail: document.getElementById("dbg-rail"),
    count: document.getElementById("dbg-count"),
    status: document.getElementById("dbg-status"),
    progress: document.getElementById("dbg-progress"),
    back: document.getElementById("dbg-back"),
    step: document.getElementById("dbg-step"),
    cont: document.getElementById("dbg-continue"),
    reset: document.getElementById("dbg-reset")
  };

  var missing = Object.keys(els).some(function (key) {
    return !els[key];
  });
  if (missing) {
    return;
  }

  var currentScenario = 0;
  var index = 0;
  var breakpoints = {};
  var prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------
     Small helpers
     --------------------------------------------------------------- */

  var ENT = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return ENT[ch];
    });
  }

  function inline(text) {
    return esc(text).replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  var KEYWORDS = {
    package: 1,
    import: 1,
    public: 1,
    private: 1,
    static: 1,
    final: 1,
    class: 1,
    record: 1,
    enum: 1,
    void: 1,
    int: 1,
    long: 1,
    boolean: 1,
    if: 1,
    else: 1,
    for: 1,
    while: 1,
    switch: 1,
    case: 1,
    default: 1,
    return: 1,
    new: 1,
    this: 1,
    null: 1,
    true: 1,
    false: 1
  };

  var TYPES = {
    String: 1,
    Student: 1,
    StudentManager: 1,
    Menu: 1,
    Address: 1,
    Course: 1,
    Scanner: 1,
    LocalDate: 1,
    ThreadLocalRandom: 1,
    System: 1,
    Integer: 1
  };

  function highlightLine(text) {
    var out = "";
    var i = 0;

    while (i < text.length) {
      var ch = text.charAt(i);

      if (ch === "/" && text.charAt(i + 1) === "/") {
        out += '<span class="tok-com">' + esc(text.slice(i)) + "</span>";
        break;
      }

      if (ch === '"') {
        var j = i + 1;
        while (j < text.length) {
          if (text.charAt(j) === "\\") {
            j += 2;
            continue;
          }
          if (text.charAt(j) === '"') {
            j += 1;
            break;
          }
          j += 1;
        }
        out += '<span class="tok-str">' + esc(text.slice(i, j)) + "</span>";
        i = j;
        continue;
      }

      if (/[A-Za-z_$]/.test(ch)) {
        var k = i + 1;
        while (k < text.length && /[A-Za-z0-9_$]/.test(text.charAt(k))) {
          k += 1;
        }
        var word = text.slice(i, k);
        if (KEYWORDS[word]) {
          out += '<span class="tok-kw">' + esc(word) + "</span>";
        } else if (TYPES[word]) {
          out += '<span class="tok-type">' + esc(word) + "</span>";
        } else {
          out += esc(word);
        }
        i = k;
        continue;
      }

      if (/[0-9]/.test(ch)) {
        var m = i + 1;
        while (m < text.length && /[0-9_]/.test(text.charAt(m))) {
          m += 1;
        }
        out += '<span class="tok-num">' + esc(text.slice(i, m)) + "</span>";
        i = m;
        continue;
      }

      if (ch === "-" && text.charAt(i + 1) === ">") {
        out += '<span class="tok-op">-&gt;</span>';
        i += 2;
        continue;
      }

      out += esc(ch);
      i += 1;
    }

    return out;
  }

  function valueHtml(value, heap) {
    if (value === undefined || value === null || value === "null") {
      return '<span class="dbg-null">null</span>';
    }
    if (heap && heap[value]) {
      return (
        '<span class="dbg-ref" data-ref="' +
        esc(value) +
        '" title="Click to find this object">' +
        esc(value) +
        "</span>"
      );
    }
    if (/^".*"$/.test(value)) {
      return '<span class="dbg-str">' + esc(value) + "</span>";
    }
    if (value === "true" || value === "false") {
      return '<span class="dbg-bool">' + esc(value) + "</span>";
    }
    return '<span class="dbg-val">' + esc(value) + "</span>";
  }

  function frameName(frame) {
    if (frame.method.length > 1 && frame.method.indexOf("(") !== -1) {
      return esc(frame.method);
    }
    return (
      '<span class="dbg-frame-owner">' +
      esc(frame.owner) +
      ".</span>" +
      esc(frame.method)
    );
  }

  /* ---------------------------------------------------------------
     Breakpoints
     --------------------------------------------------------------- */

  function bpKey(scenarioId, sectionId, line) {
    return scenarioId + "|" + sectionId + "|" + line;
  }

  function breakpointCount() {
    var prefix = scenarios[currentScenario].id + "|";
    return Object.keys(breakpoints).filter(function (key) {
      return key.indexOf(prefix) === 0;
    }).length;
  }

  function stepHitsBreakpoint(step) {
    var id = scenarios[currentScenario].id;
    var last = step.lineEnd || step.line;
    for (var line = step.line; line <= last; line += 1) {
      if (breakpoints[bpKey(id, step.section, line)]) {
        return true;
      }
    }
    return false;
  }

  function toggleBreakpoint(line) {
    var scenario = scenarios[currentScenario];
    var step = scenario.steps[index];
    var key = bpKey(scenario.id, step.section, line);

    if (breakpoints[key]) {
      delete breakpoints[key];
      setStatus("Breakpoint removed.");
    } else {
      breakpoints[key] = true;
      setStatus(
        "Breakpoint set at " +
          sections[step.section].file +
          ":" +
          line +
          "."
      );
    }

    renderCode(step, false);
    renderRailState(step);
    renderControls(scenario);
  }

  /* ---------------------------------------------------------------
     Rendering
     --------------------------------------------------------------- */

  function setStatus(message) {
    els.status.textContent = message || "";
  }

  function renderCode(step, smooth) {
    var section = sections[step.section];
    if (!section) {
      els.code.innerHTML =
        '<p class="dbg-empty">Missing source section: ' +
        esc(step.section) +
        "</p>";
      return;
    }

    els.file.textContent = section.file;
    els.lineLabel.textContent = "line " + step.line;

    var last = step.lineEnd || step.line;
    var html = section.lines
      .map(function (text, i) {
        var line = section.start + i;
        var isCurrent = line >= step.line && line <= last;
        var key = bpKey(
          scenarios[currentScenario].id,
          step.section,
          line
        );
        var hasBp = breakpoints[key] === true;

        return (
          '<div class="dbg-line' +
          (isCurrent ? " is-current" : "") +
          '" data-line="' +
          line +
          '"' +
          (isCurrent ? ' aria-current="step"' : "") +
          ">" +
          '<button type="button" class="dbg-gutter' +
          (hasBp ? " has-bp" : "") +
          '" data-line="' +
          line +
          '" aria-label="' +
          (hasBp ? "Remove" : "Set") +
          " breakpoint at line " +
          line +
          '" aria-pressed="' +
          hasBp +
          '">' +
          line +
          "</button>" +
          '<span class="dbg-src">' +
          highlightLine(text) +
          "</span>" +
          "</div>"
        );
      })
      .join("");

    html += '<div class="dbg-code-end">end of excerpt</div>';
    els.code.innerHTML = html;

    var count = breakpointCount();
    els.clear.hidden = count === 0;
    els.clear.textContent = "clear " + count;

    var current = els.code.querySelector(".is-current");
    if (current) {
      var target =
        current.offsetTop -
        els.code.clientHeight / 2 +
        current.offsetHeight / 2;
      els.code.scrollTo({
        top: Math.max(0, target),
        behavior: smooth && !prefersReduced ? "smooth" : "auto"
      });
    }
  }

  function renderStack(step, prev) {
    if (!step.stack.length) {
      els.stack.innerHTML =
        '<p class="dbg-empty">No frames. The program has finished.</p>';
      return;
    }

    var html = step.stack
      .slice()
      .reverse()
      .map(function (frame, reverseIndex) {
        var actualIndex = step.stack.length - 1 - reverseIndex;
        var prevFrame = prev ? prev.stack[actualIndex] : null;
        var isTop = reverseIndex === 0;
        var isNew =
          prev &&
          (!prevFrame ||
            prevFrame.owner !== frame.owner ||
            prevFrame.method !== frame.method);
        var section = sections[frame.section];
        var where = section
          ? section.file + ":" + frame.line
          : frame.section + ":" + frame.line;
        var names = Object.keys(frame.locals);

        var locals = names.length
          ? '<dl class="dbg-locals">' +
            names
              .map(function (name) {
                var value = frame.locals[name];
                var changed =
                  prevFrame &&
                  prevFrame.locals &&
                  prevFrame.locals[name] !== value;
                return (
                  "<dt>" +
                  esc(name) +
                  "</dt><dd" +
                  (changed ? ' class="is-changed"' : "") +
                  ">" +
                  valueHtml(value, step.heap) +
                  "</dd>"
                );
              })
              .join("") +
            "</dl>"
          : '<p class="dbg-empty">no locals yet</p>';

        return (
          '<div class="dbg-frame' +
          (isTop ? " is-top" : "") +
          (isNew ? " is-new" : "") +
          '" data-frame="' +
          actualIndex +
          '">' +
          '<div class="dbg-frame-head">' +
          '<span class="dbg-frame-name">' +
          frameName(frame) +
          "</span>" +
          '<span class="dbg-frame-where">' +
          esc(where) +
          "</span>" +
          "</div>" +
          locals +
          "</div>"
        );
      })
      .join("");

    els.stack.innerHTML = html;
  }

  function renderHeap(step, prev) {
    var ids = Object.keys(step.heap);
    if (!ids.length) {
      els.heap.innerHTML = '<p class="dbg-empty">No objects yet.</p>';
      return;
    }

    function derivedFocus() {
      var top = step.stack[step.stack.length - 1];
      if (!top || !top.locals || top.locals.i === undefined) return null;
      var position = parseInt(top.locals.i, 10);
      if (isNaN(position)) return null;

      var manager = null;
      ids.some(function (id) {
        if (step.heap[id].type === "StudentManager") {
          manager = step.heap[id];
          return true;
        }
        return false;
      });
      if (!manager || !manager.fields || !manager.fields.student) return null;

      var arrayId = manager.fields.student;
      var array = step.heap[arrayId];
      if (!array || array.kind !== "array") return null;
      return { id: arrayId, index: position };
    }

    var focus = step.focusSlot || derivedFocus();

    var heap = step.heap;
    var arrays = [];
    var objects = [];
    var students = [];
    var addresses = [];
    var enums = [];
    var others = [];

    ids.forEach(function (id) {
      var object = heap[id];
      if (object.kind === "array") arrays.push(id);
      else if (object.kind === "enum") enums.push(id);
      else if (object.type === "Student") students.push(id);
      else if (object.type === "Address") addresses.push(id);
      else if (object.kind === "object") objects.push(id);
      else others.push(id);
    });

    // Arrays first, then the surrounding objects, then each Student
    // followed by its Address. Enums last.
    var ordered = arrays.concat(objects);
    students.forEach(function (id) {
      ordered.push(id);
      var addressId = heap[id].fields && heap[id].fields.address;
      if (
        addressId &&
        heap[addressId] &&
        heap[addressId].type === "Address" &&
        ordered.indexOf(addressId) === -1
      ) {
        ordered.push(addressId);
      }
    });
    addresses.forEach(function (id) {
      if (ordered.indexOf(id) === -1) ordered.push(id);
    });
    ordered = ordered.concat(enums, others);
    ids = ordered;

    var html = ids
      .map(function (id) {
        var object = step.heap[id];
        var prevObject = prev ? prev.heap[id] : null;
        var isNew = prev && !prevObject;
        var kind = object.kind || "object";

        var statics = object.statics
          ? '<dl class="dbg-fields dbg-statics">' +
            Object.keys(object.statics)
              .map(function (name) {
                return (
                  "<dt>" +
                  esc(name) +
                  "</dt><dd>" +
                  valueHtml(object.statics[name], step.heap) +
                  "</dd>"
                );
              })
              .join("") +
            "</dl>"
          : "";

        var fields = object.fields
          ? Object.keys(object.fields)
              .map(function (name) {
                var value = object.fields[name];
                var changed =
                  prevObject &&
                  prevObject.fields &&
                  prevObject.fields[name] !== value;
                return (
                  "<dt>" +
                  esc(name) +
                  "</dt><dd" +
                  (changed ? ' class="is-changed"' : "") +
                  ">" +
                  valueHtml(value, step.heap) +
                  "</dd>"
                );
              })
              .join("")
          : "";

        var body = "";
        if (kind === "array") {
          body =
            '<div class="dbg-slots slots-' +
            object.slots.length +
            '">' +
            object.slots
              .map(function (value, i) {
                var changed =
                  prevObject &&
                  prevObject.slots &&
                  prevObject.slots[i] !== value;
                var focused =
                  focus && focus.id === id && focus.index === i;
                return (
                  '<div class="dbg-slot' +
                  (value === null ? " is-empty" : "") +
                  (changed ? " is-changed" : "") +
                  (focused ? " is-focus" : "") +
                  '">' +
                  '<span class="dbg-slot-i">' +
                  i +
                  "</span>" +
                  '<span class="dbg-slot-v">' +
                  valueHtml(value, step.heap) +
                  "</span>" +
                  "</div>"
                );
              })
              .join("") +
            "</div>";
        } else if (fields) {
          body = '<dl class="dbg-fields">' + fields + "</dl>";
        }

        var note = "";
        if (object.note) {
          note += '<p class="dbg-obj-note">' + inline(object.note) + "</p>";
        }
        if (object.orphaned) {
          note +=
            '<p class="dbg-orphan-note">This array is no longer referenced.</p>';
        }

        return (
          '<div class="dbg-obj kind-' +
          esc(kind) +
          (isNew ? " is-new" : "") +
          (object.orphaned ? " is-orphaned" : "") +
          '" data-obj-id="' +
          esc(id) +
          '">' +
          '<div class="dbg-obj-head">' +
          '<span class="dbg-obj-id">' +
          esc(id) +
          "</span>" +
          '<span class="dbg-obj-type">' +
          esc(object.type || kind) +
          "</span>" +
          "</div>" +
          statics +
          body +
          note +
          "</div>"
        );
      })
      .join("");

    els.heap.innerHTML = html;

    var card = step.scrollTo ? findObjectCard(step.scrollTo) : null;

    if (!card) {
      var changed =
        els.heap.querySelector(".dbg-obj.is-new") ||
        els.heap.querySelector(".dbg-obj .is-changed");

      if (changed) {
        card = changed.closest(".dbg-obj");
      } else {
        var focusedSlot = els.heap.querySelector(".dbg-slot.is-focus");
        if (focusedSlot) card = focusedSlot.closest(".dbg-obj");
      }
    }

    if (card) {
      els.heap.scrollTo({
        top: Math.max(0, card.offsetTop - 6),
        behavior: "auto"
      });
    }
  }

  function renderConsole(step) {
    if (!step.output.length) {
      els.console.innerHTML =
        '<span class="dbg-con-empty">(no output yet)</span>';
      return;
    }

    els.console.innerHTML = step.output
      .map(function (line) {
        var isInput = line.indexOf("> ") === 0;
        return (
          '<span class="dbg-con-line' +
          (isInput ? " is-input" : "") +
          '">' +
          esc(line) +
          "</span>"
        );
      })
      .join("");

    els.console.scrollTop = els.console.scrollHeight;
  }

  function renderInput(step) {
    var tokens = step.input.tokens;
    if (!tokens.length) {
      els.input.innerHTML =
        '<span class="dbg-empty">No keyboard input in this scenario.</span>';
      return;
    }

    els.input.innerHTML = tokens
      .map(function (token, i) {
        var cls =
          i < step.input.pos
            ? " is-used"
            : i === step.input.pos
              ? " is-next"
              : "";
        return (
          '<span class="dbg-token' +
          cls +
          '"' +
          (i === step.input.pos ? ' aria-current="true"' : "") +
          ">" +
          esc(token) +
          "</span>"
        );
      })
      .join("");
  }

  function renderNarration(step) {
    els.note.innerHTML = inline(step.note);
    els.why.innerHTML = step.why
      ? "<span>Why</span> " + inline(step.why)
      : "";
    els.why.style.display = step.why ? "" : "none";
  }

  function renderRailState(step) {
    var ticks = els.rail.children;
    for (var i = 0; i < ticks.length; i += 1) {
      var railStep = scenarios[currentScenario].steps[i];
      var cls = "dbg-tick";
      if (i < index) cls += " is-past";
      if (i === index) cls += " is-current";
      if (stepHitsBreakpoint(railStep)) cls += " has-bp";
      ticks[i].className = cls;
      if (i === index) {
        ticks[i].setAttribute("aria-current", "step");
      } else {
        ticks[i].removeAttribute("aria-current");
      }
    }
  }

  function renderControls(scenario) {
    var last = scenario.steps.length - 1;
    els.count.textContent =
      "step " + (index + 1) + " / " + scenario.steps.length;
    els.back.disabled = index === 0;
    els.step.disabled = index === last;
    els.cont.disabled = index === last;
    els.progress.style.width =
      ((index + 1) / scenario.steps.length) * 100 + "%";
  }

  function render(smooth) {
    var scenario = scenarios[currentScenario];
    var step = scenario.steps[index];
    var prev = index > 0 ? scenario.steps[index - 1] : null;

    els.title.textContent = scenario.title;
    els.sub.innerHTML = inline(scenario.subtitle);
    els.badge.textContent = scenario.badge || "";

    renderCode(step, smooth);
    renderStack(step, prev);
    renderHeap(step, prev);
    renderConsole(step);
    renderInput(step);
    renderNarration(step);
    renderRailState(step);
    renderControls(scenario);
  }

  /* ---------------------------------------------------------------
     Navigation
     --------------------------------------------------------------- */

  function goTo(target, smooth) {
    var steps = scenarios[currentScenario].steps;
    index = Math.max(0, Math.min(steps.length - 1, target));
    render(smooth);
  }

  function stepForward() {
    setStatus("");
    goTo(index + 1, true);
  }

  function stepBack() {
    setStatus("");
    goTo(index - 1, true);
  }

  function reset() {
    setStatus("Reset.");
    goTo(0, false);
  }

  function continueRun() {
    var scenario = scenarios[currentScenario];
    var found = -1;

    for (var i = index + 1; i < scenario.steps.length; i += 1) {
      if (stepHitsBreakpoint(scenario.steps[i])) {
        found = i;
        break;
      }
    }

    if (found >= 0) {
      goTo(found, false);
      var step = scenario.steps[found];
      setStatus(
        "Breakpoint hit at " +
          sections[step.section].file +
          ":" +
          step.line +
          "."
      );
    } else {
      goTo(scenario.steps.length - 1, false);
      setStatus(
        breakpointCount()
          ? "No breakpoint ahead. Stopped at the end."
          : "No breakpoints set. Ran to the end."
      );
    }
  }

  function selectScenario(next) {
    currentScenario = next;
    index = 0;
    setStatus("");

    var tabs = els.tabs.querySelectorAll(".dbg-tab");
    for (var i = 0; i < tabs.length; i += 1) {
      tabs[i].setAttribute(
        "aria-selected",
        i === currentScenario ? "true" : "false"
      );
    }

    buildRail();
    render(false);
  }

  /* ---------------------------------------------------------------
     Build the chrome
     --------------------------------------------------------------- */

  function buildTabs() {
    els.tabs.innerHTML = "";
    scenarios.forEach(function (scenario, i) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "dbg-tab";
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", i === 0 ? "true" : "false");
      button.setAttribute("aria-controls", "dbg-grid");
      button.dataset.idx = String(i);
      button.textContent = scenario.title;
      els.tabs.appendChild(button);
    });
  }

  function buildRail() {
    els.rail.innerHTML = "";
    scenarios[currentScenario].steps.forEach(function (_, i) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "dbg-tick";
      button.dataset.step = String(i);
      button.setAttribute("aria-label", "Go to step " + (i + 1));
      button.title = "Step " + (i + 1);
      els.rail.appendChild(button);
    });
  }

  /* ---------------------------------------------------------------
     Events
     --------------------------------------------------------------- */

  els.tabs.addEventListener("click", function (event) {
    var tab = event.target.closest(".dbg-tab");
    if (!tab) return;
    selectScenario(Number(tab.dataset.idx));
  });

  els.tabs.addEventListener("keydown", function (event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    event.stopPropagation();
    var direction = event.key === "ArrowRight" ? 1 : -1;
    var next =
      (currentScenario + direction + scenarios.length) % scenarios.length;
    selectScenario(next);
    var tabs = els.tabs.querySelectorAll(".dbg-tab");
    if (tabs[next]) tabs[next].focus();
  });

  els.code.addEventListener("click", function (event) {
    var gutter = event.target.closest(".dbg-gutter");
    if (!gutter) return;
    toggleBreakpoint(Number(gutter.dataset.line));
  });

  els.rail.addEventListener("click", function (event) {
    var tick = event.target.closest(".dbg-tick");
    if (!tick) return;
    setStatus("");
    goTo(Number(tick.dataset.step), false);
  });

  els.heap.addEventListener("mouseover", function (event) {
    var ref = event.target.closest(".dbg-ref");
    if (!ref) return;
    var card = findObjectCard(ref.getAttribute("data-ref"));
    if (card) card.classList.add("is-ref-target");
  });

  els.heap.addEventListener("mouseout", function (event) {
    var ref = event.target.closest(".dbg-ref");
    if (!ref) return;
    var card = findObjectCard(ref.getAttribute("data-ref"));
    if (card) card.classList.remove("is-ref-target");
  });

  els.heap.addEventListener("click", function (event) {
    var ref = event.target.closest(".dbg-ref");
    if (!ref) return;
    var card = findObjectCard(ref.getAttribute("data-ref"));
    if (card) {
      card.scrollIntoView({
        block: "nearest",
        behavior: prefersReduced ? "auto" : "smooth"
      });
    }
  });

  function findObjectCard(id) {
    var cards = els.heap.querySelectorAll("[data-obj-id]");
    for (var i = 0; i < cards.length; i += 1) {
      if (cards[i].getAttribute("data-obj-id") === id) {
        return cards[i];
      }
    }
    return null;
  }

  els.back.addEventListener("click", stepBack);
  els.step.addEventListener("click", stepForward);
  els.cont.addEventListener("click", continueRun);
  els.reset.addEventListener("click", reset);
  els.clear.addEventListener("click", function () {
    var prefix = scenarios[currentScenario].id + "|";
    Object.keys(breakpoints).forEach(function (key) {
      if (key.indexOf(prefix) === 0) delete breakpoints[key];
    });
    setStatus("Breakpoints cleared.");
    var step = scenarios[currentScenario].steps[index];
    renderCode(step, false);
    renderRailState(step);
    renderControls(scenarios[currentScenario]);
  });

  els.root.addEventListener("keydown", function (event) {
    if (event.target.closest(".dbg-tab")) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepForward();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepBack();
    } else if (event.key === "c" || event.key === "C") {
      event.preventDefault();
      continueRun();
    } else if (event.key === "r" || event.key === "R") {
      event.preventDefault();
      reset();
    }
  });

  /* ---------------------------------------------------------------
     Start
     --------------------------------------------------------------- */

  buildTabs();
  selectScenario(0);

  // Optional deep link: ?scenario=startup&step=17
  var params = new URLSearchParams(window.location.search);
  var requested = params.get("scenario");
  if (requested) {
    for (var i = 0; i < scenarios.length; i += 1) {
      if (scenarios[i].id === requested) {
        selectScenario(i);
        break;
      }
    }
  }

  var requestedStep = parseInt(params.get("step"), 10);
  if (!isNaN(requestedStep)) {
    goTo(requestedStep - 1, false);
  }
})();
