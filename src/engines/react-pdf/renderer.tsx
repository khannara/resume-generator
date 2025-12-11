/**
 * React-PDF Engine Renderer
 */

import React from 'react';
import { renderToFile } from '@react-pdf/renderer';
import { ExecutiveTemplate } from './templates/executive.js';
import type { ResumeData, TemplateOptions } from '../../types.js';

export type ReactPdfTemplateName = 'executive' | 'modern' | 'minimal' | 'ats';

/**
 * Render resume using React-PDF engine
 */
export async function renderReactPdf(
  data: ResumeData,
  outputPath: string,
  templateName: ReactPdfTemplateName = 'executive',
  templateOptions?: TemplateOptions
): Promise<void> {
  // For now, only executive template is implemented
  if (templateName !== 'executive') {
    console.warn(`Template "${templateName}" not yet implemented. Using executive template.`);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await renderToFile(<ExecutiveTemplate data={data} options={templateOptions} /> as any, outputPath);
}

/**
 * List available React-PDF templates
 */
export function listReactPdfTemplates(): Array<{ name: string; description: string }> {
  return [
    { name: 'executive', description: 'Polished design with SVG icons and badges' },
    { name: 'modern', description: 'Clean, minimalist design (coming soon)' },
    { name: 'minimal', description: 'Ultra-simple, content-focused (coming soon)' },
    { name: 'ats', description: 'ATS-optimized for maximum compatibility (coming soon)' },
  ];
}
