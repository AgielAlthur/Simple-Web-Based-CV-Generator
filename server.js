const express = require("express");
const puppeteer = require("puppeteer-core");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

// Edge executable path
const EDGE_PATH =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

// ===== Helper: escape HTML =====
function esc(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ===== Build CV HTML from form data =====
function buildCvHtml(data) {
  // Contact info items
  const contactParts = [];
  if (data.location) contactParts.push(esc(data.location));
  if (data.phone) contactParts.push(esc(data.phone));
  if (data.email) contactParts.push(esc(data.email));
  if (data.linkedin) contactParts.push(esc(data.linkedin));
  if (data.github) contactParts.push(esc(data.github));
  const contactHtml = contactParts
    .map((p) => `<span>${p}</span>`)
    .join('<span class="separator">|</span>');

  // Summary section
  const summarySection = data.summary
    ? `
    <section class="section summary">
      <h2 class="section-title">Professional Summary</h2>
      <p>${esc(data.summary)}</p>
    </section>`
    : "";

  // Experience section
  let experienceSection = "";
  if (data.experience && data.experience.length > 0) {
    const entries = data.experience
      .map((exp) => {
        const bullets = (exp.bullets || [])
          .filter((b) => b.trim())
          .map((b) => `<li>${esc(b)}</li>`)
          .join("");
        const subtitle = [exp.company, exp.location]
          .filter(Boolean)
          .join(" &mdash; ");
        return `
        <div class="entry">
          <div class="entry-header">
            <span class="entry-title">${esc(exp.title)}</span>
            <span class="entry-date">${esc(exp.date)}</span>
          </div>
          ${subtitle ? `<div class="entry-subtitle">${subtitle}</div>` : ""}
          ${bullets ? `<ul>${bullets}</ul>` : ""}
        </div>`;
      })
      .join("");
    experienceSection = `
    <section class="section">
      <h2 class="section-title">Work Experience</h2>
      ${entries}
    </section>`;
  }

  // Education section
  let educationSection = "";
  if (data.education && data.education.length > 0) {
    const entries = data.education
      .map((edu) => {
        const bullets = (edu.bullets || [])
          .filter((b) => b.trim())
          .map((b) => `<li>${esc(b)}</li>`)
          .join("");
        const subtitle = [edu.institution, edu.location]
          .filter(Boolean)
          .join(" &mdash; ");
        return `
        <div class="entry">
          <div class="entry-header">
            <span class="entry-title">${esc(edu.degree)}</span>
            <span class="entry-date">${esc(edu.date)}</span>
          </div>
          ${subtitle ? `<div class="entry-subtitle">${subtitle}</div>` : ""}
          ${bullets ? `<ul>${bullets}</ul>` : ""}
        </div>`;
      })
      .join("");
    educationSection = `
    <section class="section">
      <h2 class="section-title">Education</h2>
      ${entries}
    </section>`;
  }

  // Skills section
  let skillsSection = "";
  if (data.skills && data.skills.length > 0) {
    const rows = data.skills
      .filter((s) => s.category || s.items)
      .map(
        (s) => `
        <span class="skill-category">${esc(s.category)}</span>
        <span class="skill-items">${esc(s.items)}</span>`
      )
      .join("");
    if (rows) {
      skillsSection = `
      <section class="section">
        <h2 class="section-title">Technical Skills</h2>
        <div class="skills-grid">${rows}</div>
      </section>`;
    }
  }

  // Certifications section
  let certSection = "";
  if (data.certifications && data.certifications.length > 0) {
    const items = data.certifications
      .filter((c) => c.name)
      .map((c) => {
        let text = `<strong>${esc(c.name)}</strong>`;
        if (c.issuer) text += ` &mdash; ${esc(c.issuer)}`;
        if (c.year) text += `, ${esc(c.year)}`;
        return `<li>${text}</li>`;
      })
      .join("");
    if (items) {
      certSection = `
      <section class="section">
        <h2 class="section-title">Certifications</h2>
        <ul class="list-inline">${items}</ul>
      </section>`;
    }
  }

  // Languages section
  let langSection = "";
  if (data.languages && data.languages.length > 0) {
    const items = data.languages
      .filter((l) => l.name)
      .map(
        (l) =>
          `<li><strong>${esc(l.name)}</strong>${l.proficiency ? ` &mdash; ${esc(l.proficiency)}` : ""}</li>`
      )
      .join("");
    if (items) {
      langSection = `
      <section class="section">
        <h2 class="section-title">Languages</h2>
        <ul class="list-inline">${items}</ul>
      </section>`;
    }
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>CV - ${esc(data.fullName)}</title>
  <style>
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
      font-size: 10.5pt;
      line-height: 1.5;
      color: #2d2d2d;
      background: #fff;
    }

    .page {
      width: 100%;
      min-height: 297mm;
      padding: 0;
      margin: 0 auto;
    }

    .header {
      text-align: center;
      margin-bottom: 18px;
      padding-bottom: 14px;
      border-bottom: 2px solid #333;
    }

    .header h1 {
      font-size: 26pt;
      font-weight: 700;
      letter-spacing: 1.5px;
      color: #1a1a1a;
      margin-bottom: 6px;
    }

    .header .subtitle {
      font-size: 11pt;
      color: #555;
      font-weight: 400;
      margin-bottom: 8px;
    }

    .contact-info {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 6px 20px;
      font-size: 9.5pt;
      color: #444;
    }

    .contact-info span { white-space: nowrap; }
    .contact-info .separator { color: #bbb; }

    .section { margin-bottom: 16px; }

    .section-title {
      font-size: 12pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #1a1a1a;
      border-bottom: 1px solid #ccc;
      padding-bottom: 3px;
      margin-bottom: 10px;
    }

    .summary p {
      text-align: justify;
      color: #3a3a3a;
    }

    .entry { margin-bottom: 12px; }
    .entry:last-child { margin-bottom: 0; }

    .entry-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 2px;
    }

    .entry-title {
      font-size: 11pt;
      font-weight: 600;
      color: #1a1a1a;
    }

    .entry-date {
      font-size: 9.5pt;
      color: #666;
      white-space: nowrap;
      flex-shrink: 0;
      margin-left: 12px;
    }

    .entry-subtitle {
      font-size: 10pt;
      color: #555;
      font-style: italic;
      margin-bottom: 4px;
    }

    .entry ul { padding-left: 18px; }
    .entry ul li { margin-bottom: 2px; color: #3a3a3a; }

    .skills-grid {
      display: grid;
      grid-template-columns: 140px 1fr;
      gap: 6px 16px;
    }

    .skill-category {
      font-weight: 600;
      color: #1a1a1a;
      text-align: right;
    }

    .skill-items { color: #3a3a3a; }

    .list-inline { list-style: none; padding: 0; }
    .list-inline li { margin-bottom: 3px; color: #3a3a3a; }

    @media print {
      body { background: #fff; }
      .page { padding: 0; width: 100%; min-height: auto; }
    }

    .entry { page-break-inside: avoid; }
  </style>
</head>
<body>
  <div class="page">
    <header class="header">
      <h1>${esc(data.fullName).toUpperCase()}</h1>
      ${data.jobTitle ? `<div class="subtitle">${esc(data.jobTitle)}</div>` : ""}
      <div class="contact-info">${contactHtml}</div>
    </header>
    ${summarySection}
    ${experienceSection}
    ${educationSection}
    ${skillsSection}
    ${certSection}
    ${langSection}
  </div>
</body>
</html>`;
}

// ===== PDF Generation Endpoint =====
app.post("/generate-pdf", async (req, res) => {
  const data = req.body;

  if (!data.fullName || !data.email) {
    return res.status(400).send("Full name and email are required.");
  }

  let browser;
  try {
    const html = buildCvHtml(data);

    browser = await puppeteer.launch({
      executablePath: EDGE_PATH,
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "16mm", right: "16mm", bottom: "16mm", left: "16mm" },
    });

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="CV_${data.fullName.replace(/\s+/g, "_")}.pdf"`,
      "Content-Length": pdfBuffer.length,
    });

    res.send(pdfBuffer);
  } catch (err) {
    console.error("PDF generation error:", err);
    res.status(500).send("Failed to generate PDF: " + err.message);
  } finally {
    if (browser) await browser.close();
  }
});

// ===== Start Server =====
app.listen(PORT, () => {
  console.log(`CV Generator running at http://localhost:${PORT}`);
  console.log("Open the URL above in your browser to start.");
});
