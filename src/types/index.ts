export interface FileGenerationOption {
  type: 'docker' | 'readme' | 'gitignore';
  subType?: 'dockerfile' | 'docker-compose' | 'dockerignore';
}

export interface ProjectFile {
  path: string;
  content: string;
  size: number;
}

export interface ProjectSummary {
  structure: string[];
  keyFiles: ProjectFile[];
  totalFiles: number;
}

export interface GenerationConfig {
  fileType: string;
  subType?: string;
  outputPath: string;
  projectSummary: string;
}
