/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_CLIENT_ID: string;
  readonly VITE_SUI_NETWORK: string;
  readonly VITE_SUI_RPC_URL: string;
  readonly VITE_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  sui: {
    createFile: (name: string) => Promise<{ 
      success: boolean; 
      path: string; 
      content: string; 
      name: string 
    }>;
    openFile: () => Promise<{ 
      canceled: boolean; 
      path?: string; 
      name?: string; 
      content?: string 
    }>;
    openFolder: () => Promise<{ 
      canceled: boolean; 
      path?: string 
    }>;
    readFolder: (path: string) => Promise<any[]>;
    readFile: (path: string) => Promise<{ 
      success: boolean; 
      content?: string; 
      error?: string 
    }>;
    saveFile: (path: string, content: string) => Promise<{ 
      success: boolean; 
      error?: string 
    }>;
    deleteFile: (path: string) => Promise<{ 
      success: boolean; 
      error?: string 
    }>;
    renameFile: (oldPath: string, newPath: string) => Promise<{ 
      success: boolean; 
      error?: string 
    }>;
    createFolder: (path: string) => Promise<{ 
      success: boolean; 
      path: string; 
      error?: string 
    }>;
  };
}
