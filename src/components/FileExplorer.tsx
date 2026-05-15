import React, { useState } from 'react';
import { Plus, FolderPlus, File as FileIcon } from 'lucide-react';
import { useFileSystem } from '../hooks/useFileSystem';
import { TreeNodeItem } from './TreeNodeItem';
import type { TreeNode } from '../types';

export const FileExplorer: React.FC = () => {
  const { tree, addNode, deleteNode, renameNode, toggleFolder } = useFileSystem();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Helper to find parent ID for a given node ID
  const findParentId = (nodes: TreeNode[], targetId: string, parentId: string | null = null): string | null => {
    for (const node of nodes) {
      if (node.id === targetId) return parentId;
      if (node.children) {
        const found = findParentId(node.children, targetId, node.id);
        if (found !== null) return found;
      }
    }
    return null;
  };

  // Helper to get node by ID
  const getNodeById = (nodes: TreeNode[], targetId: string): TreeNode | null => {
    for (const node of nodes) {
      if (node.id === targetId) return node;
      if (node.children) {
        const found = getNodeById(node.children, targetId);
        if (found) return found;
      }
    }
    return null;
  };

  const handleCreateNode = (type: 'file' | 'folder') => {
    let targetParentId: string | null = null;

    if (selectedId) {
      const selectedNode = getNodeById(tree, selectedId);
      if (selectedNode) {
        if (selectedNode.type === 'folder') {
          targetParentId = selectedId;
        } else {
          // If a file is selected, create in its parent folder
          const parentId = findParentId(tree, selectedId);
          targetParentId = parentId !== undefined ? parentId : null;
        }
      }
    }

    const name = prompt(`Enter ${type} name:`, `New ${type === 'folder' ? 'Folder' : 'File'}`);
    if (name && name.trim()) {
      addNode(targetParentId, name.trim(), type);
    }
  };

  const handleContainerClick = () => {
    // Deselect when clicking outside the tree
    setSelectedId(null);
  };

  return (
    <div className="explorer-container" onClick={handleContainerClick}>
      <header className="explorer-header" onClick={(e) => e.stopPropagation()}>
        <div className="header-title">
          <span>File Explorer</span>
        </div>
        <div className="header-actions">
          <button className="primary-btn" onClick={() => handleCreateNode('file')}>
            <Plus size={16} /> New File
          </button>
          <button className="secondary-btn" onClick={() => handleCreateNode('folder')}>
            <FolderPlus size={16} /> New Folder
          </button>
        </div>
      </header>

      <div className="explorer-body">
        {tree.length === 0 ? (
          <div className="empty-state">
            <FileIcon size={48} className="empty-icon" />
            <p>No files or folders yet.</p>
            <p className="empty-sub">Create one using the buttons above.</p>
          </div>
        ) : (
          tree.map((node) => (
            <TreeNodeItem
              key={node.id}
              node={node}
              level={0}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onToggle={toggleFolder}
              onRename={renameNode}
              onDelete={(id) => {
                deleteNode(id);
                if (selectedId === id) setSelectedId(null);
              }}
            />
          ))
        )}
      </div>
    </div>
  );
};
