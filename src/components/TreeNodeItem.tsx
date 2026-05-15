import React, { useState, useRef, useEffect } from 'react';
import { ChevronRight, ChevronDown, File, Folder } from 'lucide-react';
import type { TreeNode } from '../types';

interface TreeNodeItemProps {
  node: TreeNode;
  level: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
  onRename: (id: string, newName: string) => void;
  onDelete: (id: string) => void;
}

export const TreeNodeItem: React.FC<TreeNodeItemProps> = ({
  node,
  level,
  selectedId,
  onSelect,
  onToggle,
  onRename,
  onDelete,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(node.name);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      // Select text without extension if it's a file
      if (node.type === 'file') {
        const dotIndex = node.name.lastIndexOf('.');
        if (dotIndex > 0) {
          inputRef.current.setSelectionRange(0, dotIndex);
        } else {
          inputRef.current.select();
        }
      } else {
        inputRef.current.select();
      }
    }
  }, [isEditing, node.type, node.name]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      submitRename();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditValue(node.name);
    }
  };

  const submitRename = () => {
    if (editValue.trim() && editValue !== node.name) {
      onRename(node.id, editValue.trim());
    } else {
      setEditValue(node.name);
    }
    setIsEditing(false);
  };

  const handleNodeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(node.id);
    if (node.type === 'folder') {
      onToggle(node.id);
    }
  };

  const isSelected = selectedId === node.id;

  return (
    <div>
      <div
        className={`tree-node ${isSelected ? 'selected' : ''}`}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        onClick={handleNodeClick}
      >
        <div className="node-content">
          <span className="node-icon-wrapper" onClick={(e) => {
            if (node.type === 'folder') {
              e.stopPropagation();
              onToggle(node.id);
              onSelect(node.id);
            }
          }}>
            {node.type === 'folder' ? (
              node.isOpen ? <ChevronDown size={16} className="chevron" /> : <ChevronRight size={16} className="chevron" />
            ) : (
              <span style={{ width: 16, display: 'inline-block' }} /> // spacer
            )}
            {node.type === 'folder' ? (
              <Folder size={16} className="icon folder-icon" />
            ) : (
              <File size={16} className="icon file-icon" />
            )}
          </span>

          {isEditing ? (
            <input
              ref={inputRef}
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={submitRename}
              onKeyDown={handleKeyDown}
              className="rename-input"
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <span className="node-name">{node.name}</span>
          )}
        </div>

        <div className="node-actions" onClick={(e) => e.stopPropagation()}>
          <button 
            className="action-btn rename-btn" 
            onClick={() => setIsEditing(true)}
            title="Rename"
          >
            Rename
          </button>
          <button 
            className="action-btn delete-btn" 
            onClick={() => onDelete(node.id)}
            title="Delete"
          >
            Delete
          </button>
        </div>
      </div>

      {node.type === 'folder' && node.isOpen && node.children && (
        <div className="node-children">
          {node.children.map((child) => (
            <TreeNodeItem
              key={child.id}
              node={child}
              level={level + 1}
              selectedId={selectedId}
              onSelect={onSelect}
              onToggle={onToggle}
              onRename={onRename}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};
