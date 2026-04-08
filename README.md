# Simple Web-Based CV Generator

A lightweight web application that lets you fill in a form with your personal and professional details, then generates a clean, professionally formatted CV in PDF format.

Built with **Node.js**, **Express**, and **Puppeteer Core** for HTML-to-PDF conversion using a Chromium-based browser (Microsoft Edge).

## Features

- **Web-based form interface** -- fill in your CV details directly in the browser
- **Dynamic form fields** -- add or remove entries for work experience, education, skills, certifications, and languages
- **Instant PDF generation** -- generates a clean, minimal A4-formatted PDF ready to download
- **No account required** -- runs entirely on your local machine

## CV Sections

The generated CV includes the following sections:

- Personal Information (name, job title, contact details, LinkedIn, GitHub)
- Professional Summary
- Work Experience (with bullet points for responsibilities/achievements)
- Education
- Technical Skills (categorized)
- Certifications
- Languages

## Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- A Chromium-based browser installed on your system (Microsoft Edge or Google Chrome)

## Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/AgielAlthur/Simple-Web-Based-CV-Generator.git
   cd Simple-Web-Based-CV-Generator
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. **(If needed)** Update the browser path in `server.js`:

   By default, the app uses Microsoft Edge at:

   ```
   C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe
   ```

   If your browser is installed elsewhere, update the `EDGE_PATH` variable in `server.js` (line 13-14) to point to your Chromium-based browser executable.

## Usage

1. Start the server:

   ```bash
   node server.js
   ```

2. Open your browser and navigate to:

   ```
   http://localhost:3000
   ```

3. Fill in the form with your details. Use the **"+ Add"** buttons to add more entries for experience, education, skills, etc.

4. Click **"Generate PDF"** to download your CV.

5. To stop the server, press `Ctrl+C` in the terminal.

## Project Structure

```
Simple-Web-Based-CV-Generator/
  server.js            # Express server + PDF generation logic
  public/
    index.html         # Form UI (frontend)
  package.json         # Project metadata and dependencies
  .gitignore           # Ignored files (node_modules, PDFs, CSVs)
```

## Tech Stack

- **Backend:** Node.js, Express
- **PDF Engine:** Puppeteer Core (headless Chromium-based browser rendering)
- **Frontend:** Vanilla HTML, CSS, JavaScript (no frameworks)

## License

ISC
