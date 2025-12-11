/**
 * LaTeX Engine Renderer
 * Compiles Handlebars templates to LaTeX, then uses tectonic to generate PDF
 */

import Handlebars from 'handlebars';
import * as fs from 'fs';
import * as path from 'path';
import { execSync, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import type { ResumeData } from '../../types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type LaTeXTemplateName = 'executive' | 'modern' | 'faangpath' | 'sb2nov' | 'awesome';

/**
 * Create a Handlebars instance with custom delimiters for LaTeX
 * Uses << >> instead of {{ }} to avoid conflicts with LaTeX braces
 */
function createHandlebarsInstance(): typeof Handlebars {
  const hbs = Handlebars.create();

  // Helper to join skills array with commas
  // Returns SafeString since skills are already escaped in escapeLatexData
  hbs.registerHelper('joinSkills', (skills: string[]) => {
    if (!skills || !Array.isArray(skills)) return new Handlebars.SafeString('');
    return new Handlebars.SafeString(skills.join(', '));
  });

  return hbs;
}

/**
 * Compile template with custom delimiters
 * Uses [[ ]] instead of {{ }} to avoid ALL conflicts with LaTeX
 * All variables use raw output ({{{ }}}) to prevent HTML escaping since we
 * pre-escape LaTeX special characters in escapeLatexData()
 */
function compileWithCustomDelimiters(source: string, hbs: typeof Handlebars): HandlebarsTemplateDelegate {
  // Step 1: Escape all existing LaTeX braces with placeholders
  let normalizedSource = source
    .replace(/\{/g, '___LBRACE___')
    .replace(/\}/g, '___RBRACE___');

  // Step 2: Replace [[ ]] with {{{ }}} for Handlebars processing (raw/unescaped output)
  // We use triple braces because we pre-escape LaTeX special chars and don't want HTML escaping
  normalizedSource = normalizedSource
    // Block helper openers: [[#each foo]] -> {{#each foo}}
    .replace(/\[\[#(\w+)\s+([^\]]+)\]\]/g, '{{#$1 $2}}')
    // Block helper openers without args: [[#each]] -> {{#each}}
    .replace(/\[\[#(\w+)\]\]/g, '{{#$1}}')
    // Block helper closers: [[/each]] -> {{/each}}
    .replace(/\[\[\/(\w+)\]\]/g, '{{/$1}}')
    // Variable references with helpers: [[joinSkills this.skills]] -> {{{joinSkills this.skills}}}
    .replace(/\[\[(\w+)\s+([^\]]+)\]\]/g, '{{{$1 $2}}}')
    // Variable references: [[name]], [[contact.email]], [[this]], etc. -> {{{name}}}, {{{contact.email}}}, {{{this}}}
    .replace(/\[\[(\w+(?:\.\w+)*)\]\]/g, '{{{$1}}}');

  // Compile template
  const template = hbs.compile(normalizedSource);

  // Return a wrapper that restores braces after rendering
  return (context: unknown) => {
    const result = template(context);
    return result
      .replace(/___LBRACE___/g, '{')
      .replace(/___RBRACE___/g, '}');
  };
}

/**
 * Escape LaTeX special characters in resume data
 */
function escapeLatexData(data: ResumeData): ResumeData {
  const escape = (text: string | undefined): string => {
    if (!text) return '';
    return text
      // LaTeX special characters (order matters - backslash first)
      .replace(/\\/g, '\\textbackslash{}')
      .replace(/&/g, '\\&')
      .replace(/%/g, '\\%')
      .replace(/\$/g, '\\$')
      .replace(/#/g, '\\#')
      .replace(/_/g, '\\_')
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/~/g, '\\textasciitilde{}')
      .replace(/\^/g, '\\textasciicircum{}')
      // Unicode characters not in standard LaTeX fonts
      .replace(/—/g, '---')           // em-dash
      .replace(/–/g, '--')            // en-dash
      .replace(/'/g, "'")             // smart quote
      .replace(/'/g, "'")             // smart quote
      .replace(/"/g, "``")            // smart double quote open
      .replace(/"/g, "''")            // smart double quote close
      .replace(/…/g, '\\ldots{}')     // ellipsis
      .replace(/</g, '$<$')           // less than (math mode)
      .replace(/>/g, '$>$')           // greater than (math mode)
      .replace(/±/g, '$\\pm$')        // plus-minus
      .replace(/×/g, '$\\times$')     // multiplication
      .replace(/÷/g, '$\\div$')       // division
      .replace(/≤/g, '$\\leq$')       // less than or equal
      .replace(/≥/g, '$\\geq$')       // greater than or equal
      .replace(/≠/g, '$\\neq$')       // not equal
      .replace(/•/g, '\\textbullet{}'); // bullet point
  };

  return {
    name: escape(data.name),
    title: escape(data.title),
    contact: {
      location: escape(data.contact.location),
      email: escape(data.contact.email),
      website: data.contact.website ? escape(data.contact.website) : undefined,
      linkedin: data.contact.linkedin ? escape(data.contact.linkedin) : undefined,
      github: data.contact.github ? escape(data.contact.github) : undefined,
      phone: data.contact.phone ? escape(data.contact.phone) : undefined,
    },
    summary: escape(data.summary),
    experience: data.experience.map(exp => ({
      title: escape(exp.title),
      company: escape(exp.company),
      location: exp.location ? escape(exp.location) : undefined,
      startDate: escape(exp.startDate),
      endDate: escape(exp.endDate),
      highlights: exp.highlights.map(h => escape(h)),
    })),
    skills: data.skills.map(cat => ({
      name: escape(cat.name),
      skills: cat.skills.map(s => escape(s)),
    })),
    education: data.education.map(edu => ({
      degree: escape(edu.degree),
      field: escape(edu.field),
      institution: escape(edu.institution),
      startDate: escape(edu.startDate),
      endDate: escape(edu.endDate),
      gpa: edu.gpa ? escape(edu.gpa) : undefined,
      honors: edu.honors ? edu.honors.map(h => escape(h)) : undefined,
    })),
    projects: data.projects?.map(proj => ({
      name: escape(proj.name),
      description: escape(proj.description),
      highlights: proj.highlights?.map(h => escape(h)),
      technologies: proj.technologies?.map(t => escape(t)),
      url: proj.url ? escape(proj.url) : undefined,
    })),
    certifications: data.certifications?.map(c => escape(c)),
  };
}

/**
 * Find tectonic executable
 */
function findTectonic(): string {
  // Check common locations
  const possiblePaths = [
    'tectonic', // In PATH
    '/c/Users/khann/bin/tectonic.exe',
    'C:\\Users\\khann\\bin\\tectonic.exe',
    process.env.HOME ? path.join(process.env.HOME, 'bin', 'tectonic') : '',
    process.env.USERPROFILE ? path.join(process.env.USERPROFILE, 'bin', 'tectonic.exe') : '',
  ].filter(Boolean);

  for (const p of possiblePaths) {
    try {
      const result = spawnSync(p, ['--version'], { encoding: 'utf-8' });
      if (result.status === 0) {
        return p;
      }
    } catch {
      // Continue to next path
    }
  }

  throw new Error(
    'Tectonic LaTeX compiler not found. Install it from https://tectonic-typesetting.github.io/ or use --engine react-pdf instead.'
  );
}

/**
 * Render resume using LaTeX engine
 */
export async function renderLatex(
  data: ResumeData,
  outputPath: string,
  templateName: LaTeXTemplateName = 'executive'
): Promise<void> {
  const hbs = createHandlebarsInstance();

  // Load template
  const templatePath = path.join(__dirname, 'templates', `${templateName}.tex`);

  if (!fs.existsSync(templatePath)) {
    throw new Error(`LaTeX template not found: ${templateName}`);
  }

  const templateSource = fs.readFileSync(templatePath, 'utf-8');
  const template = compileWithCustomDelimiters(templateSource, hbs);

  // Escape LaTeX special characters in data
  const escapedData = escapeLatexData(data);

  // Generate LaTeX source
  const latexSource = template(escapedData);

  // Create temp directory for compilation
  const tempDir = path.join(path.dirname(outputPath), '.latex-temp');
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }

  const texFile = path.join(tempDir, 'resume.tex');
  fs.writeFileSync(texFile, latexSource, 'utf-8');

  // Find tectonic
  const tectonic = findTectonic();

  // Compile LaTeX to PDF
  try {
    const result = spawnSync(
      tectonic,
      [
        texFile,
        '--outdir', tempDir,
        '--keep-logs',
      ],
      {
        encoding: 'utf-8',
        cwd: tempDir,
        timeout: 120000, // 2 minute timeout
      }
    );

    if (result.status !== 0) {
      console.error('LaTeX compilation stderr:', result.stderr);
      console.error('LaTeX compilation stdout:', result.stdout);

      // Try to read the log file for more details
      const logFile = path.join(tempDir, 'resume.log');
      if (fs.existsSync(logFile)) {
        const logContent = fs.readFileSync(logFile, 'utf-8');
        const errorLines = logContent.split('\n').filter(line =>
          line.includes('!') || line.includes('Error') || line.includes('error')
        ).slice(0, 10);
        if (errorLines.length > 0) {
          console.error('LaTeX errors:', errorLines.join('\n'));
        }
      }

      throw new Error(`LaTeX compilation failed: ${result.stderr || result.stdout || 'Unknown error'}`);
    }

    // Move PDF to output location
    const tempPdf = path.join(tempDir, 'resume.pdf');
    if (!fs.existsSync(tempPdf)) {
      throw new Error('PDF was not generated');
    }

    fs.copyFileSync(tempPdf, outputPath);

    // Cleanup temp files (keep .tex for debugging)
    const filesToDelete = ['resume.pdf', 'resume.log', 'resume.aux'];
    for (const file of filesToDelete) {
      const filePath = path.join(tempDir, file);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  } catch (error) {
    // Keep temp files for debugging on error
    throw error;
  }
}

/**
 * List available LaTeX templates
 */
export function listLatexTemplates(): Array<{ name: string; description: string }> {
  return [
    { name: 'executive', description: 'Overleaf-style professional design with serif font (Latin Modern)' },
    { name: 'modern', description: 'Modern sans-serif design with Helvetica font - tech industry style' },
    { name: 'faangpath', description: 'FAANGPath minimalist template - ATS-optimized, black/white, tight margins' },
    { name: 'sb2nov', description: 'sb2nov classic template - clean single-page design, widely used' },
    { name: 'awesome', description: 'Awesome-CV style - modern with accent colors and icons' },
  ];
}
