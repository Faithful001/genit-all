import path from "path";
import * as fs from "fs-extra";
import { glob } from "glob";
import ignoreWalk from "ignore-walk";
import chalk from "chalk";

const MAX_FILE_SIZE = 100 * 1024; // 100KB max per file
const MAX_TOTAL_SIZE = 500 * 1024; // 500KB total
const IMPORTANT_FILES = [
  'package.json',
  'tsconfig.json',
  'README.md',
  'src/index.ts',
  'src/main.ts',
  'src/app.ts',
  'src/server.ts',
];

export async function getProjectSummary(rootDir: string): Promise<string> {
  try {
    // Get list of files to ignore
    const ignorePatterns = await getIgnorePatterns(rootDir);
    
    // Get all files in project
    const allFiles = await glob('**/*', {
      cwd: rootDir,
      nodir: true,
      ignore: ignorePatterns,
      dot: true,
    });

    // Filter out binary files and large files
    const textFiles = allFiles.filter(file => {
      const ext = path.extname(file).toLowerCase();
      const binaryExts = ['.png', '.jpg', '.jpeg', '.gif', '.ico', '.pdf', '.zip', '.tar', '.gz'];
      return !binaryExts.includes(ext);
    });

    let summary = '=== PROJECT STRUCTURE ===\n\n';
    summary += `Total files: ${textFiles.length}\n\n`;
    summary += 'File tree:\n';
    textFiles.slice(0, 100).forEach((file: string) => {
      summary += `  ${file}\n`;
    });

    if (textFiles.length > 100) {
      summary += `  ... and ${textFiles.length - 100} more files\n`;
    }

    summary += '\n=== KEY FILE CONTENTS ===\n\n';

    // Read important files
    let totalSize = 0;
    for (const keyFile of IMPORTANT_FILES) {
      const fullPath = path.join(rootDir, keyFile);
      if (await fs.pathExists(fullPath)) {
        try {
          const stats = await fs.stat(fullPath);
          if (stats.size < MAX_FILE_SIZE && totalSize + stats.size < MAX_TOTAL_SIZE) {
            const content = await fs.readFile(fullPath, 'utf-8');
            summary += `--- ${keyFile} ---\n${content}\n\n`;
            totalSize += stats.size;
          }
        } catch (error) {
          console.log(chalk.red(`Error reading ${fullPath}: ${error}`));
        }
      }
    }

    // Add some source files if we have room
    const sourceFiles = textFiles.filter(f => 
      f.startsWith('src/') && 
      (f.endsWith('.ts') || f.endsWith('.js')) &&
      !IMPORTANT_FILES.includes(f)
    ).slice(0, 5);

    for (const srcFile of sourceFiles) {
      if (totalSize >= MAX_TOTAL_SIZE) break;
      
      const fullPath = path.join(rootDir, srcFile);
      try {
        const stats = await fs.stat(fullPath);
        if (stats.size < MAX_FILE_SIZE) {
          const content = await fs.readFile(fullPath, 'utf-8');
          summary += `--- ${srcFile} ---\n${content}\n\n`;
          totalSize += stats.size;
        }
      } catch (error) {
        console.log(chalk.red(`Error reading ${fullPath}: ${error}`));
      }
    }

    return summary;
  } catch (error) {
    console.error('Error generating project summary:', error);
    return 'Error: Could not read project structure';
  }
}

/**
 * Get ignore patterns from .gitignore and add defaults
 */
async function getIgnorePatterns(rootDir: string): Promise<string[]> {
  const defaultIgnores = [
    'node_modules/**',
    '.git/**',
    'dist/**',
    'build/**',
    '*.log',
    '.env',
    '.env.*',
    'coverage/**',
    '.next/**',
    '.cache/**',
  ];

  const gitignorePath = path.join(rootDir, '.gitignore');
  
  if (await fs.pathExists(gitignorePath)) {
    try {
      const gitignoreContent = await fs.readFile(gitignorePath, 'utf-8');
      const gitignorePatterns = gitignoreContent
        .split('\n')
        .map(line => line.trim())
        .filter(line => line && !line.startsWith('#'))
        .map(pattern => pattern.endsWith('/') ? `${pattern}**` : pattern);
      
      return [...defaultIgnores, ...gitignorePatterns];
    } catch (error) {
      return defaultIgnores;
    }
  }

  return defaultIgnores;
}