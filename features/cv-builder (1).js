window.ToolModules["cv-builder"] = {
  render(container) {
    container.innerHTML = `
      <div class="form-grid">
        <div class="form-group">
          <label for="cv-name">Full Name</label>
          <input type="text" id="cv-name" dir="auto" value="Tanvir Ahmed" />
        </div>
        <div class="form-group">
          <label for="cv-title">Professional Title</label>
          <input type="text" id="cv-title" dir="auto" value="Frontend Web Developer" />
        </div>
      </div>

      <div class="form-grid">
        <div class="form-group">
          <label for="cv-email">Email Address</label>
          <input type="email" id="cv-email" value="tanvir@example.com" />
        </div>
        <div class="form-group">
          <label for="cv-phone">Phone & Location</label>
          <input type="text" id="cv-phone" dir="auto" value="+880 1700-000000 | Dhaka" />
        </div>
      </div>

      <div class="form-group">
        <label for="cv-summary">Professional Summary</label>
        <textarea id="cv-summary" dir="auto" rows="3">Results-driven web developer skilled in building fast, responsive, client-side web applications with modern JavaScript.</textarea>
      </div>

      <div class="form-group">
        <label for="cv-skills">Key Skills (Comma separated)</label>
        <input type="text" id="cv-skills" dir="auto" value="HTML5, CSS3, JavaScript, React, Git, UI/UX Design" />
      </div>

      <div class="form-group">
        <label for="cv-exp">Work Experience / Projects</label>
        <textarea id="cv-exp" dir="auto" rows="4">Frontend Developer — TechStudio (2023 - Present)
- Built modular web tools and responsive user interfaces.
- Optimized page load performance by 40%.</textarea>
      </div>

      <div class="form-group">
        <label for="cv-edu">Education</label>
        <textarea id="cv-edu" dir="auto" rows="2">B.Sc. in Computer Science — University of Dhaka (2019 - 2023)</textarea>
      </div>

      <div class="preview-card" id="cv-live-preview"></div>

      <div style="margin-top: 16px;">
        <button id="cv-download-btn" class="btn-primary">Download CV as PDF</button>
      </div>
      <div id="cv-status" class="status-msg"></div>
    `;

    const fields = ["cv-name", "cv-title", "cv-email", "cv-phone", "cv-summary", "cv-skills", "cv-exp", "cv-edu"];
    const preview = container.querySelector("#cv-live-preview");
    const btn = container.querySelector("#cv-download-btn");
    const status = container.querySelector("#cv-status");

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function getVal(id) {
      return container.querySelector("#" + id).value.trim();
    }

    function updatePreview() {
      preview.innerHTML = `
        <div style="font-size:11px; text-transform:uppercase; color:#0d9488; font-weight:700; margin-bottom:6px;">Live Preview</div>
        <h3 dir="auto" style="font-size:18px; color:#0f172a;">${escapeHtml(getVal("cv-name") || "Your Name")}</h3>
        <div dir="auto" style="color:#0d9488; font-weight:600; font-size:13px;">${escapeHtml(getVal("cv-title"))}</div>
        <div dir="auto" style="color:#64748b; font-size:12px; margin-bottom:10px;">${escapeHtml(getVal("cv-email"))} • ${escapeHtml(getVal("cv-phone"))}</div>
        <p dir="auto" style="font-size:13px; color:#334155; margin-bottom:8px;"><strong>Summary:</strong> ${escapeHtml(getVal("cv-summary"))}</p>
        <p dir="auto" style="font-size:13px; color:#334155;"><strong>Skills:</strong> ${escapeHtml(getVal("cv-skills"))}</p>
      `;
    }

    fields.forEach((id) => {
      container.querySelector("#" + id).addEventListener("input", updatePreview);
    });
    updatePreview();

    btn.addEventListener("click", async () => {
      try {
        status.textContent = "Generating Unicode CV PDF (Bangla / Arabic / English)...";
        status.classList.add("show");

        const name = escapeHtml(getVal("cv-name") || "Curriculum Vitae");
        const title = escapeHtml(getVal("cv-title"));
        const email = escapeHtml(getVal("cv-email"));
        const phone = escapeHtml(getVal("cv-phone"));
        const summary = escapeHtml(getVal("cv-summary")).replace(/\n/g, "<br>");
        const skills = escapeHtml(getVal("cv-skills"));
        const exp = escapeHtml(getVal("cv-exp")).replace(/\n/g, "<br>");
        const edu = escapeHtml(getVal("cv-edu")).replace(/\n/g, "<br>");

        const sectionBlock = (heading, body) => body ? `
          <div style="margin-bottom: 22px;">
            <div style="font-size: 13px; font-weight: 700; color: #0d9488; text-transform: uppercase; letter-spacing: 0.6px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 8px;">
              ${heading}
            </div>
            <div dir="auto" style="font-size: 14px; color: #1e293b; line-height: 1.65;">${body}</div>
          </div>
        ` : "";

        const html = `
          <div style="padding: 46px 50px;">
            <div style="border-bottom: 2px solid #0d9488; padding-bottom: 16px; margin-bottom: 24px;">
              <h1 dir="auto" style="font-size: 28px; font-weight: 800; color: #0f172a; margin: 0 0 4px 0;">${name}</h1>
              <div dir="auto" style="font-size: 15px; font-weight: 600; color: #0d9488; margin-bottom: 6px;">${title}</div>
              <div dir="auto" style="font-size: 13px; color: #64748b;">${email} &nbsp;|&nbsp; ${phone}</div>
            </div>
            ${sectionBlock("Professional Summary", summary)}
            ${sectionBlock("Core Skills", skills)}
            ${sectionBlock("Experience & Projects", exp)}
            ${sectionBlock("Education", edu)}
          </div>
        `;

        await window.exportHtmlToPdf(html, "resume-cv.pdf");
        status.textContent = "CV downloaded successfully with full Unicode support!";
      } catch (err) {
        status.textContent = "Error generating CV: " + err.message;
      }
    });
  }
};
