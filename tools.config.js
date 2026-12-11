/**
 * MODULAR TOOL REGISTRY
 * -------------------------------------------------------------
 * Future-proof plugin system:
 * To add a new tool/feature without editing index.html or app.js:
 * 1. Create a new JS file inside /features/ (e.g., features/pdf-split.js)
 * 2. Register it in the window.APP_TOOLS array below.
 * 3. Upload to GitHub — the site updates automatically!
 */
window.APP_TOOLS = [
  {
    id: "pdf-merge",
    name: "Merge PDFs",
    icon: "📑",
    description: "Combine multiple PDF files into one single document locally in your browser.",
    script: "features/pdf-merge.js"
  },
  {
    id: "img-to-pdf",
    name: "Images to PDF",
    icon: "🖼️",
    description: "Convert JPG/PNG images into a clean, downloadable multi-page PDF.",
    script: "features/img-to-pdf.js"
  },
  {
    id: "cv-builder",
    name: "Pro CV Generator",
    icon: "📄",
    description: "Create a clean, ATS-friendly Resume/CV with live preview and 1-click PDF export.",
    script: "features/cv-builder.js"
  },
  {
    id: "invoice-maker",
    name: "Invoice Generator",
    icon: "🧾",
    description: "Generate professional business invoices with automatic tax/total calculation.",
    script: "features/invoice-maker.js"
  }
];
