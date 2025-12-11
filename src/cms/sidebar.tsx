'use client';

import { modelRegistry } from '../orm/registry';
import { ModelMetadata } from '../types/model.types';

interface SidebarProps {
  activeModel?: string;
  onModelSelect: (modelName: string) => void;
}

export function Sidebar({ activeModel, onModelSelect }: SidebarProps) {
  const models = modelRegistry.getAllMetadata();

  return (
    <div className="w-64 bg-gray-800 text-white min-h-screen p-4">
      <h2 className="text-xl font-bold mb-4">CMS Admin</h2>
      <nav>
        <ul className="space-y-2">
          {models.map((model) => (
            <li key={model.name}>
              <button
                onClick={() => onModelSelect(model.name)}
                className={`w-full text-left px-4 py-2 rounded ${
                  activeModel === model.name
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
                }`}
              >
                {model.name}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

