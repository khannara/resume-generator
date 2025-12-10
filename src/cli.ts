#!/usr/bin/env node
/**
 * @fileoverview CLI interface for resume-generator
 * @description Command-line tool for converting markdown resumes to PDF
 * @author Khannara Phay
 * @license MIT
 */

import { Command } from "commander";
import {
  convert,
  checkDependencies,
  getInstallInstructions,
  listThemes,
} from "./converter.js";

const program = new Command();

program
  .name("resume-gen")
  .description(
    "Markdown-to-PDF resume generator with professional themes"
  )
  .version("1.0.0");

// ============================================================================
// Build Command
// ============================================================================

program
  .command("build")
  .description("Convert markdown resume to PDF")
  .argument("<input>", "Input markdown file")
  .option("-o, --output <path>", "Output PDF path", "resume.pdf")
  .option(
    "-t, --theme <name>",
    "Theme name or path to custom CSS",
    "modern"
  )
  .option("-p, --page-size <size>", "Page size (letter, a4)", "letter")
  .option("-m, --margin <inches>", "Page margins", "0.75in")
  .option("-v, --verbose", "Enable verbose output", false)
  .action(async (input: string, options) => {
    console.log("📄 Resume Generator\n");

    const result = await convert({
      input,
      output: options.output,
      theme: options.theme,
      pageSize: options.pageSize,
      margin: options.margin,
      verbose: options.verbose,
    });

    if (result.success) {
      console.log(`✅ Generated: ${result.outputPath}`);
    } else {
      console.error(`❌ Failed: ${result.error}`);
      process.exit(1);
    }
  });

// ============================================================================
// Check Command
// ============================================================================

program
  .command("check")
  .description("Check if required dependencies are installed")
  .action(() => {
    console.log("🔍 Checking dependencies...\n");

    const deps = checkDependencies();

    console.log(`Pandoc:      ${deps.pandoc ? "✅ Installed" : "❌ Missing"}`);
    console.log(
      `wkhtmltopdf: ${deps.wkhtmltopdf ? "✅ Installed" : "❌ Missing"}`
    );

    if (!deps.pandoc || !deps.wkhtmltopdf) {
      console.log("\n📦 Installation instructions:\n");
      console.log(getInstallInstructions());
      process.exit(1);
    }

    console.log("\n✅ All dependencies installed!");
  });

// ============================================================================
// Themes Command
// ============================================================================

program
  .command("themes")
  .description("List available built-in themes")
  .action(() => {
    console.log("🎨 Available themes:\n");

    const themes = listThemes();

    if (themes.length === 0) {
      console.log("  No themes found.");
      return;
    }

    themes.forEach((theme) => {
      const descriptions: Record<string, string> = {
        modern: "Clean, minimalist design with accent colors",
        classic: "Traditional format, ATS-friendly",
        minimal: "Ultra-simple, content-focused",
      };
      const desc = descriptions[theme] || "Custom theme";
      console.log(`  • ${theme} - ${desc}`);
    });

    console.log("\nUsage: resume-gen build resume.md --theme <name>");
  });

// ============================================================================
// Init Command
// ============================================================================

program
  .command("init")
  .description("Create a sample resume.md file")
  .option("-o, --output <path>", "Output path", "resume/resume.md")
  .action(async (options) => {
    const { writeFileSync, mkdirSync, existsSync } = await import("node:fs");
    const { dirname } = await import("node:path");

    const outputDir = dirname(options.output);
    if (!existsSync(outputDir)) {
      mkdirSync(outputDir, { recursive: true });
    }

    if (existsSync(options.output)) {
      console.log(`⚠️  File already exists: ${options.output}`);
      console.log("   Use a different path or delete the existing file.");
      process.exit(1);
    }

    const template = `# Your Name

**Your Title**

City, State | email@example.com | yourwebsite.com | linkedin.com/in/you

---

## Summary

Brief 2-3 sentence summary of your experience and what you bring to the table.

---

## Experience

### Job Title
**Company Name** | Year — Present

- Key achievement or responsibility
- Another accomplishment with metrics
- Technical skills demonstrated

### Previous Job Title
**Previous Company** | Year — Year

- Description of work and impact
- Quantified results where possible

---

## Technical Skills

**Languages:** JavaScript, TypeScript, Python
**Frameworks:** React, Node.js, Next.js
**Tools:** Git, Docker, AWS

---

## Education

**Degree, Major**
University Name | Year — Year

---

*References available upon request*
`;

    writeFileSync(options.output, template);
    console.log(`✅ Created: ${options.output}`);
    console.log("\nNext steps:");
    console.log(`  1. Edit ${options.output} with your information`);
    console.log(`  2. Run: resume-gen build ${options.output} -o public/resume.pdf`);
  });

// Parse and run
program.parse();
