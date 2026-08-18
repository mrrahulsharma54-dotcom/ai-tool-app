import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { AITool } from '../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/Card';
import { Sparkles, ArrowRight, Type, List, Briefcase, Mail } from 'lucide-react';

export function HomePage() {
  const [tools, setTools] = useState<AITool[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTools() {
      try {
        const q = query(
          collection(db, 'aiTools'),
          where('enabled', '==', true)
        );
        const snapshot = await getDocs(q);
        const toolsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AITool));
        
        // Sort and limit in memory to avoid composite index requirement
        toolsData.sort((a, b) => b.createdAt - a.createdAt);
        const latestTools = toolsData.slice(0, 6);
        
        setTools(latestTools);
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

  return (
    <div className="space-y-8 pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Dashboard</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">Unlock your creativity with production-ready AI tools.</p>
      </div>

      {/* Featured Cards */}
      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="flex h-[160px] flex-col justify-between rounded-[20px] bg-gradient-to-br from-blue-500 to-blue-600 p-6 text-white shadow-[0_10px_15px_-3px_rgba(59,130,246,0.2)]">
          <div>
            <h3 className="text-xl font-bold">AI Text Generator</h3>
            <p className="mt-1 max-w-[240px] text-sm text-blue-100">Create articles, blog posts, and long-form content in seconds.</p>
          </div>
          <Link to="/tool/ai-text-generator" className="w-fit rounded-xl bg-white px-5 py-2 text-sm font-bold text-blue-600 shadow-sm transition-transform hover:scale-105">Try Now</Link>
        </div>
        <div className="flex h-[160px] flex-col justify-between rounded-[20px] bg-gradient-to-br from-purple-600 to-purple-800 p-6 text-white shadow-[0_10px_15px_-3px_rgba(124,58,237,0.2)]">
          <div>
            <h3 className="text-xl font-bold">AI Email Writer</h3>
            <p className="mt-1 max-w-[240px] text-sm text-purple-100">Draft professional emails for sales, support, and networking.</p>
          </div>
          <Link to="/tool/ai-email-writer" className="w-fit rounded-xl bg-white px-5 py-2 text-sm font-bold text-purple-600 shadow-sm transition-transform hover:scale-105">Try Now</Link>
        </div>
      </section>

      {/* Tools List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">Recently Used Tools</h2>
          <Link to="/tools" className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400">
            View All
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map(i => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="h-32 bg-slate-100 dark:bg-slate-800" />
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {tools.map((tool, index) => {
              const bgColors = ['bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400', 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400', 'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400', 'bg-sky-100 text-sky-600 dark:bg-sky-900/30 dark:text-sky-400'];
              const colorClass = bgColors[index % bgColors.length];
              
              return (
                <Link key={tool.id} to={`/tool/${tool.slug}`}>
                  <Card className="group h-full p-0 transition-transform hover:border-blue-500 hover:shadow-md dark:hover:border-blue-500">
                    <CardHeader className="p-4">
                      <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${colorClass}`}>
                        {getIcon(tool.icon)}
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
          </div>
        )}
      </section>
    </div>
  );
}
