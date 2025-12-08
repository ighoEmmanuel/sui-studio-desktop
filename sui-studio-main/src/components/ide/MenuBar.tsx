import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Settings,
  User,
  Minimize,
  Maximize,
  X as CloseIcon,
} from "lucide-react";

import NewFileModal from "./NewFileModal";


interface MenuBarProps {
  onMinimize?: () => void;
  onMaximize?: () => void;
  onClose?: () => void;
}

const MenuBar: React.FC<MenuBarProps> = ({
  onMinimize,
  onMaximize,
  onClose,
}) => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const [newFileModalOpen, setNewFileModalOpen] = useState(false);

  const menus = [
    {
      label: "File",
      items: [
        { label: "New File", shortcut: "Ctrl+N" },
        { label: "Open File", shortcut: "Ctrl+O" },
        { label: "Open Folder", shortcut: "Ctrl+K Ctrl+O" },
        { label: "Save", shortcut: "Ctrl+S" },
        { label: "Save As", shortcut: "Ctrl+Shift+S" },
        { divider: true },
        { label: "Close Editor", shortcut: "Ctrl+W" },
        { label: "Close Folder", shortcut: "Ctrl+K F" },
      ],
    },
    {
      label: "Edit",
      items: [
        { label: "Undo", shortcut: "Ctrl+Z" },
        { label: "Redo", shortcut: "Ctrl+Y" },
        { divider: true },
        { label: "Cut", shortcut: "Ctrl+X" },
        { label: "Copy", shortcut: "Ctrl+C" },
        { label: "Paste", shortcut: "Ctrl+V" },
        { divider: true },
        { label: "Find", shortcut: "Ctrl+F" },
        { label: "Replace", shortcut: "Ctrl+H" },
      ],
    },
    {
      label: "View",
      items: [
        { label: "Command Palette", shortcut: "Ctrl+Shift+P" },
        { label: "Explorer", shortcut: "Ctrl+Shift+E" },
        { label: "Search", shortcut: "Ctrl+Shift+F" },
        { divider: true },
        { label: "Toggle Sidebar", shortcut: "Ctrl+B" },
        { label: "Toggle Panel", shortcut: "Ctrl+J" },
      ],
    },
    {
      label: "Help",
      items: [{ label: "About Sui Studio" }],
    },
  ];

  const handleMenuItemClick = async (item: any) => {
    setActiveMenu(null);

    switch (item.label) {
      case "New File":
        setNewFileModalOpen(true);
        break;

      case "Open File": {
        if (!window.sui) {
          alert('File system not available. Please run in Electron.');
          console.error('window.sui is not defined');
          break;
        }
        try {
          const result = await window.sui.openFile();
          console.log('Open file result:', result);
          if (!result.canceled && result.path) {
            document.dispatchEvent(
              new CustomEvent("ide:fileOpened", {
                detail: { 
                  path: result.path, 
                  name: result.name,
                  content: result.content 
                },
              })
            );
          }
        } catch (error) {
          console.error('Error opening file:', error);
          alert('Failed to open file: ' + error.message);
        }
        break;
      }

      case "Open Folder": {
        if (!window.sui) {
          alert('File system not available. Please run in Electron.');
          console.error('window.sui is not defined');
          break;
        }
        try {
          const result = await window.sui.openFolder();
          console.log('Open folder result:', result);
          if (!result.canceled && result.path) {
            const files = await window.sui.readFolder(result.path);
            console.log('Folder files:', files);
            document.dispatchEvent(
              new CustomEvent("ide:folderOpened", {
                detail: { path: result.path, files },
              })
            );
          }
        } catch (error) {
          console.error('Error opening folder:', error);
          alert('Failed to open folder: ' + error.message);
        }
        break;
      }

      case "Save":
        document.dispatchEvent(new CustomEvent("ide:save"));
        break;

      case "Close Editor":
        document.dispatchEvent(new CustomEvent("ide:closeEditor"));
        break;

      case "Toggle Sidebar":
        document.dispatchEvent(new CustomEvent("ide:toggleSidebar"));
        break;

      case "Toggle Panel":
        document.dispatchEvent(new CustomEvent("ide:togglePanel"));
        break;

      default:
        console.warn("No action implemented:", item.label);
    }
  };

  return (
    <div className="h-9 bg-walrus-dark-950 border-b border-walrus-dark-600 flex items-center justify-between px-2 relative z-50">
      {/* LEFT SECTION */}
      <div className="flex items-center gap-1">
        {menus.map((menu) => (
          <div key={menu.label} className="relative">
            <button
              onClick={() =>
                setActiveMenu(activeMenu === menu.label ? null : menu.label)
              }
              className={`px-3 py-1 text-xs font-medium rounded transition-all ${activeMenu === menu.label
                ? "bg-walrus-cyan/10 text-walrus-cyan"
                : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
            >
              {menu.label}
            </button>

            {activeMenu === menu.label && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setActiveMenu(null)}
                />

                <div className="absolute top-full left-0 mt-1 w-64 bg-walrus-dark-800 border border-walrus-dark-600 rounded-lg shadow-lg py-1 z-50 backdrop-blur-xl">
                  {menu.items.map((item, index) =>
                    item.divider ? (
                      <div key={index} className="h-px bg-white/5 my-1" />
                    ) : (
                      <button
                        key={index}
                        onClick={() => handleMenuItemClick(item)}
                        className="w-full flex items-center justify-between px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5"
                      >
                        <span>{item.label}</span>
                        {item.shortcut && (
                          <span className="text-xs text-gray-500 font-mono">
                            {item.shortcut}
                          </span>
                        )}
                      </button>
                    )
                  )}
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* RIGHT SECTION */}
      <div className="flex items-center gap-1">
        <button onClick={onMinimize}><Minimize size={14} /></button>
        <button onClick={onMaximize}><Maximize size={14} /></button>
        <button onClick={onClose}><CloseIcon size={14} /></button>
      </div>

      {/* NEW FILE MODAL */}
      {newFileModalOpen && (
        <NewFileModal onClose={() => setNewFileModalOpen(false)} />
      )}
    </div>
  );
};

export default MenuBar;