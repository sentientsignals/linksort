import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Category } from '../types';

interface CategoryManagerProps {
  categories: Category[];
  onClose: () => void;
  onSuccess: () => void;
}

const PRESET_COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
  '#ec4899', '#14b8a6', '#f97316', '#06b6d4', '#84cc16',
];

export default function CategoryManager({ categories, onClose, onSuccess }: CategoryManagerProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { error: insertError } = await supabase.from('categories').insert({
        name,
        color,
      });

      if (insertError) throw insertError;

      setName('');
      setColor(PRESET_COLORS[0]);
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to add category');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this category? Links in this category will become uncategorized.')) {
      return;
    }

    const { error } = await supabase.from('categories').delete().eq('id', id);

    if (!error) {
      onSuccess();
    }
  }

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>Manage Categories</h2>
          <button onClick={onClose} style={styles.closeButton}>×</button>
        </div>

        <div style={styles.content}>
          <form onSubmit={handleAdd} style={styles.form}>
            <h3 style={styles.sectionTitle}>Add New Category</h3>

            <div style={styles.formGroup}>
              <label style={styles.label}>Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Work, Personal, Reading"
                required
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Color</label>
              <div style={styles.colorGrid}>
                {PRESET_COLORS.map((presetColor) => (
                  <button
                    key={presetColor}
                    type="button"
                    onClick={() => setColor(presetColor)}
                    style={{
                      ...styles.colorButton,
                      backgroundColor: presetColor,
                      ...(color === presetColor ? styles.colorButtonActive : {}),
                    }}
                  />
                ))}
              </div>
            </div>

            {error && <div style={styles.error}>{error}</div>}

            <button type="submit" disabled={loading} style={styles.submitButton}>
              {loading ? 'Adding...' : 'Add Category'}
            </button>
          </form>

          <div style={styles.categoryList}>
            <h3 style={styles.sectionTitle}>Your Categories</h3>
            {categories.length === 0 ? (
              <p style={styles.emptyText}>No categories yet</p>
            ) : (
              <div style={styles.list}>
                {categories.map((category) => (
                  <div key={category.id} style={styles.categoryItem}>
                    <div style={styles.categoryInfo}>
                      <span
                        style={{
                          ...styles.categoryDot,
                          backgroundColor: category.color,
                        }}
                      />
                      <span style={styles.categoryName}>{category.name}</span>
                    </div>
                    <button
                      onClick={() => handleDelete(category.id)}
                      style={styles.deleteButton}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    background: 'white',
    borderRadius: '16px',
    width: '90%',
    maxWidth: '600px',
    maxHeight: '90vh',
    overflow: 'auto',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '24px 24px 16px',
    borderBottom: '1px solid #e2e8f0',
  },
  modalTitle: {
    fontSize: '20px',
    fontWeight: '600',
    margin: 0,
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '28px',
    color: '#94a3b8',
    cursor: 'pointer',
    padding: 0,
    width: '32px',
    height: '32px',
  },
  content: {
    padding: '24px',
  },
  form: {
    marginBottom: '32px',
    paddingBottom: '32px',
    borderBottom: '1px solid #e2e8f0',
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '16px',
    color: '#333',
  },
  formGroup: {
    marginBottom: '20px',
  },
  label: {
    display: 'block',
    marginBottom: '6px',
    fontSize: '14px',
    fontWeight: '500',
    color: '#333',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    fontSize: '14px',
    border: '2px solid #e2e8f0',
    borderRadius: '6px',
    outline: 'none',
  },
  colorGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gap: '10px',
  },
  colorButton: {
    width: '100%',
    aspectRatio: '1',
    border: '3px solid transparent',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  colorButtonActive: {
    borderColor: '#333',
    transform: 'scale(1.1)',
  },
  submitButton: {
    width: '100%',
    padding: '12px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
  },
  error: {
    color: '#e53e3e',
    fontSize: '14px',
    padding: '8px 12px',
    background: '#fff5f5',
    borderRadius: '6px',
    marginBottom: '12px',
  },
  categoryList: {
    marginTop: '24px',
  },
  list: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
  },
  categoryItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px',
    background: '#f8fafc',
    borderRadius: '8px',
  },
  categoryInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  categoryDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
  },
  categoryName: {
    fontSize: '14px',
    fontWeight: '500',
  },
  deleteButton: {
    padding: '6px 12px',
    background: 'white',
    border: '1px solid #e2e8f0',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '13px',
    color: '#dc2626',
  },
  emptyText: {
    color: '#94a3b8',
    fontSize: '14px',
    fontStyle: 'italic' as const,
  },
};
