import { GoogleGenerativeAI } from '@google/generative-ai';
import { showError, showWarning, showInfo } from './ui.util';

/**
 * AI Provider interface
 */
interface AIProvider {
  generateContent(prompt: string): Promise<string>;
}

/**
 * Google Gemini Provider
 */
class GeminiProvider implements AIProvider {
  private client: GoogleGenerativeAI;
  private model: string;

  constructor(apiKey: string, model: string = 'gemini-2.5-flash') {
    this.client = new GoogleGenerativeAI(apiKey);
    this.model = model;
  }

  async generateContent(prompt: string): Promise<string> {
    try {
      const model = this.client.getGenerativeModel({ model: this.model });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return text.trim();
    } catch (error: any) {
      showError(`Gemini API error: ${error?.message || 'Unknown error'}`);
      throw error;
    }
  }
}

/**
 * Get the appropriate AI provider based on environment configuration
 */
export function initializeAIProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER?.toLowerCase() || 'gemini';

  switch (provider) {
    case 'gemini':
    case 'google':
      const geminiKey = process.env.GEMINI_API_KEY;
      if (!geminiKey || geminiKey === 'your_api_key_here') {
        showError('GEMINI_API_KEY not found or invalid');
        showWarning('Please add your Google Gemini API key to .env');
        showInfo('Get a free key at: https://aistudio.google.com/app/apikey');
        process.exit(1);
      }
      const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
      return new GeminiProvider(geminiKey, geminiModel);

    default:
      showError(`Unknown AI provider: ${provider}`);
      showWarning('Supported providers: gemini');
      process.exit(1);
  }
}

let aiProvider: AIProvider | null = null;

/**
 * Get or initialize the AI provider
 */
export function getAIProvider(): AIProvider {
  if (!aiProvider) {
    aiProvider = initializeAIProvider();
  }
  return aiProvider;
}

/**
 * Generate file content using the configured AI provider
 */
export async function generateContent(
  fileType: string,
  subType: string | undefined,
  projectSummary: string
): Promise<string> {
  const provider = getAIProvider();
  const prompt = buildPrompt(fileType, subType, projectSummary);

  try {
    return await provider.generateContent(prompt);
  } catch (error: any) {
    showError(`Generation failed: ${error?.message || 'Unknown error'}`);
    throw error;
  }
}

/**
 * Build the prompt based on file type
 */
function buildPrompt(
  fileType: string,
  subType: string | undefined,
  projectSummary: string
): string {
  let prompt = `You are an expert in TypeScript project setups and DevOps. Based on this project summary (structure and key files), generate a high-quality, production-ready `;

  if (fileType === 'Docker') {
    if (subType === 'dockerfile') {
      prompt += `Dockerfile optimized for a Node.js/TypeScript application. Include:
- Multi-stage builds for production
- Proper layer caching
- Security best practices
- Minimal final image size
- Health checks if applicable`;
    } else if (subType === 'docker-compose') {
      prompt += `docker-compose.yml file. Analyze the package.json dependencies and:
- Set up the main application service
- Add any required services (databases, redis, etc.) based on dependencies
- Configure proper networking
- Add volume mounts for development
- Include environment variable examples`;
    } else if (subType === 'dockerignore') {
      prompt += `.dockerignore file to exclude unnecessary files from Docker builds. Include:
- node_modules
- Build artifacts
- Development files
- Git files
- Documentation that shouldn't be in the image`;
    }
  } else if (fileType === 'README.md') {
    prompt += `README.md file with comprehensive documentation including:
- Project title and description
- Features list
- Installation instructions
- Usage examples
- Configuration details
- Scripts available
- Project structure overview
- Contributing guidelines (if applicable)
- License information`;
  } else if (fileType === '.gitignore') {
    prompt += `.gitignore file tailored to Node.js/TypeScript projects. Include:
- node_modules
- Build outputs (dist, build)
- Environment files
- IDE configurations
- OS-specific files
- Logs and temporary files
- Any project-specific patterns based on the structure`;
  }

  prompt += `\n\nProject Summary:\n${projectSummary}\n\nIMPORTANT: Output ONLY the file content, no explanations, no markdown code blocks, no additional text. Just the raw file content ready to be written to disk.`;

  return prompt;
}
