import React, { useState, useRef } from 'react';
import { FileText, Folder, Download, Package, X, Plus } from 'lucide-react';
import { useIDEStore } from '../store/IdeStore';
import { templates } from '../data/templates';
import NewProjectDialog from './NewProjectDialog';

const WelcomeScreen = () => {
  const { setFiles } = useIDEStore();
  const [showCloneDialog, setShowCloneDialog] = useState(false);
  const [showNewProjectDialog, setShowNewProjectDialog] = useState(false);
  const [repoUrl, setRepoUrl] = useState('');
  const [isCloning, setIsCloning] = useState(false);
  const fileInputRef = useRef(null);

  const loadTemplate = (key) => {
    const template = templates[key];
    setFiles(template.files);
  };

  const handleOpenFolder = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFolderSelect = async (event) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const fileNodes = [];
    const fileMap = new Map();

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const path = file.webkitRelativePath || file.name;
      const content = await file.text();
      const extension = file.name.split('.').pop()?.toLowerCase();
      const languageMap = {
        move: 'rust',
        toml: 'toml',
        md: 'markdown',
        json: 'json',
        js: 'javascript',
        ts: 'typescript',
        tsx: 'typescript',
        jsx: 'javascript',
      };

      const fileNode = {
        id: `file-${i}`,
        name: file.name,
        type: 'file',
        path: `/${path}`,
        content,
        language: languageMap[extension || ''] || 'plaintext',
      };

      fileMap.set(path, fileNode);
    }

    const rootFiles = [];
    fileMap.forEach((node, path) => {
      const parts = path.split('/');
      if (parts.length === 1) {
        rootFiles.push(node);
      } else {
        let currentPath = '';
        for (let i = 0; i < parts.length - 1; i++) {
          currentPath += (i > 0 ? '/' : '') + parts[i];
          if (!fileMap.has(currentPath)) {
            const folderNode = {
              id: `folder-${currentPath}`,
              name: parts[i],
              type: 'folder',
              path: `/${currentPath}`,
              children: [],
            };
            fileMap.set(currentPath, folderNode);
          }
        }
      }
    });

    fileMap.forEach((node, path) => {
      const parts = path.split('/');
      if (parts.length > 1) {
        const parentPath = parts.slice(0, -1).join('/');
        const parent = fileMap.get(parentPath);
        if (parent && parent.children) {
          parent.children.push(node);
        }
      } else {
        if (!rootFiles.includes(node)) {
          rootFiles.push(node);
        }
      }
    });

    setFiles(rootFiles);
  };

  const handleCloneRepo = async () => {
    if (!repoUrl.trim()) return;

    setIsCloning(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      loadTemplate('helloWorld');
      setShowCloneDialog(false);
      setRepoUrl('');
      alert('Repository cloned successfully! (Demo mode)');
    } catch (error) {
      alert('Failed to clone repository');
    } finally {
      setIsCloning(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-full bg-dark-bg cyber-grid">
      <div className="max-w-4xl w-full px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-sui-cyan/10 rounded-2xl mb-6 border-2 border-sui-cyan/30 shadow-neon-lg relative group">
            <div className="absolute inset-0 bg-gradient-neon opacity-0 group-hover:opacity-20 rounded-2xl transition-opacity"></div>
            <img
              src="https://res.cloudinary.com/dwiewdn6f/image/upload/v1763580906/sui-sui-logo_gmux9g.png"
              alt="Sui Logo"
              className="w-16 h-16 object-contain"
            />
          </div>
          <h1
            className="text-6xl font-black text-white mb-3 tracking-wide uppercase"
            style={{ fontFamily: "'Rajdhani', sans-serif", letterSpacing: '0.1em' }}
          >
            WELCOME TO SUI STUDIO
          </h1>
          <p
            className="text-lg text-slate-400 font-medium"
            style={{ fontFamily: "'Rajdhani', sans-serif" }}
          >
            Start building on Sui with our templates or create a new project
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {Object.entries(templates).map(([key, template]) => (
            <button
              key={key}
              onClick={() => loadTemplate(key)}
              className="p-6 bg-dark-surface border border-sui-cyan/20 rounded-xl hover:border-sui-cyan hover:shadow-neon transition-all text-left group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-neon opacity-0 group-hover:opacity-5 transition-opacity"></div>
              <div className="w-12 h-12 bg-sui-cyan/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-sui-cyan/20 group-hover:shadow-neon transition-all border border-sui-cyan/30">
                <FileText className="w-6 h-6 text-sui-cyan" />
              </div>
              <h3 className="text-white font-bold mb-2 text-lg">{template.name}</h3>
              <p className="text-sm text-slate-400 font-medium">{template.description}</p>
            </button>
          ))}
        </div>

        <div className="mb-8 p-6 bg-gradient-to-r from-neon-purple/10 via-sui-cyan/10 to-neon-pink/10 border border-sui-cyan/30 rounded-xl relative overflow-hidden group hover:border-sui-cyan hover:shadow-neon-lg transition-all">
          <div className="absolute inset-0 bg-gradient-cyber opacity-0 group-hover:opacity-10 transition-opacity"></div>
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-neon-purple/20 rounded-xl flex items-center justify-center border-2 border-neon-purple/50 shadow-purple-glow">
                <svg
                  className="w-10 h-10 text-neon-purple"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-black text-white mb-1 tracking-wider uppercase">
                  SUI MOVE EXTENSIONS MARKETPLACE
                </h3>
                <p className="text-sm text-slate-400 font-medium">
                  Browse and install 8+ extensions for Sui Move development
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                document.dispatchEvent(new CustomEvent('ide:openExtensions'));
              }}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-neon hover:shadow-neon-lg text-black rounded-lg transition-all font-bold uppercase text-sm tracking-wider"
            >
              <Package size={20} />
              <span>Browse Extensions</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4 mb-8">
          <button
            onClick={() => setShowNewProjectDialog(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-neon hover:shadow-neon-lg text-black rounded-lg transition-all font-bold uppercase text-sm tracking-wider"
          >
            <Plus size={20} />
            <span>New Project</span>
          </button>
          <button
            onClick={handleOpenFolder}
            className="flex items-center gap-2 px-6 py-3 bg-dark-panel border border-sui-cyan/30 rounded-lg hover:border-sui-cyan hover:shadow-neon transition-all text-slate-300 hover:text-sui-cyan font-bold uppercase text-sm tracking-wider"
          >
            <Folder size={20} />
            <span>Open Folder</span>
          </button>
          <button
            onClick={() => setShowCloneDialog(true)}
            className="flex items-center gap-2 px-6 py-3 bg-dark-panel border border-sui-cyan/30 rounded-lg hover:border-sui-cyan hover:shadow-neon transition-all text-slate-300 hover:text-sui-cyan font-bold uppercase text-sm tracking-wider"
          >
            <Download size={20} />
            <span>Clone Repository</span>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          webkitdirectory=""
          directory=""
          multiple
          onChange={handleFolderSelect}
          className="hidden"
        />

        {showNewProjectDialog && (
          <NewProjectDialog onClose={() => setShowNewProjectDialog(false)} />
        )}

        {showCloneDialog && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-dark-surface border border-dark-border rounded-lg p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Clone Repository</h3>
                <button
                  onClick={() => setShowCloneDialog(false)}
                  className="p-1 hover:bg-white/10 rounded transition-colors"
                >
                  <X size={20} className="text-slate-400" />
                </button>
              </div>

              <div className="mb-4">
                <label className="block text-sm text-slate-400 mb-2">Repository URL</label>
                <input
                  type="text"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/username/repo.git"
                  className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded text-white placeholder-slate-500 focus:outline-none focus:border-sui-cyan"
                  autoFocus
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleCloneRepo}
                  disabled={!repoUrl.trim() || isCloning}
                  className="flex-1 px-4 py-2 bg-sui-cyan text-black rounded hover:bg-[#2ba6eb] disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                >
                  {isCloning ? 'Cloning...' : 'Clone'}
                </button>
                <button
                  onClick={() => setShowCloneDialog(false)}
                  className="px-4 py-2 bg-dark-bg border border-dark-border rounded text-white hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WelcomeScreen;
