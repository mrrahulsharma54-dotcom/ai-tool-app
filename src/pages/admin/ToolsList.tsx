import React, { useEffect, useState } from 'react';
import { collection, getDocs, deleteDoc, doc, updateDoc, writeBatch } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { db } from '../../lib/firebase';
import { AITool } from '../../types';
import { Button } from '../../components/Button';
import { Card, CardContent } from '../../components/Card';
import { Plus, Edit2, Trash2, CheckCircle, XCircle, Database } from 'lucide-react';

const DEMO_TOOLS: Partial<AITool>[] = [
  {
    name: "AI Image Generator", slug: "ai-image-generator", description: "Generate beautiful, high-quality images from text descriptions.", category: "Design", icon: "Image",
    systemPrompt: "You are an expert prompt engineer for an image generation model. Enhance the user's prompt to be highly descriptive, specifying style, lighting, and composition to produce a stunning image.",
    placeholder: "E.g., A futuristic city at sunset with flying cars, cyberpunk style...", outputType: 'image'
  },
  {
    name: "Logo Creator", slug: "logo-creator", description: "Design a unique logo for your brand or project.", category: "Design", icon: "Hexagon",
    systemPrompt: "You are a professional logo designer. Create a prompt for an image generator that will produce a clean, modern, and minimalist logo based on the user's input. The logo should be on a solid white background.",
    placeholder: "E.g., A minimalist logo for a coffee shop named 'Bean & Byte'...", outputType: 'image'
  },
  {
    name: "AI Text Generator", slug: "ai-text-generator", description: "Generate high-quality paragraphs or articles on any topic.", category: "Writing", icon: "Type",
    systemPrompt: "You are an expert content writer. Generate high-quality, engaging, and well-structured text based on the user's prompt. Ensure professional tone and perfect grammar.",
    placeholder: "E.g., Write a 3-paragraph article about the benefits of remote work.", outputType: 'text'
  },
  {
    name: "AI Rewriter", slug: "ai-rewriter", description: "Rewrite existing text to improve clarity, tone, or style.", category: "Writing", icon: "Sparkles",
    systemPrompt: "You are an expert copy editor. Rewrite the provided text to improve clarity, flow, and engagement while preserving the original meaning.",
    placeholder: "Paste the text you want to rewrite here...", outputType: 'text'
  },
  {
    name: "AI Summarizer", slug: "ai-summarizer", description: "Condense long articles or documents into short summaries.", category: "Productivity", icon: "List",
    systemPrompt: "You are an expert summarizer. Extract the key points from the provided text and present them in a clear, concise bulleted list.",
    placeholder: "Paste a long article or document here...", outputType: 'text'
  },
  {
    name: "AI Email Writer", slug: "ai-email-writer", description: "Draft professional emails for any situation.", category: "Business", icon: "Mail",
    systemPrompt: "You are an expert business communicator. Draft a professional, polite, and effective email based on the user's instructions.",
    placeholder: "E.g., Write an email to a client apologizing for a delayed project delivery.", outputType: 'text'
  },
  {
    name: "Code Explainer", slug: "code-explainer", description: "Explain complex code snippets in plain English.", category: "Development", icon: "Code",
    systemPrompt: "You are a senior developer. Explain the provided code snippet clearly and concisely, breaking down how it works step-by-step for a beginner.",
    placeholder: "Paste your code snippet here...", outputType: 'text'
  },
  {
    name: "Social Media Post Generator", slug: "social-media-post", description: "Create catchy posts for Twitter, LinkedIn, or Instagram.", category: "Marketing", icon: "MessageCircle",
    systemPrompt: "You are a social media expert. Create an engaging, viral-worthy social media post based on the user's topic. Include relevant emojis and hashtags.",
    placeholder: "E.g., A LinkedIn post announcing our new product launch...", outputType: 'text'
  },
  {
    name: "Business Name Generator", slug: "business-name-generator", description: "Brainstorm creative names for your new startup or product.", category: "Business", icon: "Lightbulb",
    systemPrompt: "You are a creative branding expert. Generate 10 unique, catchy, and memorable business name ideas based on the user's description. Briefly explain the concept behind each name.",
    placeholder: "E.g., An eco-friendly cleaning product company...", outputType: 'text'
  },
  {
    name: "Recipe Generator", slug: "recipe-generator", description: "Get a delicious recipe based on the ingredients you have.", category: "Lifestyle", icon: "Coffee",
    systemPrompt: "You are a world-class chef. Create a delicious, easy-to-follow recipe using the ingredients the user provides. Include preparation time, cooking time, and step-by-step instructions.",
    placeholder: "E.g., Chicken breast, broccoli, garlic, soy sauce...", outputType: 'text'
  }
];

export function AdminToolsList() {
  const [tools, setTools] = useState<AITool[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTools();
  }, []);

  async function fetchTools() {
    try {
      const snapshot = await getDocs(collection(db, 'aiTools'));
      const toolsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AITool));
      // Sort by creation date
      toolsData.sort((a, b) => b.createdAt - a.createdAt);
      setTools(toolsData);
    } catch (error) {
      console.error("Error fetching tools:", error);
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'aiTools', id));
      setTools(tools.filter(t => t.id !== id));
    } catch (error) {
      console.error("Error deleting tool:", error);
    }
  };

  const toggleEnabled = async (tool: AITool) => {
    try {
      const ref = doc(db, 'aiTools', tool.id!);
      await updateDoc(ref, { enabled: !tool.enabled, updatedAt: Date.now() });
      setTools(tools.map(t => t.id === tool.id ? { ...t, enabled: !t.enabled } : t));
    } catch (error) {
      console.error("Error updating tool:", error);
    }
  };

  const seedDemoData = async () => {
    setLoading(true);
    try {
      const batch = writeBatch(db);
      const now = Date.now();
      
      DEMO_TOOLS.forEach((toolData) => {
        const newToolRef = doc(collection(db, 'aiTools'));
        batch.set(newToolRef, {
          ...toolData,
          enabled: true,
          createdAt: now,
          updatedAt: now,
        });
      });
      
      await batch.commit();
      await fetchTools();
    } catch (error) {
      console.error("Error seeding data:", error);
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">AI Tools Management</h1>
          <p className="text-neutral-500 dark:text-neutral-400">Manage your platform's AI capabilities.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" onClick={seedDemoData}>
            <Database className="mr-2 h-4 w-4" /> Seed 10 Demo Tools
          </Button>
          <Link to="/admin/tools/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Add New Tool
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-neutral-500 dark:text-neutral-400">
            <thead className="bg-neutral-50 text-xs uppercase text-neutral-700 dark:bg-neutral-900/50 dark:text-neutral-400">
              <tr>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tools.map((tool) => (
                <tr key={tool.id} className="border-b border-neutral-100 dark:border-neutral-800">
                  <td className="px-6 py-4 font-medium text-neutral-900 dark:text-white">
                    {tool.name}
                  </td>
                  <td className="px-6 py-4">{tool.category}</td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => toggleEnabled(tool)}
                      className="flex items-center gap-1 hover:opacity-80"
                    >
                      {tool.enabled ? (
                        <span className="flex items-center gap-1 text-green-600"><CheckCircle className="h-4 w-4"/> Active</span>
                      ) : (
                        <span className="flex items-center gap-1 text-neutral-400"><XCircle className="h-4 w-4"/> Disabled</span>
                      )}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Link to={`/admin/tools/edit/${tool.id}`}>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(tool.id!)} className="h-8 w-8 p-0 text-red-500 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {tools.length === 0 && !loading && (
            <div className="p-8 text-center text-neutral-500">No tools created yet. Use the buttons above to add some.</div>
          )}
        </div>
      </Card>
    </div>
  );
}
