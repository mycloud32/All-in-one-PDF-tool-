window.ToolModules["img-to-pdf"] = {
  render(container) {
    container.innerHTML = `
      <div class="form-group">
        <label for="img-files">Select JPG or PNG images (Multiple supported)</label>
        <input type="file" id="img-files" accept="image/jpeg,image/png" multiple />
      </div>
      <div class="form-group">
        <label for="img-page-size">Page Fit Option</label>
        <select id="img-page-size">
          <option value="fit">Match Each Image Size (Best Quality)</option>
          <option value="a4">Standard A4 Page (Centered)</option>
        </select>
      </div>
      <button id="img-convert-btn" class="btn-primary">Convert & Download PDF</button>
      <div id="img-status" class="status-msg"></div>
    `;

    const input = container.querySelector("#img-files");
    const sizeSelect = container.querySelector("#img-page-size");
    const btn = container.querySelector("#img-convert-btn");
    const status = container.querySelector("#img-status");

    btn.addEventListener("click", async () => {
      const files = Array.from(input.files || []);
      if (files.length === 0) {
        status.textContent = "Please select at least one JPG or PNG image.";
        status.classList.add("show");
        return;
      }

      try {
        status.textContent = "Creating PDF from images...";
        status.classList.add("show");

        const pdfDoc = await PDFLib.PDFDocument.create();
        const mode = sizeSelect.value;

        for (const file of files) {
          const bytes = await file.arrayBuffer();
          let embeddedImg;
          if (file.type === "image/png") {
            embeddedImg = await pdfDoc.embedPng(bytes);
          } else {
            embeddedImg = await pdfDoc.embedJpg(bytes);
          }

          const { width, height } = embeddedImg.scale(1);

          if (mode === "a4") {
            const page = pdfDoc.addPage([595.28, 841.89]);
            const margin = 36;
            const maxW = 595.28 - margin * 2;
            const maxH = 841.89 - margin * 2;
            const ratio = Math.min(maxW / width, maxH / height, 1);
            const drawW = width * ratio;
            const drawH = height * ratio;
            page.drawImage(embeddedImg, {
              x: (595.28 - drawW) / 2,
              y: (841.89 - drawH) / 2,
              width: drawW,
              height: drawH
            });
          } else {
            const page = pdfDoc.addPage([width, height]);
            page.drawImage(embeddedImg, { x: 0, y: 0, width, height });
          }
        }

        const outBytes = await pdfDoc.save();
        const blob = new Blob([outBytes], { type: "application/pdf" });
        window.downloadBlob(blob, "images-converted.pdf");
        status.textContent = "Done! Your PDF has been downloaded.";
      } catch (err) {
        status.textContent = "Error converting images: " + err.message;
      }
    });
  }
};
