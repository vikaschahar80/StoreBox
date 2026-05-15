import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { TreeNode, NodeType } from '../types';

const initialData: TreeNode[] = [
  {
    id: uuidv4(),
    name: 'src',
    type: 'folder',
    isOpen: true,
    children: [
      {
        id: uuidv4(),
        name: 'components',
        type: 'folder',
        isOpen: true,
        children: [
          { id: uuidv4(), name: 'Button.tsx', type: 'file' },
          { id: uuidv4(), name: 'Tree.tsx', type: 'file' },
          { id: uuidv4(), name: 'TreeNode.tsx', type: 'file' },
        ],
      },
      { id: uuidv4(), name: 'App.tsx', type: 'file' },
      { id: uuidv4(), name: 'main.tsx', type: 'file' },
      { id: uuidv4(), name: 'index.css', type: 'file' },
    ],
  },
  {
    id: uuidv4(),
    name: 'public',
    type: 'folder',
    isOpen: false,
    children: [
      { id: uuidv4(), name: 'package.json', type: 'file' },
      { id: uuidv4(), name: 'README.md', type: 'file' },
    ],
  },
];

export const useFileSystem = () => {
  const [tree, setTree] = useState<TreeNode[]>(initialData);

  const addNode = (parentId: string | null, name: string, type: NodeType) => {
    const newNode: TreeNode = {
      id: uuidv4(),
      name,
      type,
      ...(type === 'folder' ? { children: [], isOpen: true } : {}),
    };

    if (!parentId) {
      setTree((prev) => [...prev, newNode]);
      return;
    }

    const insertNode = (nodes: TreeNode[]): TreeNode[] => {
      return nodes.map((node) => {
        if (node.id === parentId) {
          return {
            ...node,
            isOpen: true,
            children: [...(node.children || []), newNode],
          };
        }
        if (node.children) {
          return { ...node, children: insertNode(node.children) };
        }
        return node;
      });
    };

    setTree((prev) => insertNode(prev));
  };

  const deleteNode = (id: string) => {
    const removeNode = (nodes: TreeNode[]): TreeNode[] => {
      return nodes
        .filter((node) => node.id !== id)
        .map((node) => {
          if (node.children) {
            return { ...node, children: removeNode(node.children) };
          }
          return node;
        });
    };

    setTree((prev) => removeNode(prev));
  };

  const renameNode = (id: string, newName: string) => {
    const updateNode = (nodes: TreeNode[]): TreeNode[] => {
      return nodes.map((node) => {
        if (node.id === id) {
          return { ...node, name: newName };
        }
        if (node.children) {
          return { ...node, children: updateNode(node.children) };
        }
        return node;
      });
    };

    setTree((prev) => updateNode(prev));
  };

  const toggleFolder = (id: string) => {
    const toggle = (nodes: TreeNode[]): TreeNode[] => {
      return nodes.map((node) => {
        if (node.id === id) {
          return { ...node, isOpen: !node.isOpen };
        }
        if (node.children) {
          return { ...node, children: toggle(node.children) };
        }
        return node;
      });
    };

    setTree((prev) => toggle(prev));
  };

  return { tree, addNode, deleteNode, renameNode, toggleFolder };
};
