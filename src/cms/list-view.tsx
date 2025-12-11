'use client';

import { useState, useEffect } from 'react';
import { DataCard } from './card-component';
import { getModelServerAction } from '../server-actions';
import { QueryResponse } from '../types/response.types';
import { ModelMetadata } from '../types/model.types';

interface ListViewProps {
  model: ModelMetadata;
  onEdit: (data: Record<string, any>) => void;
  onDelete: (id: string) => void;
  onCreate: () => void;
}

export function ListView({ model, onEdit, onDelete, onCreate }: ListViewProps) {
  const [data, setData] = useState<Record<string, any>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getModelServerAction(model.name, {
        query: {
          pagination: { page, pageSize },
        },
      });

      if (result.success) {
        setData(result.data || []);
        setTotal(result.pagination?.total || 0);
      } else {
        setError(result.error || 'Failed to load data');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  // Load data on mount and when page changes
  useEffect(() => {
    loadData();
  }, [page]);

  const totalPages = Math.ceil(total / pageSize);
  const fieldNames = Object.keys(model.fields);

  if (loading) {
    return <div className="p-4">Loading...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-600">Error: {error}</div>;
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">{model.name}</h2>
        <button
          onClick={onCreate}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
        >
          Create New
        </button>
      </div>

      {data.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No {model.name} records found. Create one to get started.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            {data.map((item) => (
              <DataCard
                key={item._id}
                data={item}
                fields={fieldNames}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50"
              >
                Previous
              </button>
              <span className="px-4">
                Page {page} of {totalPages} (Total: {total})
              </span>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

