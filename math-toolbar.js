(function () {
  const LEVELS = {
    elementary: {
      label: "Elementary",
      templates: [
        { label: "Total / Share", insert: "Given: [items & groups]. Find total or equal share: ", title: "Addition/division word problem" },
        { label: "Left Over", insert: "Started with [amount], used [amount]. How much is left? ", title: "Subtraction word problem" },
        { label: "Price & Change", insert: "Bought [items] at [price] each with [payment]. Find cost & change: ", title: "Money word problem" }
      ],
      symbols: [
        { label: "+", insert: " + ", title: "Add" },
        { label: "−", insert: " - ", title: "Subtract" },
        { label: "×", insert: " * ", title: "Multiply" },
        { label: "÷", insert: " / ", title: "Divide" },
        { label: "=", insert: " = ", title: "Equals" },
        { label: "%", insert: "%", title: "Percent" },
        { label: "□", insert: "x", title: "Unknown value" }
      ]
    },
    secondary: {
      label: "Secondary",
      templates: [
        { label: "Rate·Time=Dist", insert: "Rate, time, distance problem: ", title: "Motion word problem" },
        { label: "Mixture / %", insert: "Mixture or percentage change problem: ", title: "Mixture/percent problem" },
        { label: "Age / Ratio", insert: "Ratio or age relation problem: ", title: "Ratio/proportion problem" },
        { label: "Area / Perimeter", insert: "Geometry word problem (area/perimeter/volume): ", title: "Geometry statement" }
      ],
      symbols: [
        { label: "x²", insert: "^2", title: "Square" },
        { label: "√", insert: "sqrt()", cursorOffset: -1, title: "Square root" },
        { label: "π", insert: "pi", title: "Pi" },
        { label: "≤", insert: " <= ", title: "At most" },
        { label: "≥", insert: " >= ", title: "At least" },
        { label: "≠", insert: " != ", title: "Not equal" },
        { label: "sin/cos", insert: "sin()", cursorOffset: -1, title: "Trigonometry" }
      ]
    },
    university: {
      label: "Higher Ed",
      templates: [
        { label: "Related Rates", insert: "Related rates word problem (find dV/dt or dr/dt): ", title: "Calculus rate problem" },
        { label: "Optimization", insert: "Optimization word problem (maximize/minimize): ", title: "Optimization statement" },
        { label: "Flow / Balance", insert: "Conservation / inflow-outflow balance problem: ", title: "Balance equation" },
        { label: "Probability", insert: "Conditional probability / expectation word problem: ", title: "Probability statement" }
      ],
      symbols: [
        { label: "d/dt", insert: "d/dt ", title: "Time derivative" },
        { label: "∫", insert: "integral( , dt)", cursorOffset: -5, title: "Integral" },
        { label: "∂/∂x", insert: "partial/partial x ", title: "Partial derivative" },
        { label: "∑", insert: "sum ", title: "Summation" },
        { label: "∞", insert: "oo", title: "Infinity" },
        { label: "≈", insert: " ~= ", title: "Approximately" }
      ]
    },
    teacher: {
      label: "Teacher",
      templates: [
        { label: "Scaffold Hints", insert: " (break into 3 progressive hints before giving the final answer)", title: "Guided hints" },
        { label: "Trap Check", insert: " (highlight wording traps and common student mistakes)", title: "Misconceptions" },
        { label: "2 Variants", insert: " (write 2 similar word problems with different numbers and answers)", title: "Practice variants" },
        { label: "Rubric", insert: " (provide a marking rubric: setup, calculation, units, conclusion)", title: "Grading rubric" }
      ],
      symbols: [
        { label: "Given→Find", insert: " | Extract Given, Unknown, Equation, Units, Answer", title: "Structured solution" },
        { label: "Check", insert: " | Verify by plugging back into the story", title: "Verification" }
      ]
    }
  };

  const METHODS = [
    { id: "extract", label: "1. Given → Unknown", suffix: " | Method: List Given, Unknown, Formula, Solve, Units, and final sentence answer." },
    { id: "model", label: "2. Equation First", suffix: " | Method: Translate the statement into an equation/model first, then solve step by step." },
    { id: "analogy", label: "3. Plain Story", suffix: " | Method: Explain the wording in simple everyday language before solving." },
    { id: "units", label: "4. Unit Check", suffix: " | Method: Solve and explicitly check dimensional analysis / units and reasonableness." },
    { id: "compare", label: "5. Multi-Method", suffix: " | Method: Show two understandable ways to solve (e.g., algebra + table/inverse check)." }
  ];

  function findTargetInput() {
    const selectors = [
      "#math-input",
      "#problem-input",
      "#solver-input",
      'textarea[placeholder*="math" i]',
      'input[placeholder*="math" i]',
      "textarea",
      'input[type="text"]'
    ];
    for (const selector of selectors) {
      const el = document.querySelector(selector);
      if (el) return el;
    }
    return null;
  }

  function injectStyles() {
    if (document.getElementById("mme-toolbar-styles")) return;
    const style = document.createElement("style");
    style.id = "mme-toolbar-styles";
    style.textContent = `
      .mme-toolbar-wrap {
        margin: 0 0 12px 0;
        padding: 10px;
        border-radius: 12px;
        background: #f8fafc;
        border: 1px solid #cbd5e1;
        font-family: system-ui, -apple-system, sans-serif;
      }
      .mme-toolbar-row {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-items: center;
      }
      .mme-toolbar-row + .mme-toolbar-row {
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1px dashed #cbd5e1;
      }
      .mme-toolbar-label {
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: #475569;
        margin-right: 4px;
      }
      .mme-tab-btn,
      .mme-sym-btn,
      .mme-method-btn {
        appearance: none;
        border: 1px solid #cbd5e1;
        background: #ffffff;
        color: #0f172a;
        font-size: 13px;
        font-weight: 600;
        padding: 5px 9px;
        border-radius: 8px;
        cursor: pointer;
        line-height: 1.25;
      }
      .mme-tab-btn.is-active {
        background: #312e81;
        border-color: #312e81;
        color: #ffffff;
      }
      .mme-method-btn.is-active {
        background: #eef2ff;
        border-color: #4f46e5;
        color: #3730a3;
      }
      .mme-sym-btn:active,
      .mme-method-btn:active,
      .mme-tab-btn:active {
        transform: scale(0.98);
      }
    `;
    document.head.appendChild(style);
  }

  function dispatchInputEvents(input) {
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function insertAtCursor(input, text, cursorOffset = 0) {
    const start = typeof input.selectionStart === "number" ? input.selectionStart : input.value.length;
    const end = typeof input.selectionEnd === "number" ? input.selectionEnd : input.value.length;

    input.value = input.value.slice(0, start) + text + input.value.slice(end);
    input.focus();

    const pos = Math.max(0, Math.min(input.value.length, start + text.length + cursorOffset));
    if (typeof input.setSelectionRange === "function") {
      input.setSelectionRange(pos, pos);
    }
    dispatchInputEvents(input);
  }

  function applyMethodSuffix(input, suffix) {
    const cleaned = input.value.replace(/\s*\|\s*Method:.*$/i, "").trim();
    input.value = cleaned ? `${cleaned}${suffix}` : suffix.replace(/^\s*\|\s*/, "");
    input.focus();
    dispatchInputEvents(input);
  }

  function mountToolbar() {
    const target = findTargetInput();
    if (!target || document.getElementById("mme-toolbar-wrap")) return;

    injectStyles();

    let activeLevel = "secondary";
    let activeMethodId = "extract";

    const wrap = document.createElement("div");
    wrap.id = "mme-toolbar-wrap";
    wrap.className = "mme-toolbar-wrap";
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-label", "Word statement math solver toolbar");

    // Row 1: Grade / Role tabs
    const levelRow = document.createElement("div");
    levelRow.className = "mme-toolbar-row";
    const levelLabel = document.createElement("span");
    levelLabel.className = "mme-toolbar-label";
    levelLabel.textContent = "Level";
    levelRow.appendChild(levelLabel);

    // Row 2: Word problem starters + symbols
    const contentRow = document.createElement("div");
    contentRow.className = "mme-toolbar-row";

    function renderContent() {
      contentRow.innerHTML = "";
      const config = LEVELS[activeLevel];

      const tplLabel = document.createElement("span");
      tplLabel.className = "mme-toolbar-label";
      tplLabel.textContent = "Story / Math";
      contentRow.appendChild(tplLabel);

      for (const item of config.templates) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mme-sym-btn";
        btn.textContent = item.label;
        btn.title = item.title;
        btn.addEventListener("click", () =>
          insertAtCursor(target, item.insert, item.cursorOffset || 0)
        );
        contentRow.appendChild(btn);
      }

      for (const item of config.symbols) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mme-sym-btn";
        btn.textContent = item.label;
        btn.title = item.title;
        btn.addEventListener("click", () =>
          insertAtCursor(target, item.insert, item.cursorOffset || 0)
        );
        contentRow.appendChild(btn);
      }
    }

    const tabButtons = {};
    for (const [key, config] of Object.entries(LEVELS)) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mme-tab-btn" + (key === activeLevel ? " is-active" : "");
      btn.textContent = config.label;
      btn.addEventListener("click", () => {
        activeLevel = key;
        Object.entries(tabButtons).forEach(([k, b]) =>
          b.classList.toggle("is-active", k === activeLevel)
        );
        renderContent();
      });
      tabButtons[key] = btn;
      levelRow.appendChild(btn);
    }

    // Row 3: Explanation methods
    const methodRow = document.createElement("div");
    methodRow.className = "mme-toolbar-row";
    const methodLabel = document.createElement("span");
    methodLabel.className = "mme-toolbar-label";
    methodLabel.textContent = "Solve Style";
    methodRow.appendChild(methodLabel);

    const methodButtons = {};
    for (const m of METHODS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mme-method-btn" + (m.id === activeMethodId ? " is-active" : "");
      btn.textContent = m.label;
      btn.title = m.suffix.replace(/^\s*\|\s*/, "");
      btn.addEventListener("click", () => {
        activeMethodId = m.id;
        Object.entries(methodButtons).forEach(([id, b]) =>
          b.classList.toggle("is-active", id === activeMethodId)
        );
        applyMethodSuffix(target, m.suffix);
      });
      methodButtons[m.id] = btn;
      methodRow.appendChild(btn);
    }

    renderContent();
    wrap.appendChild(levelRow);
    wrap.appendChild(contentRow);
    wrap.appendChild(methodRow);
    target.parentNode.insertBefore(wrap, target);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountToolbar);
  } else {
    mountToolbar();
  }
})();
