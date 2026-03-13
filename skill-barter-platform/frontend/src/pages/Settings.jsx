import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import { User, Lock, Bell, Shield, ChevronRight, Eye, EyeOff, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Toggle = ({ checked, onChange }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${checked ? 'bg-primary-600' : 'bg-gray-700'}`}
  >
    <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
  </button>
);

const Settings = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('account');
  const [msg, setMsg] = useState({ text: '', type: 'success' });

  // Account form
  const [accountForm, setAccountForm] = useState({ name: user?.name || '', bio: user?.bio || '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [accountLoading, setAccountLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Privacy settings
  const [privacy, setPrivacy] = useState({
    showTrustScore: user?.privacySettings?.showTrustScore ?? true,
    showCompletedSessions: user?.privacySettings?.showCompletedSessions ?? true,
    showCertificates: user?.privacySettings?.showCertificates ?? true,
    hideFromSearch: user?.privacySettings?.hideFromSearch ?? false,
  });

  // Notification settings
  const [notifications, setNotifications] = useState({
    sessionRequests: user?.notificationSettings?.sessionRequests ?? true,
    sessionReminders: user?.notificationSettings?.sessionReminders ?? true,
    trustScoreUpdates: user?.notificationSettings?.trustScoreUpdates ?? true,
    communityMessages: user?.notificationSettings?.communityMessages ?? true,
    promotionalNotifications: user?.notificationSettings?.promotionalNotifications ?? false,
  });

  // Security settings
  const [security, setSecurity] = useState({
    twoFactorEnabled: user?.securitySettings?.twoFactorEnabled ?? false,
    phoneVerified: user?.securitySettings?.phoneVerified ?? false,
  });

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: 'success' }), 3000);
  };

  const saveAccount = async (e) => {
    e.preventDefault();
    setAccountLoading(true);
    try {
      const fd = new FormData();
      fd.append('name', accountForm.name);
      fd.append('bio', accountForm.bio);
      const data = await userService.update(fd);
      updateUser(data.user);
      showMsg('Account updated successfully!');
    } catch { showMsg('Failed to update account.', 'error'); }
    finally { setAccountLoading(false); }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 6) { showMsg('New password must be at least 6 characters.', 'error'); return; }
    setPasswordLoading(true);
    try {
      await userService.changePassword(passwordForm);
      setPasswordForm({ currentPassword: '', newPassword: '' });
      showMsg('Password changed!');
    } catch (err) { showMsg(err.response?.data?.message || 'Failed.', 'error'); }
    finally { setPasswordLoading(false); }
  };

  const savePrivacy = async () => {
    try {
      const fd = new FormData();
      fd.append('privacySettings', JSON.stringify(privacy));
      // Send as JSON
      const data = await userService.update({ privacySettings: privacy });
      updateUser(data.user);
      showMsg('Privacy settings saved!');
    } catch { showMsg('Failed.', 'error'); }
  };

  const saveNotifications = async () => {
    try {
      const data = await userService.update({ notificationSettings: notifications });
      updateUser(data.user);
      showMsg('Notification preferences saved!');
    } catch { showMsg('Failed.', 'error'); }
  };

  const tabs = [
    { id: 'account', label: 'Account', icon: User },
    { id: 'privacy', label: 'Privacy', icon: Eye },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-white">Settings</h1>

      {/* Msg banner */}
      {msg.text && (
        <div className={`px-4 py-3 rounded-xl text-sm font-medium ${msg.type === 'success' ? 'bg-green-900/30 border border-green-500/40 text-green-300' : 'bg-red-900/30 border border-red-500/40 text-red-300'}`}>
          {msg.text}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-5">
        {/* Tab sidebar */}
        <div className="sm:w-48 glass-card p-3 h-fit">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`sidebar-link w-full ${activeTab === id ? 'active' : ''}`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-sm">{label}</span>
              <ChevronRight className={`w-3.5 h-3.5 ml-auto transition-transform ${activeTab === id ? 'rotate-90' : ''}`} />
            </button>
          ))}
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="sidebar-link w-full mt-3 text-red-400 hover:text-red-300 hover:bg-red-900/20"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Logout</span>
          </button>
        </div>

        {/* Tab content */}
        <div className="flex-1 glass-card p-6 space-y-6">
          {/* ACCOUNT */}
          {activeTab === 'account' && (
            <>
              <h2 className="text-lg font-bold text-white">Account Settings</h2>
              <form onSubmit={saveAccount} className="space-y-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Full Name</label>
                  <input value={accountForm.name} onChange={(e) => setAccountForm({...accountForm, name: e.target.value})} className="input-field" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Bio</label>
                  <textarea value={accountForm.bio} onChange={(e) => setAccountForm({...accountForm, bio: e.target.value})} rows={3} className="input-field resize-none" placeholder="Tell the community about yourself..." />
                </div>
                <button type="submit" disabled={accountLoading} className="btn-gradient text-sm py-2.5">
                  {accountLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </form>

              <div className="border-t border-white/10 pt-5">
                <h3 className="font-semibold text-white mb-4">Change Password</h3>
                <form onSubmit={savePassword} className="space-y-4">
                  <div className="relative">
                    <input type={showCurrentPwd ? 'text' : 'password'} placeholder="Current password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})} className="input-field pr-10" />
                    <button type="button" onClick={() => setShowCurrentPwd(!showCurrentPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showCurrentPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="relative">
                    <input type={showNewPwd ? 'text' : 'password'} placeholder="New password (min 6 chars)" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})} className="input-field pr-10" />
                    <button type="button" onClick={() => setShowNewPwd(!showNewPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <button type="submit" disabled={passwordLoading} className="btn-secondary text-sm py-2.5">
                    {passwordLoading ? 'Changing...' : 'Change Password'}
                  </button>
                </form>
              </div>
            </>
          )}

          {/* PRIVACY */}
          {activeTab === 'privacy' && (
            <>
              <h2 className="text-lg font-bold text-white">Privacy Settings</h2>
              <div className="space-y-4">
                {[
                  { key: 'showTrustScore', label: 'Show trust score publicly', desc: 'Others can see your trust score on your profile' },
                  { key: 'showCompletedSessions', label: 'Show completed sessions', desc: 'Display your session count on your profile' },
                  { key: 'showCertificates', label: 'Show certificates', desc: 'Make your certificates visible to others' },
                  { key: 'hideFromSearch', label: 'Hide profile from search', desc: 'Your profile won\'t appear in user searches' },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="flex justify-between items-start gap-4 py-3 border-b border-white/5 last:border-0">
                    <div>
                      <p className="text-white text-sm font-medium">{label}</p>
                      <p className="text-gray-500 text-xs mt-0.5">{desc}</p>
                    </div>
                    <Toggle checked={privacy[key]} onChange={(v) => setPrivacy({...privacy, [key]: v})} />
                  </div>
                ))}
              </div>
              <button onClick={savePrivacy} className="btn-gradient text-sm py-2.5">Save Privacy Settings</button>
            </>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <>
              <h2 className="text-lg font-bold text-white">Notification Settings</h2>
              <div className="space-y-4">
                {[
                  { key: 'sessionRequests', label: 'Session Requests', desc: 'Get notified when someone books your skill' },
                  { key: 'sessionReminders', label: 'Session Reminders', desc: 'Reminders before upcoming sessions' },
                  { key: 'trustScoreUpdates', label: 'Trust Score Updates', desc: 'Notified when your trust score changes' },
                  { key: 'communityMessages', label: 'Community Messages', desc: 'Messages from the platform community' },
                  { key: 'promotionalNotifications', label: 'Promotional Notifications', desc: 'Platform updates and offers' },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="flex justify-between items-start gap-4 py-3 border-b border-white/5 last:border-0">
                    <div>
                      <p className="text-white text-sm font-medium">{label}</p>
                      <p className="text-gray-500 text-xs mt-0.5">{desc}</p>
                    </div>
                    <Toggle checked={notifications[key]} onChange={(v) => setNotifications({...notifications, [key]: v})} />
                  </div>
                ))}
              </div>
              <button onClick={saveNotifications} className="btn-gradient text-sm py-2.5">Save Preferences</button>
            </>
          )}

          {/* SECURITY */}
          {activeTab === 'security' && (
            <>
              <h2 className="text-lg font-bold text-white">Security Settings</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-white/5">
                  <div>
                    <p className="text-white text-sm font-medium">Two-Factor Authentication</p>
                    <p className="text-gray-500 text-xs mt-0.5">Add an extra layer of security</p>
                  </div>
                  <Toggle checked={security.twoFactorEnabled} onChange={(v) => setSecurity({...security, twoFactorEnabled: v})} />
                </div>

                <div className="py-3 border-b border-white/5">
                  <p className="text-white text-sm font-medium mb-1">Verify Phone Number</p>
                  <p className="text-gray-500 text-xs mb-3">Phone: {user?.phone || 'Not added'}</p>
                  <button className="btn-secondary text-xs py-2">Verify Phone</button>
                </div>

                <div className="py-3 border-b border-white/5">
                  <p className="text-white text-sm font-medium mb-1">Identity Verification</p>
                  <p className="text-gray-500 text-xs mb-3">
                    Status: {user?.verificationStatus?.idVerified ? '✅ Verified' : '❌ Not verified'}
                  </p>
                  <button className="btn-secondary text-xs py-2">Upload ID Document</button>
                </div>

                {/* Active devices */}
                <div className="py-3">
                  <p className="text-white text-sm font-medium mb-3">Active Devices</p>
                  {[
                    { name: 'Chrome Windows', status: 'Active now', active: true },
                    { name: 'Mobile Android', status: 'Last used: 3 days ago', active: false },
                  ].map((device) => (
                    <div key={device.name} className="flex items-center justify-between p-3 glass-card mb-2">
                      <div>
                        <p className="text-white text-sm">{device.name}</p>
                        <p className={`text-xs ${device.active ? 'text-green-400' : 'text-gray-500'}`}>{device.status}</p>
                      </div>
                      {!device.active && (
                        <button className="text-xs text-red-400 hover:text-red-300">Revoke</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
