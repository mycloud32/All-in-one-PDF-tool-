window.ToolModules["cv-builder"] = {
  render(container) {
    container.innerHTML = `
      <div class="form-grid">
        <div class="form-group">
          <label for="cv-name">Full Name</label>
          <input type="text" id="cv-name" placeholder="e.g., Tanvir Ahmed" value="Tanvir Ahmed" />
        </div>
        <div class="form-group">
          <label for="cv-title">Professional Title</label>
          <input type="text" id="cv-title" placeholder="e.g., Frontend Web Developer" value="Frontend Web Developer" />
        </div>
      </div>

      <div class="form-grid">
        <div class="form-group">
          <label for="cv-email">Email Address</label>
          <input type="email" id="cv-email" placeholder="you@example.com" value="tanvir@example.com" />
        </div>
        <div class="form-group">
          <label for="cv-phone">Phone & Location</label>
          <input type="text" id="cv-phone" placeholder="+880 1700-000000 | Dhaka" value="+880 1700-000000 | Dhaka" />
        </div>
      </div>

      <div class="form-group">
        <label for="cv-summary">Professional Summary</label>
        <textarea id="cv-summary" rows="3">Results-driven web developer skilled in building fast, responsive, client-side web applications with modern JavaScript.</textarea>
      </div>

      <div class="form-group">
        <label for="cv-skills">Key Skills (Comma separated)</label>
        <input type="text" id="cv-skills" value="HTML5, CSS3, JavaScript, React, Git, UI/UX Design" />
      </div>

      <div class="form-group">
        <label for="cv-exp">Work Experience / Projects</label>
        <textarea id="cv-exp" rows="4">Frontend Developer — TechStudio (2023 - Present)
- Built modular web tools and responsive user interfaces.
- Optimized page load performance by 40%.</textarea>
      </div>

      <div class="form-group">
        <label for="cv-edu">Education</label>
        <textarea id="cv-edu" rows="2">B.Sc. in Computer Science — University of Dhaka (2019 - 2023)</textarea>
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

    function getVal(id) {
      return container.querySelector("#" + id).value.trim();
    }

    function updatePreview() {
      preview.innerHTML = `
        <div style="font-size:11px; text-transform:uppercase; color:#0d9488; font-weight:700; margin-bottom:6px;">Live Preview</div>
        <h3 style="font-size:18px; color:#0f172a;">${getVal("cv-name") || "Your Name"}</h3>
        <div style="color:#0d9488; font-weight:600; font-size:13px;">${getVal("cv-title")}</div>
        <div style="color:#64748b; font-size:12px; margin-bottom:10px;">${getVal("cv-email")} • ${getVal("cv-phone")}</div>
        <p style="font-size:13px; color:#334155; margin-bottom:8px;"><strong>Summary:</strong> ${getVal("cv-summary")}</p>
        <p style="font-size:13px; color:#334155;"><strong>Skills:</strong> ${getVal("cv-skills")}</p>
      `;
    }

    fields.forEach((id) => {
      container.querySelector("#" + id).addEventListener("input", updatePreview);
    });
    updatePreview();

    btn.addEventListener("click", () => {
      try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ unit: "pt", format: "a4" });
        const margin = 48;
        const maxWidth = 595.28 - margin * 2;
        let y = 56;

        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.setTextColor(15, 23, 42);
        doc.text(getVal("cv-name") || "Curriculum Vitae", margin, y);
        y += 22;

        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(13, 148, 136);
        doc.text(getVal("cv-title"), margin, y);
        y += 18;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139);
        doc.text(`${getVal("cv-email")}  |  ${getVal("cv-phone")}`, margin, y);
        y += 14;

        doc.setDrawColor(203, 213, 225);
        doc.line(margin, y, 595.28 - margin, y);
        y += 22;

        function addSection(title, content) {
          if (!content) return;
          doc.setFont("helvetica", "bold");
          doc.setFontSize(11);
          doc.setTextColor(13, 148, 136);
          doc.text(title.toUpperCase(), margin, y);
          y += 15;

          doc.setFont("helvetica", "normal");
          doc.setFontSize(10.5);
          doc.setTextColor(30, 41, 59);
          const lines = doc.splitTextToSize(content, maxWidth);
          doc.text(lines, margin, y);
          y += lines.length * 14 + 14;
        }

        addSection("Professional Summary", getVal("cv-summary"));
        addSection("Core Skills", getVal("cv-skills"));
        addSection("Experience & Projects", getVal("cv-exp"));
        addSection("Education", getVal("cv-edu"));

        const fileName = (getVal("cv-name") || "resume").toLowerCase().replace(/\s+/g, "-") + "-cv.pdf";
        doc.save(fileName);
        status.textContent = "CV downloaded successfully!";
        status.classList.add("show");
      } catch (err) {
        status.textContent = "Error generating CV: " + err.message;
        status.classList.add("show");
      }
    });
  }
};
