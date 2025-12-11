/**
 * Resume Renderer - Engine Router
 * Supports multiple PDF generation engines: react-pdf and latex
 */

import * as fs from 'fs';
import * as path from 'path';
import type { ResumeData, TemplateOptions } from './types.js';
import { renderReactPdf, listReactPdfTemplates, type ReactPdfTemplateName } from './engines/react-pdf/renderer.js';
import { renderLatex, listLatexTemplates, type LaTeXTemplateName } from './engines/latex/renderer.js';

export type EngineName = 'react-pdf' | 'latex';
export type TemplateName = ReactPdfTemplateName | LaTeXTemplateName;

export interface RenderOptions {
  engine?: EngineName;
  template?: TemplateName;
  templateOptions?: TemplateOptions;
}

/**
 * Load resume data from JSON file
 */
export function loadResumeData(inputPath: string): ResumeData {
  const absolutePath = path.resolve(inputPath);
  const content = fs.readFileSync(absolutePath, 'utf-8');
  return JSON.parse(content) as ResumeData;
}

/**
 * Render resume to PDF file using the specified engine
 */
export async function renderResume(
  data: ResumeData,
  outputPath: string,
  options: RenderOptions = {}
): Promise<void> {
  const { engine = 'react-pdf', template = 'executive', templateOptions } = options;

  switch (engine) {
    case 'latex':
      await renderLatex(data, outputPath, template as LaTeXTemplateName);
      break;
    case 'react-pdf':
    default:
      await renderReactPdf(data, outputPath, template as ReactPdfTemplateName, templateOptions);
      break;
  }
}

/**
 * List all available templates across all engines
 */
export function listTemplates(engine?: EngineName): Array<{ engine: string; name: string; description: string }> {
  const templates: Array<{ engine: string; name: string; description: string }> = [];

  if (!engine || engine === 'react-pdf') {
    for (const t of listReactPdfTemplates()) {
      templates.push({ engine: 'react-pdf', ...t });
    }
  }

  if (!engine || engine === 'latex') {
    for (const t of listLatexTemplates()) {
      templates.push({ engine: 'latex', ...t });
    }
  }

  return templates;
}

/**
 * List available engines
 */
export function listEngines(): Array<{ name: string; description: string }> {
  return [
    { name: 'react-pdf', description: 'React-based PDF renderer with SVG icons and rich styling' },
    { name: 'latex', description: 'LaTeX/Tectonic engine for professional typographic quality (Overleaf-style)' },
  ];
}

// Re-export types
export type { ResumeData, TemplateOptions } from './types.js';
