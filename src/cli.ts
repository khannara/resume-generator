#!/usr/bin/env node
/**
 * @fileoverview CLI interface for resume-generator
 * @description Command-line tool for generating PDF resumes using React-PDF or LaTeX
 * @author Khannara Phay
 * @license MIT
 */

import { Command } from "commander";
import chalk from "chalk";
import * as fs from "fs";
import * as path from "path";
import {
  loadResumeData,
  renderResume,
  listTemplates,
  listEngines,
  type EngineName,
  type TemplateName,
} from "./renderer.js";

const program = new Command();

program
  .name("resume-gen")
  .description("Generate professional PDF resumes from JSON data using React-PDF or LaTeX")
  .version("2.0.0");

// ============================================================================
// Build Command
// ============================================================================

program
  .command("build")
  .description("Build PDF from JSON resume data")
  .argument("<input>", "Input JSON file with resume data")
  .option("-o, --output <path>", "Output PDF path", "resume.pdf")
  .option("-e, --engine <name>", "Engine: react-pdf (default), latex", "react-pdf")
  .option("-t, --template <name>", "Template: executive (default)", "executive")
  .option("-v, --verbose", "Enable verbose output", false)
  .action(async (input: string, options) => {
    console.log(chalk.blue("\n📄 Resume Generator\n"));

    const inputPath = path.resolve(input);
    const outputPath = path.resolve(options.output);

    // Check input file exists
    if (!fs.existsSync(inputPath)) {
      console.error(chalk.red(`❌ Input file not found: ${inputPath}`));
      process.exit(1);
    }

    // Check file extension
    if (!inputPath.endsWith(".json")) {
      console.error(chalk.red("❌ Input must be a JSON file (.json)"));
      console.log(chalk.gray("   Use 'resume-gen init' to create a sample resume.json"));
      process.exit(1);
    }

    try {
      if (options.verbose) {
        console.log(chalk.gray(`  Input: ${inputPath}`));
        console.log(chalk.gray(`  Output: ${outputPath}`));
        console.log(chalk.gray(`  Engine: ${options.engine}`));
        console.log(chalk.gray(`  Template: ${options.template}`));
      }

      // Load resume data
      const data = loadResumeData(inputPath);

      if (options.verbose) {
        console.log(chalk.gray(`  Name: ${data.name}`));
        console.log(chalk.gray(`  Experience entries: ${data.experience.length}`));
      }

      // Ensure output directory exists
      const outputDir = path.dirname(outputPath);
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      // Show engine-specific message
      if (options.engine === 'latex') {
        console.log(chalk.cyan("  Using LaTeX/Tectonic engine..."));
      } else {
        console.log(chalk.cyan("  Using React-PDF engine..."));
      }

      // Render PDF
      await renderResume(data, outputPath, {
        engine: options.engine as EngineName,
        template: options.template as TemplateName,
      });

      console.log(chalk.green(`✅ Generated: ${outputPath}\n`));
    } catch (error) {
      console.error(chalk.red(`❌ Error: ${error instanceof Error ? error.message : error}`));
      if (options.verbose && error instanceof Error) {
        console.error(chalk.gray(error.stack));
      }
      process.exit(1);
    }
  });

// ============================================================================
// Templates Command
// ============================================================================

program
  .command("templates")
  .description("List available templates")
  .option("-e, --engine <name>", "Filter by engine: react-pdf, latex")
  .action((options) => {
    console.log(chalk.blue("\n📄 Available Templates\n"));

    const templates = listTemplates(options.engine);

    let currentEngine = "";
    templates.forEach((t) => {
      if (t.engine !== currentEngine) {
        currentEngine = t.engine;
        console.log(chalk.bold.cyan(`\n  ${currentEngine.toUpperCase()} Engine:`));
      }
      const status = t.name === "executive" ? chalk.green("✓") : chalk.gray("○");
      console.log(`    ${status} ${chalk.bold(t.name)}`);
      console.log(chalk.gray(`       ${t.description}`));
    });
    console.log();
  });

// ============================================================================
// Engines Command
// ============================================================================

program
  .command("engines")
  .description("List available PDF generation engines")
  .action(() => {
    console.log(chalk.blue("\n📄 Available Engines\n"));

    const engines = listEngines();
    engines.forEach((e) => {
      const status = e.name === "react-pdf" ? chalk.green("✓ default") : chalk.cyan("○");
      console.log(`  ${status} ${chalk.bold(e.name)}`);
      console.log(chalk.gray(`     ${e.description}\n`));
    });
  });

// ============================================================================
// Init Command
// ============================================================================

program
  .command("init")
  .description("Create a sample resume.json file")
  .option("-o, --output <path>", "Output path", "resume.json")
  .action((options) => {
    const outputPath = path.resolve(options.output);

    if (fs.existsSync(outputPath)) {
      console.error(chalk.yellow(`\n⚠️  File already exists: ${outputPath}`));
      console.log(chalk.gray("   Use a different path with -o flag\n"));
      return;
    }

    const sampleResume = {
      name: "Your Name",
      title: "Your Professional Title",
      contact: {
        location: "City, State",
        email: "email@example.com",
        website: "yourwebsite.com",
        linkedin: "yourprofile",
        github: "yourusername",
      },
      summary:
        "A brief 2-3 sentence summary of your professional experience and what you bring to the table. Highlight key achievements and your value proposition.",
      experience: [
        {
          title: "Job Title",
          company: "Company Name",
          startDate: "2022",
          endDate: "Present",
          highlights: [
            "Key accomplishment with measurable impact",
            "Another significant achievement demonstrating skills",
            "Technical or leadership contribution",
          ],
        },
        {
          title: "Previous Role",
          company: "Previous Company",
          startDate: "2019",
          endDate: "2022",
          highlights: [
            "Description of responsibilities and achievements",
            "Quantified results where possible",
          ],
        },
      ],
      skills: [
        {
          name: "Languages",
          skills: ["JavaScript", "TypeScript", "Python"],
        },
        {
          name: "Frameworks",
          skills: ["React", "Node.js", "Next.js"],
        },
        {
          name: "Tools",
          skills: ["Git", "Docker", "AWS"],
        },
      ],
      education: [
        {
          degree: "Bachelor of Science",
          field: "Computer Science",
          institution: "University Name",
          startDate: "2010",
          endDate: "2014",
        },
      ],
      projects: [
        {
          name: "Project Name",
          description: "Brief description of the project and its impact",
          highlights: ["Key feature or accomplishment", "Technologies used"],
        },
      ],
    };

    // Ensure output directory exists
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(outputPath, JSON.stringify(sampleResume, null, 2));
    console.log(chalk.green(`\n✅ Created: ${outputPath}\n`));
    console.log(chalk.gray("   Edit this file with your information, then run:"));
    console.log(chalk.cyan(`   resume-gen build ${options.output} -o resume.pdf`));
    console.log(chalk.gray("\n   Or use LaTeX for professional typographic quality:"));
    console.log(chalk.cyan(`   resume-gen build ${options.output} -o resume.pdf --engine latex\n`));
  });

// Parse and run
program.parse();
