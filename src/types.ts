export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: number;
}

export interface AITool {
  id?: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  icon: string;
  systemPrompt: string;
  placeholder: string;
  enabled: boolean;
  outputType?: 'text' | 'image';
  createdAt: number;
  updatedAt: number;
}

export interface History {
  id?: string;
  userId: string;
  toolId: string;
  toolName: string;
  input: string;
  output: string;
  createdAt: number;
}

export interface Favorite {
  id?: string;
  userId: string;
  toolId: string;
  createdAt: number;
}
