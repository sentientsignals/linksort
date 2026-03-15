import { useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { signOut } from '../lib/auth';
import { Category, Link } from '../types';
import LinkList from './LinkList';
import AddLinkModal from './AddLinkModal';
import CategoryManager from './CategoryManager';

interface DashboardProps {
  user: User;
}

export default function Dashboard({ user }: DashboardProps) {
  const [links, setLinks] = useState<Link[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    await Promise.all([loadLinks(), loadCategories()]);
    setLoading(false);
  }

  async function loadLinks() {
    const { data, error } = await supabase
      .from('links')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setLinks(data);
    }
  }

  async function loadCategories() {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name');

    if (!error && data) {
      setCategories(data);
    }
  }

  async function handleSignOut() {
    await signOut();
  }

  const filteredLinks = links.filter((link) => {
    const matchesSearch = searchQuery === '' ||
      link.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === null || link.category_id === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.logo}>LinkSort</h1>
        <div style={styles.headerActions}>
          <span style={styles.userEmail}>{user.email}</span>
          <button onClick={handleSignOut} style={styles.signOutButton}>
            Sign Out
          </button>
        </div>
      </header>

      <div style={styles.content}>
        <aside style={styles.sidebar}>
          <button
            onClick={() => setShowAddModal(true)}
            style={styles.addButton}
          >
            + Add Link
          </button>

          <button
            onClick={() => setShowCategoryManager(true)}
            style={styles.manageCategoriesButton}
          >
            Manage Categories
          </button>

          <div style={styles.searchBox}>
            <input
              type="text"
              placeholder="Search links..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={styles.searchInput}
            />
          </div>

          <nav style={styles.nav}>
            <button
              onClick={() => setSelectedCategory(null)}
              style={{
                ...styles.categoryButton,
                ...(selectedCategory === null ? styles.categoryButtonActive : {}),
              }}
            >
              All Links ({links.length})
            </button>

            {categories.map((category) => {
              const count = links.filter((l) => l.category_id === category.id).length;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  style={{
                    ...styles.categoryButton,
                    ...(selectedCategory === category.id ? styles.categoryButtonActive : {}),
                  }}
                >
                  <span
                    style={{
                      ...styles.categoryDot,
                      backgroundColor: category.color,
                    }}
                  />
                  {category.name} ({count})
                </button>
              );
            })}
          </nav>
        </aside>

        <main style={styles.main}>
          {loading ? (
            <div style={styles.loading}>Loading...</div>
          ) : (
            <LinkList
              links={filteredLinks}
              categories={categories}
              onRefresh={loadLinks}
            />
          )}
        </main>
      </div>

      {showAddModal && (
        <AddLinkModal
          categories={categories}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            loadLinks();
            setShowAddModal(false);
          }}
        />
      )}

      {showCategoryManager && (
        <CategoryManager
          categories={categories}
          onClose={() => setShowCategoryManager(false)}
          onSuccess={() => {
            loadCategories();
          }}
        />
      )}
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#f5f5f5',
  },
  header: {
    background: 'white',
    padding: '16px 32px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #e2e8f0',
  },
  logo: {
    fontSize: '24px',
    fontWeight: 'bold',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  userEmail: {
    color: '#666',
    fontSize: '14px',
  },
  signOutButton: {
    padding: '8px 16px',
    background: 'white',
    border: '1px solid #e2e8f0',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'all 0.2s',
  },
  content: {
    display: 'flex',
    maxWidth: '1400px',
    margin: '0 auto',
  },
  sidebar: {
    width: '280px',
    padding: '24px',
    background: 'white',
    borderRight: '1px solid #e2e8f0',
    minHeight: 'calc(100vh - 61px)',
  },
  addButton: {
    width: '100%',
    padding: '12px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    marginBottom: '12px',
  },
  manageCategoriesButton: {
    width: '100%',
    padding: '12px',
    background: 'white',
    color: '#667eea',
    border: '2px solid #667eea',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    marginBottom: '24px',
  },
  searchBox: {
    marginBottom: '24px',
  },
  searchInput: {
    width: '100%',
    padding: '10px 12px',
    border: '2px solid #e2e8f0',
    borderRadius: '6px',
    fontSize: '14px',
    outline: 'none',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
  },
  categoryButton: {
    padding: '10px 12px',
    background: 'transparent',
    border: 'none',
    borderRadius: '6px',
    textAlign: 'left' as const,
    cursor: 'pointer',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'background 0.2s',
  },
  categoryButtonActive: {
    background: '#f0f4ff',
    color: '#667eea',
    fontWeight: '600',
  },
  categoryDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
  },
  main: {
    flex: 1,
    padding: '24px',
  },
  loading: {
    textAlign: 'center' as const,
    padding: '48px',
    color: '#666',
  },
};
