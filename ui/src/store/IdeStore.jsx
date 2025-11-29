import { create } from 'zustand';

export const useIDEStore = create((set) => ({
  // File System
  files: [],
  activeFile: null,
  
  // Tabs
  tabs: [],
  activeTab: null,
  
  // Panels
  leftPanelOpen: true,
  leftPanelType: 'explorer',
  rightPanelOpen: false,
  bottomPanelOpen: true,
  
  // Terminal
  terminals: [{
    id: 'terminal-1',
    name: 'Terminal 1',
    output: ['Welcome to Sui Studio IDE', '$ ']
  }],
  activeTerminal: 'terminal-1',
  
  // View
  viewMode: 'editor',
  rightPanelType: 'deployment',
  collaborationEnabled: false,
  
  // Actions
  setFiles: (files) => set({ files }),
  setActiveFile: (path) => set({ activeFile: path }),
  
  addTab: (tab) => set((state) => ({
    tabs: [...state.tabs, tab],
    activeTab: tab.id
  })),
  
  removeTab: (id) => set((state) => {
    const newTabs = state.tabs.filter(t => t.id !== id);
    const activeTab = state.activeTab === id 
      ? (newTabs.length > 0 ? newTabs[newTabs.length - 1].id : null)
      : state.activeTab;
    return { tabs: newTabs, activeTab };
  }),
  
  setActiveTab: (id) => set({ activeTab: id }),
  
  updateTabContent: (id, content) => set((state) => ({
    tabs: state.tabs.map(tab => 
      tab.id === id ? { ...tab, content, isDirty: true } : tab
    )
  })),
  
  toggleLeftPanel: () => set((state) => ({ leftPanelOpen: !state.leftPanelOpen })),
  setLeftPanelType: (type) => set({ leftPanelType: type }),
  toggleRightPanel: () => set((state) => ({ rightPanelOpen: !state.rightPanelOpen })),
  setRightPanelType: (type) => set({ rightPanelType: type }),
  toggleBottomPanel: () => set((state) => ({ bottomPanelOpen: !state.bottomPanelOpen })),
  toggleCollaboration: () => set((state) => ({ collaborationEnabled: !state.collaborationEnabled })),
  
  addTerminal: (terminal) => set((state) => ({
    terminals: [...state.terminals, terminal],
    activeTerminal: terminal.id
  })),
  
  setActiveTerminal: (id) => set({ activeTerminal: id }),
  
  addTerminalOutput: (id, output) => set((state) => ({
    terminals: state.terminals.map(t =>
      t.id === id ? { ...t, output: [...t.output, output] } : t
    )
  })),
  
  clearTerminal: (id) => set((state) => ({
    terminals: state.terminals.map(t =>
      t.id === id ? { ...t, output: [] } : t
    )
  })),
  
  setViewMode: (mode) => set({ viewMode: mode }),
}));
