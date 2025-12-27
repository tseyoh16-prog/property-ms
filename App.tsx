
import React, { useState } from 'react';
import { useStore } from './store';
import { UserRole, PropertyStatus } from './types';
import { Layout } from './components/Layout';
import { Icons } from './constants';
import { generatePropertyDescription } from './services/geminiService';

const App: React.FC = () => {
  const store = useStore();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [loginForm, setLoginForm] = useState({ email: 'admin@estateflow.com', role: UserRole.ADMIN });
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', role: UserRole.USER });
  const [newProp, setNewProp] = useState({
    title: '', description: '', price: 0, location: '', type: 'Apartment' as any, 
    bedrooms: 1, bathrooms: 1, area: 1000, isNewConstruction: false, images: ['https://picsum.photos/800/600?random=' + Math.random()]
  });
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!store.login(loginForm.email, loginForm.role)) {
      alert('Invalid credentials or role');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    store.register(registerForm.name, registerForm.email, registerForm.role);
  };

  const handleAddProperty = (e: React.FormEvent) => {
    e.preventDefault();
    store.addProperty(newProp);
    setNewProp({
      title: '', description: '', price: 0, location: '', type: 'Apartment', 
      bedrooms: 1, bathrooms: 1, area: 1000, isNewConstruction: false, images: ['https://picsum.photos/800/600?random=' + Math.random()]
    });
    setActiveTab('my-listings');
  };

  const handleAiDescribe = async () => {
    if (!newProp.title || !newProp.location) {
      alert("Please provide at least a title and location for AI to work with.");
      return;
    }
    setIsAiLoading(true);
    try {
      const desc = await generatePropertyDescription({
        title: newProp.title,
        location: newProp.location,
        type: newProp.type,
        features: [`${newProp.bedrooms} bedrooms`, `${newProp.bathrooms} bathrooms`, `${newProp.area} sqft`]
      });
      setNewProp(prev => ({ ...prev, description: desc || '' }));
    } finally {
      setIsAiLoading(false);
    }
  };

  if (!store.currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-indigo-800 to-blue-900 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden animate-fade-in">
          <div className="p-8 text-center bg-indigo-50 border-b border-indigo-100">
            <h1 className="text-3xl font-bold text-indigo-900">EstateFlow Pro</h1>
            <p className="text-gray-500 mt-2">Elite Property Management Ecosystem</p>
          </div>
          
          <div className="p-8">
            <div className="flex mb-8 bg-gray-100 rounded-lg p-1">
              <button 
                onClick={() => setAuthMode('login')}
                className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all ${authMode === 'login' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500'}`}
              >Login</button>
              <button 
                onClick={() => setAuthMode('register')}
                className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all ${authMode === 'register' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500'}`}
              >Register</button>
            </div>

            {authMode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Email Address</label>
                  <input 
                    type="email" 
                    value={loginForm.email} 
                    onChange={e => setLoginForm({...loginForm, email: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                    required 
                  />
                  <p className="text-[10px] text-gray-400 mt-1">Try: admin@estateflow.com, agent@estateflow.com, builder@estateflow.com, user@estateflow.com</p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Access Role</label>
                  <select 
                    value={loginForm.role}
                    onChange={e => setLoginForm({...loginForm, role: e.target.value as UserRole})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    {Object.values(UserRole).map(role => <option key={role} value={role}>{role}</option>)}
                  </select>
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition-colors shadow-lg shadow-indigo-200">
                  Authenticate
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Full Name</label>
                  <input 
                    type="text" 
                    value={registerForm.name} 
                    onChange={e => setRegisterForm({...registerForm, name: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                    required 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Email Address</label>
                  <input 
                    type="email" 
                    value={registerForm.email} 
                    onChange={e => setRegisterForm({...registerForm, email: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                    required 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Register As</label>
                  <select 
                    value={registerForm.role}
                    onChange={e => setRegisterForm({...registerForm, role: e.target.value as UserRole})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    {Object.values(UserRole).filter(r => r !== UserRole.ADMIN).map(role => <option key={role} value={role}>{role}</option>)}
                  </select>
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition-colors shadow-lg shadow-indigo-200">
                  Create Account
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  const renderDashboard = () => {
    const role = store.currentUser?.role;
    const myProps = store.properties.filter(p => p.ownerId === store.currentUser?.id);
    const pendingProps = store.properties.filter(p => p.status === PropertyStatus.PENDING);
    
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
            <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600 mr-4"><Icons.Building /></div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Properties</p>
              <h4 className="text-2xl font-bold">{store.properties.length}</h4>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
            <div className="p-3 rounded-xl bg-green-50 text-green-600 mr-4"><Icons.Users /></div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Active Users</p>
              <h4 className="text-2xl font-bold">{store.users.length}</h4>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
            <div className="p-3 rounded-xl bg-orange-50 text-orange-600 mr-4"><Icons.Message /></div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Inquiries</p>
              <h4 className="text-2xl font-bold">{store.inquiries.length}</h4>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
            <div className="p-3 rounded-xl bg-blue-50 text-blue-600 mr-4"><Icons.Check /></div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Approved</p>
              <h4 className="text-2xl font-bold">{store.properties.filter(p => p.status === PropertyStatus.APPROVED).length}</h4>
            </div>
          </div>
        </div>

        {role === UserRole.ADMIN && pendingProps.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-800 flex items-center">
                <span className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></span>
                Needs Approval
              </h3>
            </div>
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 text-xs font-bold text-gray-500 uppercase">
                  <th className="px-6 py-3">Property</th>
                  <th className="px-6 py-3">Owner</th>
                  <th className="px-6 py-3">Price</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pendingProps.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">{p.title}</div>
                      <div className="text-xs text-gray-500">{p.location}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{p.ownerName}</td>
                    <td className="px-6 py-4 text-sm font-bold text-indigo-600">${p.price.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button onClick={() => store.updatePropertyStatus(p.id, PropertyStatus.APPROVED)} className="text-green-600 hover:bg-green-50 p-2 rounded-lg transition-colors"><Icons.Check /></button>
                      <button onClick={() => store.updatePropertyStatus(p.id, PropertyStatus.REJECTED)} className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"><Icons.X /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-bold text-gray-800 mb-4">Recent Market Activity</h3>
            <div className="space-y-4">
              {store.properties.slice(-4).reverse().map(p => (
                <div key={p.id} className="flex items-center p-3 hover:bg-gray-50 rounded-xl transition-all cursor-pointer">
                  <img src={p.images[0]} className="w-12 h-12 rounded-lg object-cover mr-4" />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-gray-900">{p.title}</p>
                    <p className="text-xs text-gray-500">{p.location}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-indigo-600">${p.price.toLocaleString()}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${p.status === PropertyStatus.APPROVED ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                      {p.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-indigo-900 rounded-2xl shadow-xl p-8 text-white relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-2xl font-bold mb-2">Welcome Back, {store.currentUser?.name}</h3>
              <p className="text-indigo-200 mb-6">You have {store.inquiries.length} pending inquiries to look at today.</p>
              <button 
                onClick={() => setActiveTab('inquiries')}
                className="bg-white text-indigo-900 font-bold px-6 py-3 rounded-xl hover:bg-indigo-50 transition-colors inline-flex items-center"
              >
                View Messages <Icons.ArrowRight />
              </button>
            </div>
            <div className="absolute top-0 right-0 p-4 opacity-10"><Icons.Building /></div>
            <div className="absolute bottom-0 right-0 p-4 opacity-10 rotate-12 scale-150"><Icons.Bot /></div>
          </div>
        </div>
      </div>
    );
  };

  const renderProperties = () => {
    const filtered = store.properties.filter(p => 
      (activeTab === 'properties' ? p.status === PropertyStatus.APPROVED : p.ownerId === store.currentUser?.id) &&
      (p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.location.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
          <div className="relative flex-1 max-w-lg">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Icons.Search />
            </span>
            <input 
              type="text" 
              placeholder="Search by title or location..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          { (store.currentUser?.role === UserRole.AGENT || store.currentUser?.role === UserRole.BUILDER) && (
            <button onClick={() => setActiveTab('add-property')} className="ml-4 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-bold flex items-center transition-all">
              <Icons.Plus /> <span className="ml-2">Post New</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.length > 0 ? filtered.map(p => (
            <div key={p.id} className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col">
              <div className="relative h-48 overflow-hidden">
                <img src={p.images[0]} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-indigo-600 shadow-sm">
                  {p.type}
                </div>
                {p.isNewConstruction && (
                  <div className="absolute top-4 right-4 bg-green-500 px-3 py-1 rounded-full text-xs font-bold text-white shadow-sm">
                    New Project
                  </div>
                )}
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h4 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{p.title}</h4>
                <p className="text-sm text-gray-500 mb-4 flex items-center"><Icons.Home /> <span className="ml-1">{p.location}</span></p>
                <div className="flex justify-between items-center mb-6 text-sm text-gray-600 border-t border-gray-50 pt-4">
                  <span className="flex items-center font-medium">🛏️ {p.bedrooms} Beds</span>
                  <span className="flex items-center font-medium">🚿 {p.bathrooms} Baths</span>
                  <span className="flex items-center font-medium">📐 {p.area} sqft</span>
                </div>
                <div className="mt-auto flex justify-between items-center pt-4 border-t border-gray-50">
                  <p className="text-xl font-black text-indigo-700">${p.price.toLocaleString()}</p>
                  <button onClick={() => alert('View details functionality would open here')} className="text-indigo-600 font-bold text-sm hover:underline">Details</button>
                </div>
                {activeTab === 'my-listings' && (
                  <div className="mt-4 pt-4 border-t border-gray-50 flex justify-between">
                    <span className={`text-xs px-2 py-1 rounded-lg ${p.status === PropertyStatus.APPROVED ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>{p.status}</span>
                    <button onClick={() => store.deleteProperty(p.id)} className="text-red-500 hover:text-red-700"><Icons.Trash /></button>
                  </div>
                )}
              </div>
            </div>
          )) : (
            <div className="col-span-full py-20 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 text-gray-400 mb-4"><Icons.Building /></div>
              <h3 className="text-xl font-bold text-gray-600">No properties found</h3>
              <p className="text-gray-400">Try adjusting your filters or search terms.</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderAddProperty = () => {
    return (
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <form onSubmit={handleAddProperty} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Property Title</label>
                <input 
                  type="text" 
                  value={newProp.title}
                  onChange={e => setNewProp({...newProp, title: e.target.value})}
                  placeholder="e.g. Skyline Luxury Apartment"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Location</label>
                <input 
                  type="text" 
                  value={newProp.location}
                  onChange={e => setNewProp({...newProp, location: e.target.value})}
                  placeholder="Street, City, Zip"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Price ($)</label>
                  <input 
                    type="number" 
                    value={newProp.price}
                    onChange={e => setNewProp({...newProp, price: parseInt(e.target.value)})}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Property Type</label>
                  <select 
                    value={newProp.type}
                    onChange={e => setNewProp({...newProp, type: e.target.value as any})}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  >
                    <option value="Apartment">Apartment</option>
                    <option value="Villa">Villa</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Plot">Plot</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center space-x-2 p-2 bg-indigo-50 rounded-lg">
                <input 
                  type="checkbox" 
                  checked={newProp.isNewConstruction}
                  onChange={e => setNewProp({...newProp, isNewConstruction: e.target.checked})}
                  className="w-5 h-5 text-indigo-600 rounded"
                />
                <span className="text-sm font-semibold text-indigo-800 uppercase tracking-tight">This is a New Construction / Project</span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-bold text-gray-500 uppercase">Property Description</label>
                  <button 
                    type="button"
                    onClick={handleAiDescribe}
                    disabled={isAiLoading}
                    className="flex items-center text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md hover:bg-indigo-100 transition-colors disabled:opacity-50"
                  >
                    {isAiLoading ? 'Thinking...' : <><Icons.Bot /> <span className="ml-1">Generate AI Description</span></>}
                  </button>
                </div>
                <textarea 
                  value={newProp.description}
                  onChange={e => setNewProp({...newProp, description: e.target.value})}
                  rows={6}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
                  placeholder="Tell potential buyers about this amazing property..."
                  required
                ></textarea>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Beds</label>
                  <input type="number" value={newProp.bedrooms} onChange={e => setNewProp({...newProp, bedrooms: parseInt(e.target.value)})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Baths</label>
                  <input type="number" value={newProp.bathrooms} onChange={e => setNewProp({...newProp, bathrooms: parseInt(e.target.value)})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Sqft</label>
                  <input type="number" value={newProp.area} onChange={e => setNewProp({...newProp, area: parseInt(e.target.value)})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none" />
                </div>
              </div>
            </div>
          </div>
          <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-indigo-100 text-lg">
            Submit Property for Approval
          </button>
        </form>
      </div>
    );
  };

  const renderUsers = () => {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50 text-xs font-bold text-gray-500 uppercase">
              <th className="px-6 py-4">User Details</th>
              <th className="px-6 py-4">Access Role</th>
              <th className="px-6 py-4">Registered On</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {store.users.map(u => (
              <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700 mr-3">{u.name[0]}</div>
                    <div>
                      <div className="font-bold text-gray-900">{u.name}</div>
                      <div className="text-sm text-gray-500">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    u.role === UserRole.ADMIN ? 'bg-purple-100 text-purple-700' :
                    u.role === UserRole.AGENT ? 'bg-blue-100 text-blue-700' :
                    u.role === UserRole.BUILDER ? 'bg-green-100 text-green-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4 text-right">
                  {u.role !== UserRole.ADMIN && (
                    <button onClick={() => store.deleteUser(u.id)} className="text-red-500 hover:text-red-700 p-2"><Icons.Trash /></button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderInquiries = () => {
    return (
      <div className="space-y-4">
        {store.inquiries.length > 0 ? store.inquiries.map(i => (
          <div key={i.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl mr-4"><Icons.Message /></div>
            <div className="flex-1">
              <div className="flex justify-between mb-2">
                <h4 className="font-bold text-gray-900">{i.userName}</h4>
                <span className="text-xs text-gray-400">{new Date(i.createdAt).toLocaleString()}</span>
              </div>
              <p className="text-gray-600 text-sm bg-gray-50 p-4 rounded-xl border border-gray-100 italic">"{i.message}"</p>
              <div className="mt-4 flex items-center text-xs text-gray-500">
                <Icons.Building /> <span className="ml-1 mr-4">Inquiry about: {store.properties.find(p => p.id === i.propertyId)?.title}</span>
                <button className="text-indigo-600 font-bold hover:underline">Reply via Email</button>
              </div>
            </div>
          </div>
        )) : (
          <div className="py-20 text-center text-gray-400">
            <Icons.Message />
            <p className="mt-2 font-medium">No messages yet.</p>
          </div>
        )}
      </div>
    );
  };

  const activeContent = () => {
    switch (activeTab) {
      case 'dashboard': return renderDashboard();
      case 'properties': return renderProperties();
      case 'my-listings': return renderProperties();
      case 'add-property': return renderAddProperty();
      case 'users': return renderUsers();
      case 'inquiries': return renderInquiries();
      default: return renderDashboard();
    }
  };

  return (
    <Layout 
      currentUser={store.currentUser} 
      onLogout={store.logout}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    >
      {activeContent()}
    </Layout>
  );
};

export default App;
