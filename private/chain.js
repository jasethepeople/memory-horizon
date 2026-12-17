// Memory Horizon — the paid chain. Served ONLY by /api/chain with a valid
// entitlement token (issued after the server verifies a paid Stripe session).
// Never shipped in the public page. Runs in the buyer's browser; the user's
// answers never leave the device.
(function () {
  const $ = (id) => document.getElementById(id);
    const LEVERS = [
      { action: "Record 10 hours of audio in your own voice", years: 26, why: "Your voice carries cadence, humour, and the sound of your name." },
      { action: "Write 20 letters to be opened on specific future dates", years: 22, why: "A dated letter gives someone a reason to return to your words." },
      { action: "Archive and caption 500 photographs", years: 18, why: "Names and context help photographs survive their first viewers." },
      { action: "Commission an oil portrait", years: 11, why: "A durable portrait keeps a face visible in a shared place." },
      { action: "Plant a tree with a brass plaque", years: 15, why: "A living marker can remain part of a familiar landscape." },
      { action: "Publish a book, zine, or long essay under your name", years: 35, why: "Published work can travel beyond people who knew you." },
      { action: "Give a child your mother's or father's name", years: 40, why: "A name can pass through generations in daily use." },
      { action: "Register a surname domain and point it at an archive", years: 9, why: "A maintained address gives the archive a place to be found." }
    ].sort((a, b) => b.years - a.years);

    function renderPaid() {
      $("record-date").textContent = formatDate(state.finalRecordDate);
      const list = $("chain-list");
      list.replaceChildren();
      const ratio = Math.max(0, state.chain.length - 1);
      state.chain.forEach((link, index) => {
        const row = document.createElement("article");
        row.className = "chain-row" + (index < ratio ? " past" : "") + (index === ratio ? " final" : "");
        const rel = index === 0 ? "the youngest who knows you" : index === 1 ? "their child" : index === 2 ? "their grandchild" : "a stranger with your surname";
        const generationName = index === 0 ? "the present" : `generation ${index + 1}`;
        const head = document.createElement("div"); head.className = "chain-head";
        const relation = document.createElement("p"); relation.className = "relation"; relation.textContent = rel;
        const tag = document.createElement("span"); tag.className = "generation"; tag.textContent = generationName;
        head.append(relation, tag);
        const years = document.createElement("div"); years.className = "years";
        const born = document.createElement("span"); born.textContent = `born ${link.birthYear}`;
        const dies = document.createElement("span"); dies.textContent = `dies ${link.deathYear}`;
        years.append(born, dies);
        const bar = document.createElement("div"); bar.className = "lifeline"; bar.setAttribute("aria-hidden", "true");
        const span = document.createElement("span"); span.style.width = `${Math.max(16, Math.min(100, (82 / Math.max(1, state.data.youngestAge + 82)) * 100))}%`; bar.append(span);
        const marker = document.createElement("span");
        if (index === ratio) { marker.className = "generation"; marker.textContent = "last memory"; }
        row.append(head, years, bar);
        if (index === ratio) row.append(marker);
        list.append(row);
      });
      const countLabel = (value) => value === "5" ? "5 or more" : value;
      $("family-context").textContent = `Your answers include ${countLabel(state.data.children)} children and ${countLabel(state.data.grandchildren)} grandchildren.`;
      renderLevers();
      $("cert-memory").textContent = formatDate(state.memoryDate);
      $("cert-record").textContent = formatDate(state.finalRecordDate);
      $("cert-age").textContent = `${state.data.age} years`;
      $("cert-today").textContent = `Estimated on ${formatDate(state.today)}`;
    }
    function renderLevers() {
      const target = $("lever-list"); target.replaceChildren();
      let selected = [];
      try { selected = JSON.parse(localStorage.getItem("memory_horizon_levers") || "[]"); } catch (_) {}
      LEVERS.forEach((lever, index) => {
        const item = document.createElement("li"); item.className = "lever";
        const checkbox = document.createElement("input"); checkbox.type = "checkbox"; checkbox.id = `lever-${index}`; checkbox.checked = selected.includes(index);
        checkbox.addEventListener("change", () => {
          selected = LEVERS.map((_, i) => $( `lever-${i}` ).checked ? i : -1).filter(i => i >= 0);
          try { localStorage.setItem("memory_horizon_levers", JSON.stringify(selected)); } catch (_) {}
          updateLeverTotal(selected);
        });
        const content = document.createElement("div");
        const label = document.createElement("label"); label.htmlFor = checkbox.id; label.textContent = lever.action;
        const why = document.createElement("p"); why.className = "lever-why"; why.textContent = lever.why;
        content.append(label, why);
        const years = document.createElement("span"); years.className = "lever-years"; years.textContent = `+${lever.years} years`;
        item.append(checkbox, content, years); target.append(item);
      });
      updateLeverTotal(selected);
    }
    function updateLeverTotal(selected) {
      const total = selected.reduce((sum, index) => sum + LEVERS[index].years, 0);
      $("years-total").textContent = `Years added so far: ${total}`;
    }
  const SKELETON = `<div id="chain-content" hidden>
        <section class="section" aria-labelledby="record-title">
          <p class="small-caps section-label">Estimated final record</p>
          <h2 id="record-date" class="record-date"></h2>
          <p id="record-title" class="section-copy">This is when the last photograph, letter, or mention of you is gone.</p>
        </section>
        <section class="section" aria-labelledby="chain-title">
          <p class="small-caps section-label">The chain</p>
          <h2 id="chain-title" class="section-title">The people after you.</h2>
          <div id="chain-list" class="chain-list"></div>
          <p id="family-context" class="chain-note"></p>
        </section>
        <section class="section" aria-labelledby="levers-title">
          <p class="small-caps section-label">The levers</p>
          <h2 id="levers-title" class="section-title">Actions that extend the record.</h2>
          <p id="years-total" class="lever-total">Years added so far: 0</p>
          <ul id="lever-list" class="lever-list"></ul>
        </section>
        <section id="certificate" class="certificate" aria-labelledby="certificate-title">
          <p class="small-caps section-label">Memory Horizon</p>
          <h2 id="certificate-title">Estimated record.</h2>
          <div class="certificate-row"><span>Last memory</span><strong id="cert-memory" class="cert-date"></strong></div>
          <div class="certificate-row"><span>Final record</span><strong id="cert-record"></strong></div>
          <div class="certificate-row"><span>Your age</span><strong id="cert-age"></strong></div>
          <p id="cert-today" class="cert-footer"></p>
          <button id="print-button" class="secondary print-button" type="button">Print</button>
        </section>
      </div>
      <button id="change-answers"`;
  function build() {
    if ($("chain-content")) return;
    const wrap = document.createElement("div");
    wrap.innerHTML = SKELETON;
    const node = wrap.firstElementChild;
    const anchor = $("change-answers");
    anchor.parentNode.insertBefore(node, anchor);
    $("print-button").addEventListener("click", () => window.print());
  }
  window.__mhRenderPaid = function () {
    build();
    $("chain-content").hidden = false;
    renderPaid();
  };
})();
