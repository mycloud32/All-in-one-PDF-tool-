window.ToolModules["pdf-merge"] = {
  render(container) {
    container.innerHTML = `
      <div class="form-group">
        <label for="merge-files">Select 2 or more PDF files</label>
        <input type="file" id="merge-files" accept="application/pdf" multiple />
      </div>
      <button id="merge-btn" class="btn-primary">Merge & Download PDF</button>
      <div id="merge-status" class="status-msg"></div>
    `;

    const input = container.querySelector("#merge-files");
    const btn = container.querySelector("#merge-btn");
    const status = container.querySelector("#merge-status");

    btn.addEventListener("click", async () => {
      const files = Array.from(input.files || []);
      if (files.length < 2) {
        status.textContent = "Please select at least 2 PDF files to merge.";
        status.classList.add("show");
        return;
      }

      try {
        status.textContent = "Merging PDFs locally...";
        status.classList.add("show");

        const mergedPdf = await PDFLib.PDFDocument.create();
        for (const file of files) {
          const bytes = await file.arrayBuffer();
          const pdf = await PDFLib.PDFDocument.load(bytes);
          const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
          copiedPages.forEach((page) => mergedPdf.addPage(page));
        }

        const outBytes = await mergedPdf.save();
        const blob = new Blob([outBytes], { type: "application/pdf" });
        window.downloadBlob(blob, "merged-document.pdf");
        status.textContent = "Success! Your merged PDF has been downloaded.";
      } catch (err) {
        status.textContent = "Error merging PDFs: " + err.message;
      }
    });
  }
};
