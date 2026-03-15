export interface Category {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface Link {
  id: string;
  user_id: string;
  category_id: string | null;
  url: string;
  title: string;
  description: string;
  favicon_url: string;
  created_at: string;
  updated_at: string;
}
