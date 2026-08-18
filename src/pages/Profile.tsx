import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/Card';
import { Button } from '../components/Button';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Shield, Calendar, Settings } from 'lucide-react';

export function ProfilePage() {
  const { userProfile, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  if (!userProfile) {
    return null;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">Profile</h1>
        <p className="text-neutral-500 dark:text-neutral-400">Manage your account settings.</p>
      </div>

      {isAdmin && (
        <Card className="border-indigo-100 bg-indigo-50/50 dark:border-indigo-900/50 dark:bg-indigo-900/10">
          <CardContent className="flex items-center justify-between p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900/50">
                <Settings className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <h3 className="font-semibold text-indigo-900 dark:text-indigo-100">Admin Dashboard</h3>
                <p className="text-sm text-indigo-600 dark:text-indigo-400">Manage AI tools and platform settings</p>
              </div>
            </div>
            <Link to="/admin">
              <Button variant="outline" className="border-indigo-200 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-900/50">
                Open Portal
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>Your personal details and role.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4 border-b border-neutral-100 pb-4 dark:border-neutral-800">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800">
              <User className="h-5 w-5 text-neutral-600 dark:text-neutral-300" />
            </div>
            <div>
              <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Name</p>
              <p className="font-medium text-neutral-900 dark:text-white">{userProfile.name}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 border-b border-neutral-100 pb-4 dark:border-neutral-800">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800">
              <Mail className="h-5 w-5 text-neutral-600 dark:text-neutral-300" />
            </div>
            <div>
              <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Email Address</p>
              <p className="font-medium text-neutral-900 dark:text-white">{userProfile.email}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 border-b border-neutral-100 pb-4 dark:border-neutral-800">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800">
              <Shield className="h-5 w-5 text-neutral-600 dark:text-neutral-300" />
            </div>
            <div>
              <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Role</p>
              <p className="font-medium capitalize text-neutral-900 dark:text-white">
                {userProfile.role}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800">
              <Calendar className="h-5 w-5 text-neutral-600 dark:text-neutral-300" />
            </div>
            <div>
              <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Joined</p>
              <p className="font-medium text-neutral-900 dark:text-white">
                {new Date(userProfile.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between items-center">
        <Button variant="danger" onClick={handleLogout} className="w-full sm:w-auto">
          Sign Out
        </Button>
      </div>
    </div>
  );
}
