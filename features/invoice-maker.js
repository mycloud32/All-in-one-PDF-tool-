window.ToolModules["invoice-maker"] = {
  render(container) {
    container.innerHTML = `
      <div class="form-grid">
        <div class="form-group">
          <label for="inv-from">Your Business / Name</label>
          <input type="text" id="inv-from" value="DocuForge Digital Agency" />
        </div>
        <div class="form-group">
          <label for="inv-to">Bill To (Client Name)</label>
          <input type="text" id="inv-to" value="Global Retail Ltd." />
        </div>
      </div>

      <div class="form-grid">
        <div class="form-group">
          <label for="inv-number">Invoice Number</label>
          <input type="text" id="inv-number" value="INV-2026-001" />
        </div>
        <div class="form-group">
          <label for="inv-currency">Currency Symbol</label>
          <input type="text" id="inv-currency" value="$" />
        </div>
      </div>

      <div class="form-group">
        <label>Line Items (Description | Qty | Unit Price)</label>
        <div id="inv-items" style="display:flex; flex-direction:column; gap:8px;">
          <div class="inv-row" style="display:grid; grid-template-columns:2fr 1fr 1fr; gap:8px;">
            <input type="text" class="item-desc" value="Website UI/UX Design" />
            <input type="number" class="item-qty" value="1" min="1" />
            <input type="number" class="item-price" value="250" min="0" />
          </div>
          <div class="inv-row" style="display:grid; grid-template-columns:2fr 1fr 1fr; gap:8px;">
            <input type="text" class="item-desc" value="Frontend Development" />
            <input type="number" class="item-qty" value="1" min="1" />
            <input type="number" class="item-price" value="400" min="0" />
          </div>
        </div>
        <button type="button" id="inv-add-row" style="margin-top:8px; padding:6px 12px; border:1px solid #cbd5e1; background:#f8fafc; border-radius:6px; cursor:pointer; width:fit-content;">+ Add Item</button>
      </div>

      <div class="form-grid">
        <div class="form-group">
          <label for="inv-tax">Tax / VAT (%)</label>
          <input type="number" id="inv-tax" value="5" min="0" />
        </div>
        <div class="form-group">
          <label>Calculated Total</label>
          <div id="inv-total-display" style="padding:10px 12px; background:#ccfbf1; color:#0f766e; font-weight:700; border-radius:8px;">$682.50</div>
        </div>
      </div>

      <button id="inv-download-btn" class="btn-primary">Generate & Download Invoice PDF</button>
      <div id="inv-status" class="status-msg"></div>
    `;

    const itemsWrap = container.querySelector("#inv-items");
    const addRowBtn = container.querySelector("#inv-add-row");
    const taxInput = container.querySelector("#inv-tax");
    const currencyInput = container.querySelector("#inv-currency");
    const totalDisplay = container.querySelector("#inv-total-display");
    const downloadBtn = container.querySelector("#inv-download-btn");
    const status = container.querySelector("#inv-status");

    function calculateTotals() {
      const rows = Array.from(itemsWrap.querySelectorAll(".inv-row"));
      let subtotal = 0;
      const items = rows.map((row) => {
        const desc = row.querySelector(".item-desc").value.trim() || "Service";
        const qty = parseFloat(row.querySelector(".item-qty").value) || 0;
        const price = parseFloat(row.querySelector(".item-price").value) || 0;
        const lineTotal = qty * price;
        subtotal += lineTotal;
        return { desc, qty, price, lineTotal };
      });
      const taxPct = parseFloat(taxInput.value) || 0;
      const taxAmt = subtotal * (taxPct / 100);
      const grandTotal = subtotal + taxAmt;
      const cur = currencyInput.value.trim() || "$";
      totalDisplay.textContent = `${cur}${grandTotal.toFixed(2)} (Subtotal: ${cur}${subtotal.toFixed(2)} + Tax: ${cur}${taxAmt.toFixed(2)})`;
      return { items, subtotal, taxPct, taxAmt, grandTotal, cur };
    }

    addRowBtn.addEventListener("click", () => {
      const div = document.createElement("div");
      div.className = "inv-row";
      div.style.cssText = "display:grid; grid-template-columns:2fr 1fr 1fr; gap:8px;";
      div.innerHTML = `
        <input type="text" class="item-desc" placeholder="Item description" />
        <input type="number" class="item-qty" value="1" min="1" />
        <input type="number" class="item-price" value="0" min="0" />
      `;
      itemsWrap.appendChild(div);
    });

    container.addEventListener("input", calculateTotals);
    calculateTotals();

    downloadBtn.addEventListener("click", () => {
      try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ unit: "pt", format: "a4" });
        const margin = 48;
        const { items, subtotal, taxPct, taxAmt, grandTotal, cur } = calculateTotals();

        const fromName = container.querySelector("#inv-from").value.trim();
        const toName = container.querySelector("#inv-to").value.trim();
        const invNum = container.querySelector("#inv-number").value.trim();
        const today = new Date().toLocaleDateString();

        doc.setFillColor(15, 23, 42);
        doc.rect(0, 0, 595.28, 90, "F");

        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.setTextColor(255, 255, 255);
        doc.text("INVOICE", margin, 54);

        doc.setFontSize(10);
        doc.setTextColor(204, 251, 241);
        doc.text(`#${invNum}  |  Date: ${today}`, 595.28 - margin, 54, { align: "right" });

        let y = 125;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139);
        doc.text("FROM:", margin, y);
        doc.text("BILL TO:", 320, y);
        y += 16;

        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(15, 23, 42);
        doc.text(fromName, margin, y);
        doc.text(toName, 320, y);
        y += 36;

        doc.setFillColor(241, 245, 249);
        doc.rect(margin, y - 14, 595.28 - margin * 2, 24, "F");
        doc.setFontSize(10);
        doc.setTextColor(51, 65, 85);
        doc.text("DESCRIPTION", margin + 8, y + 2);
        doc.text("QTY", 340, y + 2);
        doc.text("PRICE", 410, y + 2);
        doc.text("TOTAL", 595.28 - margin - 8, y + 2, { align: "right" });
        y += 26;

        doc.setFont("helvetica", "normal");
        items.forEach((it) => {
          doc.text(it.desc, margin + 8, y);
          doc.text(String(it.qty), 340, y);
          doc.text(`${cur}${it.price.toFixed(2)}`, 410, y);
          doc.text(`${cur}${it.lineTotal.toFixed(2)}`, 595.28 - margin - 8, y, { align: "right" });
          y += 22;
        });

        y += 12;
        doc.setDrawColor(203, 213, 225);
        doc.line(320, y, 595.28 - margin, y);
        y += 20;

        doc.text("Subtotal:", 340, y);
        doc.text(`${cur}${subtotal.toFixed(2)}`, 595.28 - margin - 8, y, { align: "right" });
        y += 18;

        doc.text(`Tax (${taxPct}%):`, 340, y);
        doc.text(`${cur}${taxAmt.toFixed(2)}`, 595.28 - margin - 8, y, { align: "right" });
        y += 22;

        doc.setFont("helvetica", "bold");
        doc.setFontSize(13);
        doc.setTextColor(13, 148, 136);
        doc.text("Grand Total:", 340, y);
        doc.text(`${cur}${grandTotal.toFixed(2)}`, 595.28 - margin - 8, y, { align: "right" });

        doc.save(`${invNum || "invoice"}.pdf`);
        status.textContent = "Invoice PDF downloaded!";
        status.classList.add("show");
      } catch (err) {
        status.textContent = "Error creating invoice: " + err.message;
        status.classList.add("show");
      }
    });
  }
};
