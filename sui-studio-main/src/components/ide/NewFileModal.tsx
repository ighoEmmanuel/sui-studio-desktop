import React, { useState } from "react";

interface Props {
  onClose: () => void;
}

const NewFileModal: React.FC<Props> = ({ onClose }) => {
  const [filename, setFilename] = useState("untitled.move");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    if (!filename) return;

    setLoading(true);
    setError(null);

    try {
      if (window.sui) {
        const result = await window.sui.createFile(filename);
        
        document.dispatchEvent(
          new CustomEvent("ide:fileCreated", { 
            detail: { 
              name: result.name,
              path: result.path,
              content: result.content
            } 
          })
        );
      } else {
        console.warn("Electron bridge not found. File creation is simulated.");
        setError("File system not available. Running in browser mode.");
      }

      onClose();
    } catch (err) {
      console.error("Failed to create file:", err);
      setError("Failed to create file. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white/50 z-50">
      <div className="bg-walrus-dark-800 p-4 rounded-lg w-80">
        <h2 className="text-white font-medium mb-2">New File</h2>
        {error && (
          <div className="mb-4 p-2 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-sm">
            {error}
          </div>
        )}
        <input
          className="w-full p-2 mb-4 rounded bg-walrus-dark-900 text-black outline-none"
          value={filename}
          onChange={(e) => setFilename(e.target.value)}
        />
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-3 py-1 bg-gray-600 rounded text-white disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={loading}
            className="px-3 py-1 bg-walrus-cyan rounded text-black font-medium disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? "Creating..." : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewFileModal;
