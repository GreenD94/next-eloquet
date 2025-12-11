'use client';

import { useState } from 'react';
import { Sidebar } from './sidebar';
import { ListView } from './list-view';
import { FormView } from './form-view';
import { modelRegistry } from '../orm/registry';
import { ModelMetadata } from '../types/model.types';

type ViewMode = 'list' | 'create' | 'edit';

export function AdminPanel() {
  const [activeModel, setActiveModel] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingData, setEditingData] = useState<Record<string, any> | null>(null);

  const models = modelRegistry.getAllMetadata();
  const currentModel = activeModel
    ? models.find((m) => m.name === activeModel)
    : null;

  const handleModelSelect = (modelName: string) => {
    setActiveModel(modelName);
    setViewMode('list');
    setEditingData(null);
  };

  const handleCreate = () => {
    setViewMode('create');
    setEditingData(null);
  };

  const handleEdit = (data: Record<string, any>) => {
    setViewMode('edit');
    setEditingData(data);
  };

  const handleDelete = async (id: string) => {
    if (!currentModel) return;
    
    if (confirm(`Are you sure you want to delete this ${currentModel.name}?`)) {
      try {
        const { deleteModelServerAction } = await import('../server-actions');
        const result = await deleteModelServerAction(currentModel.name, {
          query: {
            where: [{ field: '_id', operator: '=', value: id }],
          },
        });

        if (result.success) {
          // Reload list
          window.location.reload();
        } else {
          alert(result.error || 'Failed to delete');
        }
      } catch (error: any) {
        alert(error.message || 'Failed to delete');
      }
    }
  };

  const handleSave = () => {
    setViewMode('list');
    setEditingData(null);
    // Reload list
    window.location.reload();
  };

  const handleCancel = () => {
    setViewMode('list');
    setEditingData(null);
  };

  if (models.length === 0) {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold mb-4">CMS Admin</h1>
        <p className="text-gray-600">No models registered. Register models to see them here.</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar
        activeModel={activeModel || undefined}
        onModelSelect={handleModelSelect}
      />
      <div className="flex-1 bg-gray-50">
        {!activeModel ? (
          <div className="p-8 text-center">
            <h1 className="text-2xl font-bold mb-4">CMS Admin</h1>
            <p className="text-gray-600">Select a model from the sidebar to get started.</p>
          </div>
        ) : currentModel ? (
          <>
            {viewMode === 'list' && (
              <ListView
                model={currentModel}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onCreate={handleCreate}
              />
            )}
            {viewMode === 'create' && (
              <FormView
                model={currentModel}
                mode="create"
                onSave={handleSave}
                onCancel={handleCancel}
              />
            )}
            {viewMode === 'edit' && editingData && (
              <FormView
                model={currentModel}
                mode="edit"
                initialData={editingData}
                onSave={handleSave}
                onCancel={handleCancel}
              />
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}

