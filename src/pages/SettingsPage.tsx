import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/Badge';
import {
  Settings as SettingsIcon,
  User,
  Shield,
  Key,
  Download,
  LogOut,
  Plus,
  Trash2,
  Check,
  Sparkles,
  Blocks,
} from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

type Tab = 'profile' | 'api' | 'security';

export function SettingsPage() {
  const { history } = useApp();
  const {
    signedIn,
    userName,
    userEmail,
    plan,
    trialRemaining,
    signOut,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<Tab>('profile');

  const [apiKeys, setApiKeys] = useState([
    { id: 'k1', label: 'AI Study Engine API', key: 'sk-••••••••••••a3f2', active: true },
  ]);
  const [newKeyLabel, setNewKeyLabel] = useState('');
  const [newKeyValue, setNewKeyValue] = useState('');

  const addKey = () => {
    if (!newKeyLabel.trim() || !newKeyValue.trim()) return;
    setApiKeys([
      ...apiKeys,
      {
        id: `k${Date.now()}`,
        label: newKeyLabel.trim(),
        key: newKeyLabel.trim().slice(0, 2) + '••••••••' + newKeyValue.trim().slice(-4),
        active: false,
      },
    ]);
    setNewKeyLabel('');
    setNewKeyValue('');
  };

  const removeKey = (id: string) => {
    setApiKeys((k) => k.filter((x) => x.id !== id));
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'api', label: 'API & Integrations', icon: Blocks },
    { id: 'security', label: 'Security', icon: Shield },
  ] as const;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-8 max-w-4xl mx-auto pb-12"
    >
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          <SettingsIcon size={24} />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Account Settings</h1>
          <p className="text-sm text-white/60">Manage your profile, API keys, and account security.</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 rounded-full bg-[#121212] p-1.5 backdrop-blur-md border border-white/10">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`relative flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold transition-all ${
                isActive ? 'text-white' : 'text-white/50 hover:text-white/80'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 rounded-full bg-white/15 border border-white/10 shadow-sm"
                />
              )}
              <Icon size={14} className={`relative z-10 ${isActive ? 'text-indigo-400' : ''}`} />
              <span className="relative z-10 hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-8">
        <AnimatePresence mode="wait">
          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="p-8 rounded-3xl border border-white/10 bg-[#121212] backdrop-blur-md">
                <h3 className="mb-6 flex items-center gap-2 font-display text-lg font-bold text-white">
                  <User size={20} className="text-indigo-400" /> User Profile
                </h3>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                  <div className="relative group cursor-pointer">
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-400 font-display text-3xl font-bold text-white shadow-lg transition-transform group-hover:scale-105">
                      {(userName || 'G').charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <div className="flex-1 space-y-4 w-full">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-white/50 uppercase tracking-wider">Display Name</label>
                        <input className="input mt-1 w-full bg-white/5 border-white/10 focus:border-indigo-500/50" defaultValue={signedIn ? userName : 'Guest User'} />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-white/50 uppercase tracking-wider">Email Address</label>
                        <input className="input mt-1 w-full bg-white/5 border-white/10 focus:border-indigo-500/50" defaultValue={signedIn ? userEmail : 'Not signed in'} disabled={!signedIn} />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant="accent">{plan.toUpperCase()} PLAN</Badge>
                      {plan === 'free' && <Badge variant="amber">Trial: {trialRemaining} left</Badge>}
                    </div>
                  </div>
                </div>
                {signedIn && (
                  <div className="mt-8 pt-6 border-t border-white/5 flex justify-end">
                    <button onClick={signOut} className="btn-ghost text-rose-400 hover:text-rose-300 hover:bg-rose-400/10">
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                )}
              </div>

              <div className="p-8 rounded-3xl border border-white/10 bg-[#121212] backdrop-blur-md">
                <h3 className="mb-6 flex items-center gap-2 font-display text-lg font-bold text-white">
                  <Sparkles size={20} className="text-indigo-400" /> Account Usage & Data Export
                </h3>
                <div className="grid gap-4 sm:grid-cols-3">
                  <UsageStat label="Saved Items" value={`${history.length}`} />
                  <UsageStat label="Trial Actions Left" value={`${trialRemaining} / 3`} />
                  <UsageStat label="Current Plan" value={plan.toUpperCase()} />
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button className="btn-ghost text-xs">
                    <Download size={14} /> Export All Data (JSON)
                  </button>
                  <button className="btn-ghost text-xs">
                    <Download size={14} /> Export History (CSV)
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'api' && (
            <motion.div
              key="api"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="p-8 rounded-3xl border border-white/10 bg-[#121212] backdrop-blur-md">
                <h3 className="mb-6 flex items-center gap-2 font-display text-lg font-bold text-white">
                  <Blocks size={20} className="text-indigo-400" /> Integrations
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
                        <span className="font-bold text-sm">N</span>
                      </div>
                      <div>
                        <p className="font-semibold text-white text-sm">Notion</p>
                        <p className="text-xs text-white/40">Sync notes & summaries</p>
                      </div>
                    </div>
                    <button className="btn-ghost !py-1.5 !px-3 text-xs bg-white/10 hover:bg-white/20 text-white">Connect</button>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
                        <span className="font-bold text-sm">G</span>
                      </div>
                      <div>
                        <p className="font-semibold text-white text-sm">Google Drive</p>
                        <p className="text-xs text-white/40">Export documents</p>
                      </div>
                    </div>
                    <button className="btn-ghost !py-1.5 !px-3 text-xs bg-white/10 hover:bg-white/20 text-white">Connect</button>
                  </div>
                </div>
              </div>

              <div className="p-8 rounded-3xl border border-white/10 bg-[#121212] backdrop-blur-md">
                <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white">
                  <Key size={20} className="text-amber-400" /> Custom API Keys
                </h3>
                <p className="text-sm text-white/60 mb-6">Bring your own custom AI provider API keys.</p>
                <div className="space-y-3">
                  {apiKeys.map((k) => (
                    <div
                      key={k.id}
                      className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 px-5 py-4 transition-colors hover:bg-white/10"
                    >
                      <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                        <Key size={16} className="text-amber-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-white">{k.label}</p>
                        <p className="font-mono text-xs text-white/40">{k.key}</p>
                      </div>
                      {k.active && <Badge variant="emerald"><Check size={12} className="mr-1 inline-block" /> Active</Badge>}
                      <button
                        onClick={() => removeKey(k.id)}
                        className="rounded-xl p-2 text-white/40 transition hover:bg-rose-500/20 hover:text-rose-400"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_2fr_auto] items-start border-t border-white/5 pt-6">
                  <input
                    className="input bg-white/5 border-white/10 focus:border-indigo-500/50"
                    placeholder="Label (e.g. AI Key 1)"
                    value={newKeyLabel}
                    onChange={(e) => setNewKeyLabel(e.target.value)}
                  />
                  <input
                    className="input bg-white/5 border-white/10 focus:border-indigo-500/50"
                    placeholder="API key (AIzaSy...)"
                    value={newKeyValue}
                    onChange={(e) => setNewKeyValue(e.target.value)}
                    type="password"
                  />
                  <button onClick={addKey} className="btn-accent h-[44px] px-6 text-xs">
                    <Plus size={16} className="mr-1" /> Add Key
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'security' && (
            <motion.div
              key="security"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="p-8 rounded-3xl border border-white/10 bg-[#121212] backdrop-blur-md">
                <h3 className="mb-6 flex items-center gap-2 font-display text-lg font-bold text-white">
                  <Shield size={20} className="text-rose-400" /> Security Settings
                </h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between pb-6 border-b border-white/5">
                    <div>
                      <p className="font-semibold text-white text-sm">Two-Factor Authentication (2FA)</p>
                      <p className="text-xs text-white/50 mt-1">Add an extra layer of security to your account.</p>
                    </div>
                    <button className="btn-ghost text-xs">Enable 2FA</button>
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm mb-4">Change Password</p>
                    <div className="space-y-4 max-w-md">
                      <input className="input w-full bg-white/5 border-white/10" placeholder="Current Password" type="password" />
                      <input className="input w-full bg-white/5 border-white/10" placeholder="New Password" type="password" />
                      <button className="btn-accent w-full justify-center text-xs">Update Password</button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-8 rounded-3xl border border-rose-500/20 bg-rose-500/5 backdrop-blur-md">
                <h3 className="mb-2 font-display text-lg font-bold text-rose-400">Danger Zone</h3>
                <p className="text-xs text-white/50 mb-6">Once you delete your account, there is no going back. Please be certain.</p>
                <button className="rounded-full border border-rose-500/50 bg-rose-500/10 px-5 py-2.5 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/20">
                  Delete Account
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function UsageStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <p className="text-xs text-white/50 mb-1">{label}</p>
      <p className="font-display text-2xl font-bold text-white">{value}</p>
    </div>
  );
}
