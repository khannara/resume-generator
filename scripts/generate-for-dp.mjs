/**
 * Generate LaTeX resume PDF for digital-portfolio
 * Usage: node scripts/generate-for-dp.mjs [template]
 * Templates: executive, modern (default: modern)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import the renderer from local dist
const { renderLatex } = await import('../dist/engines/latex/renderer.js');

const template = process.argv[2] || 'modern';
const dpResumePath = path.join(__dirname, '../../digital-portfolio/resume');
const resumeData = JSON.parse(fs.readFileSync(path.join(dpResumePath, 'resume.json'), 'utf-8'));
const outputPath = template === 'modern'
  ? path.join(dpResumePath, '../public/khannara-phay-resume.pdf')
  : path.join(dpResumePath, `khannara-phay-latex-${template}.pdf`);

console.log(`Generating ${template} template PDF...`);

await renderLatex(resumeData, outputPath, template);

console.log(`Generated: ${outputPath}`);
