/**
 * @fileoverview Core resume conversion logic
 * @description Converts Markdown to PDF using Pandoc + wkhtmltopdf
 * @author Khannara Phay
 * @license MIT
 */

import { execSync, exec } from "node:child_process";
import { existsSync, readFileSync, mkdirSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

// ============================================================================
// Types
// ============================================================================

export interface ConvertOptions {
  /** Input markdown file path */
  input: string;
  /** Output PDF file path */
  output: string;
  /** Theme name or path to custom CSS */
  theme?: string;
  /** Page size (letter, a4) */
  pageSize?: "letter" | "a4";
  /** Page margins in inches */
  margin?: string;
  /** Enable verbose output */
  verbose?: boolean;
}

export interface ConvertResult {
  success: boolean;
  outputPath: string;
  error?: string;
}

// ============================================================================
// Utilities
// ============================================================================

/**
 * Check if a command exists on the system
 */
function commandExists(command: string): boolean {
  try {
    const checkCmd =
      process.platform === "win32" ? `where ${command}` : `which ${command}`;
    execSync(checkCmd, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

/**
 * Get the templates directory path
 */
function getTemplatesDir(): string {
  // When running from dist, templates are at package root
  const currentDir = dirname(fileURLToPath(import.meta.url));
  const templatesDir = resolve(currentDir, "..", "templates");

  if (existsSync(templatesDir)) {
    return templatesDir;
  }

  // Fallback for development
  return resolve(currentDir, "..", "..", "templates");
}

/**
 * Resolve theme to CSS file path
 */
function resolveTheme(theme: string): string {
  // If it's a path to a CSS file, use it directly
  if (theme.endsWith(".css") && existsSync(theme)) {
    return resolve(theme);
  }

  // Otherwise, look in templates directory
  const templatesDir = getTemplatesDir();
  const themePath = join(templatesDir, `${theme}.css`);

  if (existsSync(themePath)) {
    return themePath;
  }

  throw new Error(
    `Theme "${theme}" not found. Available themes: modern, classic, minimal`
  );
}

// ============================================================================
// Dependency Checks
// ============================================================================

/**
 * Check if required dependencies are installed
 */
export function checkDependencies(): { pandoc: boolean; wkhtmltopdf: boolean } {
  return {
    pandoc: commandExists("pandoc"),
    wkhtmltopdf: commandExists("wkhtmltopdf"),
  };
}

/**
 * Get installation instructions for missing dependencies
 */
export function getInstallInstructions(): string {
  const deps = checkDependencies();
  const instructions: string[] = [];

  if (!deps.pandoc) {
    instructions.push(`Pandoc:
  Windows: winget install JohnMacFarlane.Pandoc
  macOS:   brew install pandoc
  Linux:   sudo apt install pandoc`);
  }

  if (!deps.wkhtmltopdf) {
    instructions.push(`wkhtmltopdf:
  Windows: winget install wkhtmltopdf.wkhtmltox
  macOS:   brew install wkhtmltopdf
  Linux:   sudo apt install wkhtmltopdf`);
  }

  return instructions.join("\n\n");
}

// ============================================================================
// Core Conversion
// ============================================================================

/**
 * Convert markdown resume to PDF
 *
 * @param options - Conversion options
 * @returns Conversion result with success status and output path
 *
 * @example
 * ```typescript
 * import { convert } from '@khannara/resume-generator';
 *
 * const result = await convert({
 *   input: 'resume/resume.md',
 *   output: 'public/resume.pdf',
 *   theme: 'modern'
 * });
 *
 * if (result.success) {
 *   console.log(`Generated: ${result.outputPath}`);
 * }
 * ```
 */
export async function convert(options: ConvertOptions): Promise<ConvertResult> {
  const {
    input,
    output,
    theme = "modern",
    pageSize = "letter",
    margin = "0.75in",
    verbose = false,
  } = options;

  // Validate dependencies
  const deps = checkDependencies();
  if (!deps.pandoc || !deps.wkhtmltopdf) {
    return {
      success: false,
      outputPath: output,
      error: `Missing dependencies:\n${getInstallInstructions()}`,
    };
  }

  // Validate input file
  const inputPath = resolve(input);
  if (!existsSync(inputPath)) {
    return {
      success: false,
      outputPath: output,
      error: `Input file not found: ${inputPath}`,
    };
  }

  // Resolve paths
  const outputPath = resolve(output);
  const outputDir = dirname(outputPath);

  // Create output directory if needed
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  // Resolve theme CSS
  let cssPath: string;
  try {
    cssPath = resolveTheme(theme);
  } catch (error) {
    return {
      success: false,
      outputPath: output,
      error: error instanceof Error ? error.message : String(error),
    };
  }

  // Build Pandoc command
  // Pandoc converts MD → HTML, then wkhtmltopdf converts HTML → PDF
  const pandocCmd = [
    "pandoc",
    `"${inputPath}"`,
    "-o",
    `"${outputPath}"`,
    "--pdf-engine=wkhtmltopdf",
    `--css="${cssPath}"`,
    "--self-contained",
    `-V margin-top=${margin}`,
    `-V margin-bottom=${margin}`,
    `-V margin-left=${margin}`,
    `-V margin-right=${margin}`,
    `-V papersize=${pageSize}`,
    "--metadata", 'title=""', // Suppress title in PDF metadata
  ].join(" ");

  if (verbose) {
    console.log(`Running: ${pandocCmd}`);
  }

  return new Promise((resolve) => {
    exec(pandocCmd, (error, stdout, stderr) => {
      if (error) {
        resolve({
          success: false,
          outputPath: output,
          error: stderr || error.message,
        });
        return;
      }

      if (verbose && stdout) {
        console.log(stdout);
      }

      resolve({
        success: true,
        outputPath,
      });
    });
  });
}

/**
 * List available built-in themes
 */
export function listThemes(): string[] {
  const templatesDir = getTemplatesDir();

  if (!existsSync(templatesDir)) {
    return [];
  }

  const { readdirSync } = require("node:fs");
  const files = readdirSync(templatesDir) as string[];

  return files
    .filter((f: string) => f.endsWith(".css"))
    .map((f: string) => f.replace(".css", ""));
}
