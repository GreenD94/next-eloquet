'use client';

import { useState, useEffect } from 'react';
import { ModelMetadata } from '../types/model.types';
import { postModelServerAction, updateModelServerAction } from '../server-actions';
import { FieldDefinition } from '../orm/field-builder';

interface FormViewProps {
  model: ModelMetadata;
  mode: 'create' | 'edit';
  initialData?: Record<string, any>;
  onSave: () => void;
  onCancel: () => void;
}

export function FormView({ model, mode, initialData, onSave, onCancel }: FormViewProps) {
  const [formData, setFormData] = useState<Record<string, any>>(initialData || {});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (mode === 'create') {
        const result = await postModelServerAction(model.name, { data: formData });
        if (result.success) {
          onSave();
        } else {
          setError(result.error || 'Failed to create record');
        }
      } else {
        // Edit mode - need ID to update
        if (!formData._id) {
          setError('ID is required for update');
          return;
        }

        const result = await updateModelServerAction(model.name, {
          query: {
            where: [{ field: '_id', operator: '=', value: formData._id }],
          },
          data: formData,
        });

        if (result.success) {
          onSave();
        } else {
          setError(result.error || 'Failed to update record');
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const renderField = (fieldName: string, fieldDef: FieldDefinition) => {
    const value = formData[fieldName] ?? '';
    const inputType = getInputType(fieldDef.type);

    return (
      <div key={fieldName} className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {fieldName}
          {fieldDef.required && <span className="text-red-500">*</span>}
        </label>
        {inputType === 'textarea' ? (
          <textarea
            value={value}
            onChange={(e) => handleChange(fieldName, e.target.value)}
            required={fieldDef.required}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            rows={4}
          />
        ) : inputType === 'checkbox' ? (
          <input
            type="checkbox"
            checked={value || false}
            onChange={(e) => handleChange(fieldName, e.target.checked)}
            className="w-4 h-4"
          />
        ) : (
          <input
            type={inputType}
            value={value}
            onChange={(e) => {
              const newValue = inputType === 'number' ? parseFloat(e.target.value) || 0 : e.target.value;
              handleChange(fieldName, newValue);
            }}
            required={fieldDef.required}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        )}
      </div>
    );
  };

  const getInputType = (fieldType: string): string => {
    switch (fieldType) {
      case 'number':
        return 'number';
      case 'boolean':
        return 'checkbox';
      case 'date':
        return 'date';
      case 'string':
      default:
        return 'text';
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">
        {mode === 'create' ? `Create ${model.name}` : `Edit ${model.name}`}
      </h2>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {Object.entries(model.fields).map(([fieldName, fieldDef]) =>
          renderField(fieldName, fieldDef)
        )}

        <div className="flex gap-2 mt-4">
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? 'Saving...' : mode === 'create' ? 'Create' : 'Update'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

