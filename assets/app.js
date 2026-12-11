(function () {
  const navEl = document.getElementById("tool-nav");
  const headerEl = document.getElementById("workspace-header");
  const bodyEl = document.getElementById("workspace-body");
  const loadedScripts = new Set();

  window.ToolModules = window.ToolModules || {};

  // Helper function for 1-click download across all modules
  window.downloadBlob = function (blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (loadedScripts.has(src)) return resolve();
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => {
        loadedScripts.add(src);
        resolve();
      };
      s.onerror = () => reject(new Error("Failed to load module: " + src));
      document.body.appendChild(s);
    });
  }

  async function selectTool(tool) {
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.id === tool.id);
    });

    headerEl.innerHTML = `
      <h2>${tool.icon} ${tool.name}</h2>
      <p>${tool.description}</p>
    `;
    bodyEl.innerHTML = `<p style="color:#64748b;">Loading module...</p>`;

    try {
      await loadScript(tool.script);
      const mod = window.ToolModules[tool.id];
      if (mod && typeof mod.render === "function") {
        bodyEl.innerHTML = "";
        mod.render(bodyEl);
      } else {
        bodyEl.innerHTML = `<p style="color:#dc2626;">Module "${tool.id}" did not register properly.</p>`;
      }
    } catch (err) {
      bodyEl.innerHTML = `<p style="color:#dc2626;">${err.message}</p>`;
    }
  }

  function init() {
    const tools = window.APP_TOOLS || [];
    navEl.innerHTML = "";
    tools.forEach((tool) => {
      const btn = document.createElement("button");
      btn.className = "nav-btn";
      btn.dataset.id = tool.id;
      btn.innerHTML = `<span>${tool.icon}</span><span>${tool.name}</span>`;
      btn.addEventListener("click", () => selectTool(tool));
      navEl.appendChild(btn);
    });

    if (tools.length > 0) {
      selectTool(tools[0]);
    }
  }

  init();
})();
