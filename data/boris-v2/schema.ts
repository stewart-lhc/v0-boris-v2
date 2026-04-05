// Boris v2 Core Entity Schema

export interface Tool {
  id: string;
  name: string;
  description: string;
  category: string; // 'scraping' | 'data-analysis' | 'content-generation' | 'seo' | 'automation'
  icon: string; // emoji or icon name
  inputFields: ToolField[];
  outputFields: ToolField[];
  estimatedDuration: string; // e.g., "5-10 min"
  price: number; // USD per execution
}

export interface ToolField {
  name: string;
  type: 'text' | 'number' | 'select' | 'checkbox' | 'url';
  label: string;
  required: boolean;
  placeholder?: string;
  options?: string[]; // for select type
}

export interface Bundle {
  id: string;
  name: string;
  description: string;
  category: string;
  toolCount: number;
  tools: string[]; // tool IDs
  templates: string[]; // template IDs
  icon: string;
  popularity: number; // 1-100
}

export interface WorkflowTemplate {
  id: string;
  bundleId: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
  estimatedDuration: string;
  price: number;
  difficulty: 'easy' | 'medium' | 'advanced';
  requiredInputs: string[]; // field names
  outputFormat: string; // e.g., "JSON + PDF report"
  failureHints: string[]; // common failure reasons
}

export interface WorkflowStep {
  order: number;
  toolId: string;
  action: string;
  description: string;
}

export interface ExecutionRequest {
  id: string;
  templateId: string;
  bundleId: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  inputs: Record<string, string | number | boolean>;
  resultSummary?: string;
  resultUrl?: string;
  errorMessage?: string;
  createdAt: string; // ISO timestamp
  completedAt?: string;
}
