window.ToolModules["invoice-maker"] = {
  render(container) {
    container.innerHTML = `
      <div class="form-grid">
        <div class="form-group">
          <label for="inv-from">Your Business / Name</label>
          <input type="text" id="inv-from" dir="auto" value="DocuForge Digital Agency" />
        </div>
        <div class="form-group">
          <label for="inv-to">Bill To (Client Name)</label>
          <input type="text" id="inv-to" dir="auto" value="Global Retail Ltd." />
        </div>
      </div>

      <div class="form-grid">
        <div class="form-group">
          <label for="inv-number">Invoice Number</label>
          <input type="text" id="inv-number" dir="auto" value="INV-2026-001" />
        </div>
        <div class="form-group">
          <label for="inv-currency">Currency Symbol (e.g. টাকা, ৳, ر.س, $)</label>
          <input type="text" id="inv-currency" dir="auto" value="৳" />
        </div>
      </div>

      <div class="form-group">
        <label>Line Items (Description | Qty | Unit Price)</label>
        <div id="inv-items" style="display:flex; flex-direction:column; gap:8px;">
          <div class="inv-row" style="display:grid; grid-template-columns:2fr 1fr 1fr; gap:8px;">
            <input type="text" class="item-desc" dir="auto" value="মুড়ি" />
            <input type="number" class="item-qty" value="3" min="1" step="any" />
            <input type="number" class="item-price" value="95" min="0" step="any" />
          </div>
          <div class="inv-row" style="display:grid; grid-template-columns:2fr 1fr 1fr; gap:8px;">
            <input type="text" class="item-desc" dir="auto" value="চিড়া" />
            <input type="number" class="item-qty" value="5" min="1" step="any" />
            <input type="number" class="item-price" value="120" min="0" step="any" />
          </div>
        </div>
        <button type="button" id="inv-add-row" style="margin-top:8px; padding:6px 12px; border:1px solid #cbd5e1; background:#f8fafc; border-radius:6px; cursor:pointer; width:fit-content;">+ Add Item</button>
      </div>

      <div class="form-grid">
        <div class="form-group">
          <label for="inv-tax">Tax / VAT (%)</label>
          <input type="number" id="inv-tax" value="0" min="0" step="any" />
        </div>
        <div class="form-group">
          <label>Calculated Total</label>
          <div id="inv-total-display" dir="auto" style="padding:10px 12px; background:#ccfbf1; color:#0f766e; font-weight:700; border-radius:8px;"></div>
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

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function calculateTotals() {
      const rows = Array.from(itemsWrap.querySelectorAll(".inv-row"));
      let subtotal = 0;
      const items = rows.map((row) => {
        const desc = row.querySelector(".item-desc").value.trim() || "Item";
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
      totalDisplay.textContent = `${cur} ${grandTotal.toFixed(2)} (Subtotal: ${cur} ${subtotal.toFixed(2)} + Tax: ${cur} ${taxAmt.toFixed(2)})`;
      return { items, subtotal, taxPct, taxAmt, grandTotal, cur };
    }

    addRowBtn.addEventListener("click", () => {
      const div = document.createElement("div");
      div.className = "inv-row";
      div.style.cssText = "display:grid; grid-template-columns:2fr 1fr 1fr; gap:8px;";
      div.innerHTML = `
        <input type="text" class="item-desc" dir="auto" placeholder="Item description" />
        <input type="number" class="item-qty" value="1" min="1" step="any" />
        <input type="number" class="item-price" value="0" min="0" step="any" />
      `;
      itemsWrap.appendChild(div);
    });

    container.addEventListener("input", calculateTotals);
    calculateTotals();

    downloadBtn.addEventListener("click", async () => {
      try {
        status.textContent = "Generating Unicode PDF (Bangla / Arabic / English)...";
        status.classList.add("show");

        const { items, subtotal, taxPct, taxAmt, grandTotal, cur } = calculateTotals();
        const fromName = escapeHtml(container.querySelector("#inv-from").value.trim());
        const toName = escapeHtml(container.querySelector("#inv-to").value.trim());
        const invNum = escapeHtml(container.querySelector("#inv-number").value.trim());
        const safeCur = escapeHtml(cur);
        const today = new Date().toLocaleDateString();

        const rowsHtml = items.map((it) => `
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td dir="auto" style="padding: 12px 10px; font-size: 14px; color: #0f172a;">${escapeHtml(it.desc)}</td>
            <td style="padding: 12px 10px; text-align: center; font-size: 14px;">${it.qty}</td>
            <td dir="auto" style="padding: 12px 10px; text-align: right; font-size: 14px;">${safeCur} ${it.price.toFixed(2)}</td>
            <td dir="auto" style="padding: 12px 10px; text-align: right; font-size: 14px; font-weight: 600;">${safeCur} ${it.lineTotal.toFixed(2)}</td>
          </tr>
        `).join("");

        const html = `
          <div style="background: #0f172a; color: #ffffff; padding: 32px 44px; display: flex; justify-content: space-between; align-items: center;">
            <div style="font-size: 28px; font-weight: 800; letter-spacing: 1px;">INVOICE</div>
            <div style="font-size: 13px; color: #ccfbf1; text-align: right;">
              <div><strong>#${invNum}</strong></div>
              <div>Date: ${today}</div>
            </div>
          </div>

          <div style="padding: 36px 44px;">
            <div style="display: flex; justify-content: space-between; gap: 24px; margin-bottom: 32px;">
              <div style="flex: 1;">
                <div style="font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 4px;">FROM:</div>
                <div dir="auto" style="font-size: 16px; font-weight: 700; color: #0f172a;">${fromName}</div>
              </div>
              <div style="flex: 1;">
                <div style="font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 4px;">BILL TO:</div>
                <div dir="auto" style="font-size: 16px; font-weight: 700; color: #0f172a;">${toName}</div>
              </div>
            </div>

            <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
              <thead>
                <tr style="background: #f1f5f9; color: #334155; font-size: 12px; text-transform: uppercase;">
                  <th style="padding: 12px 10px; text-align: left;">Description</th>
                  <th style="padding: 12px 10px; text-align: center;">Qty</th>
                  <th style="padding: 12px 10px; text-align: right;">Price</th>
                  <th style="padding: 12px 10px; text-align: right;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
            </table>

            <div style="margin-left: auto; width: 320px; border-top: 2px solid #cbd5e1; padding-top: 14px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px;">
                <span style="color: #475569;">Subtotal:</span>
                <span dir="auto">${safeCur} ${subtotal.toFixed(2)}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 14px;">
                <span style="color: #475569;">Tax (${taxPct}%):</span>
                <span dir="auto">${safeCur} ${taxAmt.toFixed(2)}</span>
              </div>
              <div style="display: flex; justify-content: space-between; font-size: 18px; font-weight: 800; color: #0d9488; border-top: 1px solid #e2e8f0; padding-top: 10px;">
                <span>Grand Total:</span>
                <span dir="auto">${safeCur} ${grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        `;

        await window.exportHtmlToPdf(html, `${invNum || "invoice"}.pdf`);
        status.textContent = "Invoice PDF downloaded with full Unicode support!";
      } catch (err) {
        status.textContent = "Error creating invoice: " + err.message;
      }
    });
  }
};
