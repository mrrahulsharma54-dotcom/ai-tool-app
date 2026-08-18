import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { doc, getDoc, setDoc, updateDoc, collection, addDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { AITool } from '../../types';
import { Button } from '../../components/Button';
import { Input, Textarea } from '../../components/Input';
import { Card, CardContent } from '../../components/Card';
import { ArrowLeft, Save } from 'lucide-react';

export function AdminToolEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = !id;

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState<Partial<AITool>>({
    name: '',
    slug: '',
    description: '',
    category: 'Content',
    icon: 'Sparkles',
    systemPrompt: '',
    placeholder: '',
    enabled: true,
    outputType: 'text'
  });

  useEffect(() => {
    if (!isNew && id) {
      async function fetchTool() {
        try {
          const docRef = doc(db, 'aiTools', id as string);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setFormData(docSnap.data() as AITool);
          } else {
            setError('Tool not found');
          }
        } catch (err: any) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      }
      fetchTool();
    }
  }, [id, isNew]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const now = Date.now();
      const toolData = {
        ...formData,
        updatedAt: now
      };

      if (isNew) {
        toolData.createdAt = now;
        await addDoc(collection(db, 'aiTools'), toolData);
      } else {
        const docRef = doc(db, 'aiTools', id as string);
        await updateDoc(docRef, toolData);
      }
      navigate('/admin/tools');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/admin/tools" className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">
            {isNew ? 'Create New AI Tool' : 'Edit AI Tool'}
          </h1>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6 pt-6">
            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/50 dark:text-red-400">
                {error}
              </div>
            )}

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-900 dark:text-neutral-200">Name</label>
                <Input
                  required
                  value={formData.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setFormData(prev => ({
                      ...prev,
                      name,
                      slug: isNew ? generateSlug(name) : prev.slug
                    }));
                  }}
                  placeholder="e.g. Grammar Fixer"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-900 dark:text-neutral-200">Slug</label>
                <Input
                  required
                  value={formData.slug}
                  onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                  placeholder="e.g. grammar-fixer"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-neutral-900 dark:text-neutral-200">Description</label>
              <Input
                required
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Short description of what the tool does"
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-900 dark:text-neutral-200">Category</label>
                <Input
                  required
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  placeholder="e.g. Writing, Marketing, Coding"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-900 dark:text-neutral-200">Icon Name</label>
                <Input
                  required
                  value={formData.icon}
                  onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
                  placeholder="e.g. Sparkles, Type, List, Briefcase, Mail"
                />
              </div>
            </div>
            
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-900 dark:text-neutral-200">Output Type</label>
                <select
                  value={formData.outputType || 'text'}
                  onChange={(e) => setFormData(prev => ({ ...prev, outputType: e.target.value as 'text' | 'image' }))}
                  className="flex h-10 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:focus:ring-blue-500"
                >
                  <option value="text">Text (Gemini 3.7 Flash)</option>
                  <option value="image">Image (Gemini 3.1 Flash Image)</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-neutral-900 dark:text-neutral-200">Placeholder Text</label>
              <Input
                required
                value={formData.placeholder}
                onChange={(e) => setFormData(prev => ({ ...prev, placeholder: e.target.value }))}
                placeholder="Placeholder text for the user input area"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-neutral-900 dark:text-neutral-200">System Prompt</label>
              <Textarea
                required
                value={formData.systemPrompt}
                onChange={(e) => setFormData(prev => ({ ...prev, systemPrompt: e.target.value }))}
                placeholder="You are an expert AI..."
                className="min-h-[150px]"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="enabled"
                checked={formData.enabled}
                onChange={(e) => setFormData(prev => ({ ...prev, enabled: e.target.checked }))}
                className="h-4 w-4 rounded border-neutral-300"
              />
              <label htmlFor="enabled" className="text-sm font-medium text-neutral-900 dark:text-neutral-200">
                Enabled (visible to users)
              </label>
            </div>

            <div className="flex justify-end gap-4 pt-4 border-t border-neutral-200 dark:border-neutral-800">
              <Link to="/admin/tools">
                <Button type="button" variant="ghost">Cancel</Button>
              </Link>
              <Button type="submit" disabled={saving}>
                <Save className="mr-2 h-4 w-4" />
                {saving ? 'Saving...' : 'Save Tool'}
              </Button>
            </div>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}
