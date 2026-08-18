import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { AITool } from '../types';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/Card';
import { Input } from '../components/Input';
import { Search, Sparkles, Type, List, Briefcase, Mail } from 'lucide-react';

export function ExplorePage() {
  const [tools, setTools] = useState<AITool[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  useEffect(() => {
    async function fetchTools() {
      try {
        const q = query(
          collection(db, 'aiTools'),
          where('enabled', '==', true)
        );
        const snapshot = await getDocs(q);
        const toolsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AITool));
        
        // Sort in memory to avoid composite index requirement
        toolsData.sort((a, b) => a.name.localeCompare(b.name));
        
        setTools(toolsData);
        
        const uniqueCategories = Array.from(new Set(toolsData.map(t => t.category)));
        setCategories(['All', ...uniqueCategories]);
      } catch (error) {
        console.error("Error fetching tools:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchTools();
  }, []);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Type': return <Type className="h-6 w-6 text-indigo-500" />;
      case 'List': return <List className="h-6 w-6 text-indigo-500" />;
      case 'Briefcase': return <Briefcase className="h-6 w-6 text-indigo-500" />;
      case 'Mail': return <Mail className="h-6 w-6 text-indigo-500" />;
      default: return <Sparkles className="h-6 w-6 text-indigo-500" />;
    }
  };

  const filteredTools = tools.filter(tool => {
    const matchesSearch = tool.name.toLowerCase().includes(search.toLowerCase()) || 
                          tool.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || tool.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Explore Tools</h1>
        <p className="text-slate-500 dark:text-slate-400">Discover all available AI models and generators.</p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            className="rounded-full bg-white pl-9 shadow-sm dark:bg-slate-900"
            placeholder="Search tools..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white shadow-sm dark:bg-blue-500'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300 hover:text-blue-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:border-blue-800 dark:hover:text-blue-400'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="h-32 bg-slate-100 dark:bg-slate-800" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filteredTools.map((tool, index) => {
            const bgColors = ['bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400', 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400', 'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400', 'bg-sky-100 text-sky-600 dark:bg-sky-900/30 dark:text-sky-400'];
            const colorClass = bgColors[index % bgColors.length];

            return (
              <Link key={tool.id} to={`/tool/${tool.slug}`}>
                <Card className="group h-full p-0 transition-transform hover:border-blue-500 hover:shadow-md dark:hover:border-blue-500">
                  <CardHeader className="p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${colorClass}`}>
                        {getIcon(tool.icon)}
                      </div>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        {tool.category}
                      </span>
                    </div>
                    <CardTitle className="group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {tool.name}
                    </CardTitle>
                    <CardDescription>{tool.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
          {filteredTools.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-500">
              No tools found matching your criteria.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
