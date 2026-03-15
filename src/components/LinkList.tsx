import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Link, Category } from '../types';

interface LinkListProps {
  links: Link[];
  categories: Category[];
  onRefresh: () => void;
}

export default function LinkList({ links, categories, onRefresh }: LinkListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this link?')) return;

    setDeletingId(id);
    const { error } = await supabase.from('links').delete().eq('id', id);

    if (!error) {
      onRefresh();
    }
    setDeletingId(null);
  }

  function getCategoryName(categoryId: string | null) {
    if (!categoryId) return 'Uncategorized';
    const category = categories.find((c) => c.id === categoryId);
    return category?.name || 'Uncategorized';
  }

  function getCategoryColor(categoryId: string | null) {
    if (!categoryId) return '#94a3b8';
    const category = categories.find((c) => c.id === categoryId);
    return category?.color || '#94a3b8';
  }

  if (links.length === 0) {
    return (
      <div style={styles.empty}>
        <div style={styles.emptyIcon}>🔗</div>
        <h2 style={styles.emptyTitle}>No links yet</h2>
        <p style={styles.emptyText}>Add your first link to get started</p>
      </div>
    );
  }

  return (
    <div style={styles.grid}>
      {links.map((link) => (
        <div key={link.id} style={styles.card}>
          <div style={styles.cardHeader}>
            <div style={styles.cardHeaderLeft}>
              {link.favicon_url && (
                <img
                  src={link.favicon_url}
                  alt=""
                  style={styles.favicon}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              )}
              <h3 style={styles.linkTitle}>{link.title}</h3>
            </div>
            <button
              onClick={() => handleDelete(link.id)}
              disabled={deletingId === link.id}
              style={styles.deleteButton}
            >
              {deletingId === link.id ? '...' : '×'}
            </button>
          </div>

          {link.description && (
            <p style={styles.description}>{link.description}</p>
          )}

          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            style={styles.url}
          >
            {link.url}
          </a>

          <div style={styles.cardFooter}>
            <span
              style={{
                ...styles.category,
                backgroundColor: getCategoryColor(link.category_id) + '20',
                color: getCategoryColor(link.category_id),
              }}
            >
              {getCategoryName(link.category_id)}
            </span>
            <span style={styles.date}>
              {new Date(link.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '20px',
  },
  card: {
    background: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'default',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '12px',
  },
  cardHeaderLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flex: 1,
  },
  favicon: {
    width: '20px',
    height: '20px',
    objectFit: 'contain' as const,
  },
  linkTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#333',
    margin: 0,
    wordBreak: 'break-word' as const,
  },
  deleteButton: {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    color: '#94a3b8',
    cursor: 'pointer',
    padding: '0',
    width: '24px',
    height: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '4px',
    transition: 'all 0.2s',
  },
  description: {
    color: '#666',
    fontSize: '14px',
    marginBottom: '12px',
    lineHeight: '1.5',
  },
  url: {
    color: '#667eea',
    fontSize: '13px',
    textDecoration: 'none',
    display: 'block',
    marginBottom: '16px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap' as const,
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '12px',
    borderTop: '1px solid #f0f0f0',
  },
  category: {
    fontSize: '12px',
    padding: '4px 10px',
    borderRadius: '12px',
    fontWeight: '500',
  },
  date: {
    fontSize: '12px',
    color: '#94a3b8',
  },
  empty: {
    textAlign: 'center' as const,
    padding: '80px 20px',
  },
  emptyIcon: {
    fontSize: '64px',
    marginBottom: '16px',
  },
  emptyTitle: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#333',
    marginBottom: '8px',
  },
  emptyText: {
    color: '#666',
    fontSize: '16px',
  },
};
