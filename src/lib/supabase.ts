import { createClient } from '@supabase/supabase-js';

// Supabase配置
const supabaseUrl = 'https://ybetjcaftsuodvxrgymc.supabase.co';
const supabaseAnonKey = 'sb_publishable_Gnzp-N1NCYVPYsDHhyuUhQ_iI4GoIkx';

// 创建Supabase客户端
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 数据库表名
export const TABLES = {
  NEWS: 'news',
  POSTS: 'posts',
  COMMENTS: 'comments',
  USERS: 'users',
  CHAT_HISTORY: 'chat_history'
};

// 新闻数据类型
export interface News {
  id: number;
  title: string;
  content: string;
  summary?: string;
  image_url?: string;
  source?: string;
  category?: string;
  created_at: string;
  likes?: number;
  views?: number;
}

// 帖子数据类型
export interface Post {
  id: number;
  user_id: string;
  user_name?: string;
  user_avatar?: string;
  title: string;
  content: string;
  image_url?: string;
  category?: string;
  created_at: string;
  likes?: number;
  comments_count?: number;
  is_liked?: boolean;
}

// 评论数据类型
export interface Comment {
  id: number;
  news_id?: number;
  post_id?: number;
  user_id: string;
  user_name?: string;
  user_avatar?: string;
  content: string;
  created_at: string;
}

// 用户数据类型
export interface User {
  id: string;
  username: string;
  email?: string;
  avatar_url?: string;
  bio?: string;
  following_count?: number;
  followers_count?: number;
  posts_count?: number;
  created_at?: string;
}

// 聊天消息类型
export interface ChatMessage {
  id?: number;
  user_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at?: string;
}
