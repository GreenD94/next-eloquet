'use client';

interface DataCardProps {
  data: Record<string, any>;
  fields: string[];
  onEdit?: (data: Record<string, any>) => void;
  onDelete?: (id: string) => void;
}

export function DataCard({ data, fields, onEdit, onDelete }: DataCardProps) {
  const formatValue = (value: any): string => {
    if (value === null || value === undefined) {
      return '-';
    }
    if (value instanceof Date) {
      return value.toLocaleDateString();
    }
    if (typeof value === 'object') {
      return JSON.stringify(value);
    }
    return String(value);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
      <div className="space-y-2">
        {fields.map((field) => (
          <div key={field} className="flex">
            <span className="font-semibold text-gray-700 w-32">{field}:</span>
            <span className="text-gray-600 flex-1">{formatValue(data[field])}</span>
          </div>
        ))}
      </div>
      {(onEdit || onDelete) && (
        <div className="mt-4 flex gap-2">
          {onEdit && (
            <button
              onClick={() => onEdit(data)}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Edit
            </button>
          )}
          {onDelete && data._id && (
            <button
              onClick={() => onDelete(data._id)}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}

