import chalk from 'chalk';
import boxen from 'boxen';
import ora, { Ora } from 'ora';

/**
 * Display a welcome banner
 */
export function showBanner(): void {
  const banner = chalk.bold.cyan(`
   ██████╗ ███████╗███╗   ██╗██╗████████╗      █████╗ ██╗     ██╗     
  ██╔════╝ ██╔════╝████╗  ██║██║╚══██╔══╝     ██╔══██╗██║     ██║     
  ██║  ███╗█████╗  ██╔██╗ ██║██║   ██║  █████╗███████║██║     ██║     
  ██║   ██║██╔══╝  ██║╚██╗██║██║   ██║  ╚════╝██╔══██║██║     ██║     
  ╚██████╔╝███████╗██║ ╚████║██║   ██║        ██║  ██║███████╗███████╗
   ╚═════╝ ╚══════╝╚═╝  ╚═══╝╚═╝   ╚═╝        ╚═╝  ╚═╝╚══════╝╚══════╝
  `);

  const subtitle = chalk.gray('File generator for TypeScript projects');
  
  console.log(boxen(banner + '\n' + subtitle, {
    padding: 1,
    margin: 1,
    borderStyle: 'round',
    borderColor: 'cyan',
  }));
}

/**
 * Display a success message
 */
export function showSuccess(message: string): void {
  console.log(chalk.green('✓') + ' ' + chalk.bold(message));
}

/**
 * Display an error message
 */
export function showError(message: string): void {
  console.log(chalk.red('✗') + ' ' + chalk.bold.red(message));
}

/**
 * Display an info message
 */
export function showInfo(message: string): void {
  console.log(chalk.blue('ℹ') + ' ' + chalk.cyan(message));
}

/**
 * Display a warning message
 */
export function showWarning(message: string): void {
  console.log(chalk.yellow('⚠') + ' ' + chalk.yellow(message));
}

/**
 * Create a spinner with a message
 */
export function createSpinner(message: string): Ora {
  return ora({
    text: message,
    color: 'cyan',
    spinner: 'dots',
  });
}

/**
 * Display file path in a formatted way
 */
export function formatFilePath(filePath: string): string {
  return chalk.underline.cyan(filePath);
}

/**
 * Display a section header
 */
export function showSectionHeader(title: string): void {
  console.log('\n' + chalk.bold.magenta('━'.repeat(50)));
  console.log(chalk.bold.magenta(`  ${title}`));
  console.log(chalk.bold.magenta('━'.repeat(50)) + '\n');
}
