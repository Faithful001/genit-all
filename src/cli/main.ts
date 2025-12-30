#!/usr/bin/env node

import { select, confirm } from '@inquirer/prompts';
import * as fs from 'fs-extra';
import path from 'path';
import dotenv from 'dotenv';
import {
  showBanner,
  showSuccess,
  showError,
  showInfo,
  showWarning,
  createSpinner,
  formatFilePath,
  showSectionHeader,
} from '../utils/ui.util';
import { getProjectSummary } from '../utils/helpers.util';
import { generateContent, initializeAIProvider } from '../utils/ai.util';

// Load environment variables
dotenv.config();

interface FileChoice {
  name: string;
  value: string;
  description?: string;
}

async function main() {
  try {
    // Show welcome banner
    showBanner();

    // Initialize AI Provider
    const spinner = createSpinner('Initializing Genit-all...');
    spinner.start();
    
    try {
      initializeAIProvider();
      spinner.succeed(`Genit-all initialized successfully`);
    } catch (error) {
      spinner.fail('Failed to initialize Genit-all');
      process.exit(1);
    }

    showSectionHeader('File Generation');

    // Main file type selection
    const fileTypeChoices: FileChoice[] = [
      { name: '🐳 Docker', value: 'docker', description: 'Docker-related files' },
      { name: '📝 README.md', value: 'readme', description: 'Project documentation' },
      { name: '🚫 .gitignore', value: 'gitignore', description: 'Git ignore file' },
    ];

    const fileType = await select({
      message: 'Choose file to generate:',
      choices: fileTypeChoices,
    });

    let targetFile: string;
    let subType: string | undefined;
    let displayName: string;

    // Handle Docker sub-options
    if (fileType === 'docker') {
      const dockerChoices: FileChoice[] = [
        { name: '📦 Dockerfile', value: 'dockerfile', description: 'Container image definition' },
        { name: '🔧 docker-compose.yml', value: 'docker-compose', description: 'Multi-container setup' },
        { name: '🚫 .dockerignore', value: 'dockerignore', description: 'Docker ignore file' },
      ];

      const dockerType = await select({
        message: 'Choose Docker file:',
        choices: dockerChoices,
      });

      subType = dockerType;
      
      if (dockerType === 'dockerfile') {
        targetFile = 'Dockerfile';
        displayName = 'Dockerfile';
      } else if (dockerType === 'docker-compose') {
        targetFile = 'docker-compose.yml';
        displayName = 'docker-compose.yml';
      } else {
        targetFile = '.dockerignore';
        displayName = '.dockerignore';
      }
    } else if (fileType === 'readme') {
      targetFile = 'README.md';
      displayName = 'README.md';
    } else {
      targetFile = '.gitignore';
      displayName = '.gitignore';
    }

    const outputPath = path.join(process.cwd(), targetFile);

    // Check if file exists
    const fileExists = await fs.pathExists(outputPath);
    if (fileExists) {
      showWarning(`File ${formatFilePath(targetFile)} already exists`);
      const shouldOverwrite = await confirm({
        message: 'Do you want to overwrite it?',
        default: false,
      });

      if (!shouldOverwrite) {
        showInfo('Generation cancelled');
        process.exit(0);
      }
    }

    showSectionHeader('Analyzing Project');

    // Scan project
    const scanSpinner = createSpinner('Scanning project structure...');
    scanSpinner.start();
    
    const projectSummary = await getProjectSummary(process.cwd());
    scanSpinner.succeed('Project structure analyzed');

    showInfo(`Found project files and dependencies`);

    showSectionHeader('Generating Content');

    // Generate content
    const genSpinner = createSpinner(`Generating ${displayName}...`);
    genSpinner.start();

    try {
      const generatedContent = await generateContent(
        fileType === 'docker' ? 'Docker' : fileType === 'readme' ? 'README.md' : '.gitignore',
        subType,
        projectSummary
      );

      genSpinner.succeed(`Content generated successfully`);

      // Write to file
      const writeSpinner = createSpinner(`Writing to ${targetFile}...`);
      writeSpinner.start();
      
      await fs.writeFile(outputPath, generatedContent, 'utf-8');
      writeSpinner.succeed('File written successfully');

      showSectionHeader('Success');
      showSuccess(`Generated ${formatFilePath(targetFile)} successfully!`);
      showInfo(`Location: ${formatFilePath(outputPath)}`);

    } catch (error: any) {
      genSpinner.fail('Failed to generate content');
      showError(`Generation failed: ${error?.message || 'Unknown error'}`);
      process.exit(1);
    }

  } catch (error: any) {
    if (error.name === 'ExitPromptError') {
      // User cancelled with Ctrl+C
      showInfo('\nOperation cancelled by user');
      process.exit(0);
    }
    
    showError(`Unexpected error: ${error?.message || 'Unknown error'}`);
    console.error(error);
    process.exit(1);
  }
}

// Run the CLI
main();
