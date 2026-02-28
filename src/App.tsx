import { useState, useEffect, useRef, createContext, useContext } from 'react'
import { BrowserRouter as Router, Routes, Route, useNavigate, useParams, Link } from 'react-router-dom'
import {
  BookOpen, Users, Bot, User, MessageCircle, Heart, Share2, Search, Bell,
  Send, Plus, TrendingUp, Clock, Settings, LogOut, ChevronRight, HelpCircle,
  Shield, Home, Bookmark, ArrowLeft, Loader2, X, Image, MapPin, Calendar,
  ThumbsUp, MessageSquare, MoreHorizontal, Sparkles, Edit3, Camera, Eye
} from 'lucide-react'
import { supabase, News, Post, Comment, User as UserType } from './lib/supabase'
import { sendToDeepSeek } from './lib/deepseek'

// ==================== Context ====================

interface AuthContextType {
  user: UserType | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  signUp: (email: string, password: string, username: string) => Promise<{ success: boolean; error?: string }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// ==================== 模拟数据 ====================

const NEWS_DATA: News[] = [
  { id: 1, title: '特斯拉Optimus Gen3发布：跑步速度提升至20km/h', content: '特斯拉最新一代Optimus人形机器人展现出惊人的运动能力...', summary: '特斯拉最新一代Optimus人形机器人展现出惊人的运动能力，跑步速度提升至20km/h，能够完成复杂地形行走和跳跃动作。', image_url: 'https://picsum.photos/seed/robot1/800/450', source: '特斯拉官方', category: '产品发布', created_at: '2小时前', likes: 256, views: 12500 },
  { id: 2, title: '波士顿动力Atlas实现自主工厂检修', content: '波士顿动力宣布其Atlas机器人已在工厂环境中实现自主检修...', summary: '波士顿动力宣布其Atlas机器人已在工厂环境中实现自主检修，能够识别设备故障并自主完成维修操作。', image_url: 'https://picsum.photos/seed/robot2/800/450', source: '波士顿动力', category: '技术突破', created_at: '5小时前', likes: 189, views: 8900 },
  { id: 3, title: 'Figure AI发布Helix模型：机器人理解能力大幅提升', content: 'Figure AI发布了最新的Helix模型，赋予机器人前所未有的理解能力...', summary: 'Figure AI发布了最新的Helix模型，赋予机器人前所未有的理解能力，能够理解自然语言并执行复杂任务。', image_url: 'https://picsum.photos/seed/robot3/800/450', source: 'Figure AI', category: '技术突破', created_at: '昨天', likes: 342, views: 15600 },
  { id: 4, title: '中国具身智能研究中心成立', content: '中国科学院成立具身智能研究中心，聚焦机器人本体与智能融合...', summary: '中国科学院成立具身智能研究中心，聚焦机器人本体与智能融合，推动具身智能技术发展。', image_url: 'https://picsum.photos/seed/robot4/800/450', source: '央视新闻', category: '行业趋势', created_at: '昨天', likes: 128, views: 6700 },
  { id: 5, title: '英伟达GR00T项目：通用机器人基础模型发布', content: '英伟达发布GR00T项目，为机器人提供通用智能基础...', summary: '英伟达发布GR00T项目，为机器人提供通用智能基础模型，推动机器人泛化能力突破。', image_url: 'https://picsum.photos/seed/robot5/800/450', source: '英伟达', category: '技术突破', created_at: '2天前', likes: 267, views: 11200 },
  { id: 6, title: '小米铁大机器人2.0亮相', content: '小米发布铁大机器人2.0版本，具备更强大的运动能力...', summary: '小米发布铁大机器人2.0版本，具备更强大的运动能力和交互能力，定价9999元起。', image_url: 'https://picsum.photos/seed/robot6/800/450', source: '小米', category: '产品发布', created_at: '3天前', likes: 198, views: 9800 },
  { id: 7, title: '丰田推出陪伴机器人Robo-Boy', content: '丰田发布全新陪伴机器人Robo-Boy，主打儿童教育场景...', summary: '丰田发布全新陪伴机器人Robo-Boy，主打儿童教育场景，具备情感交互能力。', image_url: 'https://picsum.photos/seed/robot7/800/450', source: '丰田', category: '产品发布', created_at: '3天前', likes: 156, views: 7200 },
  { id: 8, title: '斯坦福开源Mobile ALOHA机器人平台', content: '斯坦福大学开源Mobile ALOHA平台，推动家庭机器人研究...', summary: '斯坦福大学开源Mobile ALOHA平台，推动家庭机器人研究低成本解决方案。', image_url: 'https://picsum.photos/seed/robot8/800/450', source: '斯坦福大学', category: '技术突破', created_at: '4天前', likes: 234, views: 10500 },
  { id: 9, title: '韩国研发可变形机器人DUK-IX', content: '韩国科学技术院展示可变形机器人DUK-IX...', summary: '韩国科学技术院展示可变形机器人DUK-IX，能够在多种形态间切换适应不同任务。', image_url: 'https://picsum.photos/seed/robot9/800/450', source: '韩国科技院', category: '技术突破', created_at: '5天前', likes: 145, views: 6800 },
  { id: 10, title: '欧盟通过机器人安全法规', content: '欧盟通过最新机器人安全法规，要求人形机器人必须满足...', summary: '欧盟通过最新机器人安全法规，要求人形机器人必须满足严格的安全标准和认证要求。', image_url: 'https://picsum.photos/seed/robot10/800/450', source: '欧盟', category: '行业趋势', created_at: '1周前', likes: 89, views: 4500 }
]

// ==================== 组件 ====================

// 骨架屏加载组件
const SkeletonCard = () => (
  <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden animate-pulse">
    <div className="aspect-video bg-slate-800"></div>
    <div className="p-4 space-y-3">
      <div className="h-5 bg-slate-800 rounded w-3/4"></div>
      <div className="h-4 bg-slate-800 rounded w-1/2"></div>
    </div>
  </div>
)

const SkeletonLine = () => (
  <div className="h-4 bg-slate-800 rounded w-full animate-pulse"></div>
)

// 底部导航栏
const BottomNav = ({ active }: { active: string }) => {
  const navigate = useNavigate()
  const { user } = useContext(AuthContext)!

  const navItems = [
    { id: 'home', icon: Home, label: '首页', path: '/' },
    { id: 'community', icon: Users, label: '社区', path: '/community' },
    { id: 'profile', icon: User, label: '我的', path: '/profile' }
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-2 py-2 pb-safe z-50">
      <div className="flex justify-around items-center max-w-lg mx-auto">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all ${
              active === item.id
                ? 'text-cyan-400 bg-cyan-400/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-xs font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}

// 顶部导航栏
const Header = ({ showBack, title, rightAction }: { showBack?: boolean; title?: string; rightAction?: React.ReactNode }) => {
  const navigate = useNavigate()
  const { user, signOut } = useContext(AuthContext)!

  return (
    <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 py-3">
      <div className="flex justify-between items-center max-w-lg mx-auto">
        <div className="flex items-center gap-3">
          {showBack && (
            <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-slate-800 rounded-full transition-colors">
              <ArrowLeft className="w-5 h-5 text-slate-300" />
            </button>
          )}
          {title ? (
            <h1 className="text-lg font-semibold text-white truncate max-w-[200px]">{title}</h1>
          ) : (
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                AI机器人社区
              </span>
            </Link>
          )}
        </div>
        {rightAction || (
          user && (
            <button onClick={() => navigate('/notifications')} className="p-2 hover:bg-slate-800 rounded-full transition-colors relative">
              <Bell className="w-5 h-5 text-slate-300" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
          )
        )}
      </div>
    </header>
  )
}

// 登录页面
const LoginPage = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { signIn } = useContext(AuthContext)!

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      setError('请填写邮箱和密码')
      return
    }
    setLoading(true)
    setError('')

    const result = await signIn(email, password)
    setLoading(false)

    if (result.success) {
      navigate('/')
    } else {
      setError(result.error || '登录失败')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-cyan-500/20">
          <Bot className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">AI机器人社区</h1>
        <p className="text-slate-400 mb-8">探索具身智能的未来世界</p>

        <form onSubmit={handleLogin} className="w-full max-w-sm space-y-4">
          <div>
            <input
              type="email"
              placeholder="邮箱地址"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3.5 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="密码"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3.5 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {error && <p className="text-red-400 text-sm text-center">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : '登录'}
          </button>
        </form>

        <div className="mt-8 flex items-center gap-2 text-slate-400">
          <span>还没有账号？</span>
          <button onClick={() => navigate('/register')} className="text-cyan-400 hover:text-cyan-300 font-medium">
            立即注册
          </button>
        </div>
      </div>
    </div>
  )
}

// 注册页面
const RegisterPage = () => {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { signUp } = useContext(AuthContext)!

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username || !email || !password) {
      setError('请填写完整信息')
      return
    }
    if (password.length < 6) {
      setError('密码至少需要6位')
      return
    }
    setLoading(true)
    setError('')

    const result = await signUp(email, password, username)
    setLoading(false)

    if (result.success) {
      navigate('/')
    } else {
      setError(result.error || '注册失败')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-cyan-500/20">
          <Bot className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">创建账号</h1>
        <p className="text-slate-400 mb-8">加入AI机器人社区</p>

        <form onSubmit={handleRegister} className="w-full max-w-sm space-y-4">
          <div>
            <input
              type="text"
              placeholder="用户名"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full px-4 py-3.5 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>
          <div>
            <input
              type="email"
              placeholder="邮箱地址"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3.5 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="密码（至少6位）"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3.5 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {error && <p className="text-red-400 text-sm text-center">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : '注册'}
          </button>
        </form>

        <div className="mt-8 flex items-center gap-2 text-slate-400">
          <span>已有账号？</span>
          <button onClick={() => navigate('/login')} className="text-cyan-400 hover:text-cyan-300 font-medium">
            立即登录
          </button>
        </div>
      </div>
    </div>
  )
}

// 首页
const HomePage = () => {
  const navigate = useNavigate()
  const [news, setNews] = useState<News[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    loadNews()
  }, [])

  const loadNews = async () => {
    try {
      // 尝试从Supabase获取，如果失败使用本地数据
      const { data } = await supabase.from('news').select('*').order('created_at', { ascending: false }).limit(20)
      if (data && data.length > 0) {
        setNews(data)
      } else {
        setNews(NEWS_DATA)
      }
    } catch (error) {
      console.log('Using local news data')
      setNews(NEWS_DATA)
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await loadNews()
    setRefreshing(false)
  }

  const categories = ['全部', '企业动态', '技术突破', '产品发布', '行业趋势']

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Header />

      {/* 搜索栏 */}
      <div className="px-4 py-3">
        <button
          onClick={() => navigate('/search')}
          className="w-full px-4 py-3.5 bg-slate-800/50 border border-slate-700 rounded-xl flex items-center gap-3 text-slate-400 hover:border-slate-600 transition-colors"
        >
          <Search className="w-5 h-5" />
          <span className="text-sm">搜索资讯、话题...</span>
        </button>
      </div>

      {/* 快捷入口 */}
      <div className="px-4 py-3 grid grid-cols-4 gap-3">
        {[
          { icon: BookOpen, label: '资讯', color: 'from-cyan-500 to-blue-500', path: '/explore' },
          { icon: Users, label: '社区', color: 'from-purple-500 to-pink-500', path: '/community' },
          { icon: Bot, label: '机器人', color: 'from-orange-500 to-red-500', path: '/robots' },
          { icon: MessageCircle, label: 'AI聊天', color: 'from-green-500 to-teal-500', path: '/chat' }
        ].map(item => (
          <button
            key={item.label}
            onClick={() => navigate(item.path)}
            className="flex flex-col items-center gap-2 p-3 bg-slate-800/30 rounded-xl hover:bg-slate-800/50 transition-colors"
          >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center shadow-lg`}>
              <item.icon className="w-6 h-6 text-white" />
            </div>
            <span className="text-xs text-slate-300">{item.label}</span>
          </button>
        ))}
      </div>

      {/* 分类标签 */}
      <div className="px-4 py-2 overflow-x-auto flex gap-2 scrollbar-hide">
        {categories.map(cat => (
          <button
            key={cat}
            className="px-4 py-2 bg-slate-800/50 text-slate-300 text-sm rounded-full whitespace-nowrap hover:bg-slate-700 transition-colors border border-slate-700"
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 资讯列表 */}
      <div className="px-4 py-3 space-y-4">
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          news.map(newsItem => (
            <article
              key={newsItem.id}
              onClick={() => navigate(`/news/${newsItem.id}`)}
              className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-all cursor-pointer active:scale-[0.99]"
            >
              <div className="aspect-video bg-slate-800 relative">
                <img
                  src={newsItem.image_url || 'https://picsum.photos/800/450'}
                  alt={newsItem.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://picsum.photos/800/450'
                  }}
                />
                <span className="absolute top-3 left-3 px-3 py-1 bg-black/60 backdrop-blur-sm text-white text-xs rounded-full">
                  {newsItem.category || '资讯'}
                </span>
              </div>
              <div className="p-4">
                <h3 className="text-white font-semibold line-clamp-2 mb-2">{newsItem.title}</h3>
                <p className="text-slate-400 text-sm line-clamp-2 mb-3">{newsItem.summary || newsItem.content}</p>
                <div className="flex items-center justify-between text-slate-500 text-xs">
                  <span>{newsItem.source}</span>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5" />
                      {newsItem.likes || 0}
                    </span>
                    <span>{newsItem.created_at}</span>
                  </div>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {refreshing && (
        <div className="flex justify-center py-4">
          <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
        </div>
      )}

      <BottomNav active="home" />
    </div>
  )
}

// 发现页面
const ExplorePage = () => {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'news' | 'robots'>('news')
  const [news, setNews] = useState<News[]>(NEWS_DATA)

  const filteredNews = searchQuery
    ? news.filter(n => n.title.includes(searchQuery) || (n.summary || n.content).includes(searchQuery))
    : news

  const robots = [
    { id: 1, name: '小智', avatar: '🤖', status: 'online', type: '陪伴型', personality: '活泼可爱' },
    { id: 2, name: '小宇', avatar: '🦾', status: 'online', type: '助手型', personality: '理性稳重' },
    { id: 3, name: '小美', avatar: '👩‍🚀', status: 'away', type: '陪伴型', personality: '温柔体贴' },
    { id: 4, name: '小强', avatar: '⚙️', status: 'offline', type: '娱乐型', personality: '幽默风趣' }
  ]

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Header title="发现" />

      {/* 搜索栏 */}
      <div className="px-4 py-3">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="搜索资讯、机器人..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>
      </div>

      {/* 标签页 */}
      <div className="px-4 flex gap-2 border-b border-slate-800">
        {[
          { id: 'news', label: '资讯' },
          { id: 'robots', label: '机器人' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as 'news' | 'robots')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'text-cyan-400 border-cyan-400'
                : 'text-slate-400 border-transparent'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 内容区域 */}
      <div className="p-4 space-y-3">
        {activeTab === 'news' && filteredNews.map(item => (
          <div
            key={item.id}
            onClick={() => navigate(`/news/${item.id}`)}
            className="flex gap-3 p-3 bg-slate-900/50 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors cursor-pointer active:scale-[0.99]"
          >
            <img
              src={item.image_url || 'https://picsum.photos/100/100'}
              alt={item.title}
              className="w-24 h-16 object-cover rounded-lg flex-shrink-0"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://picsum.photos/100/100'
              }}
            />
            <div className="flex-1 min-w-0">
              <h4 className="text-white text-sm font-medium line-clamp-2 mb-1">{item.title}</h4>
              <div className="flex items-center gap-2 text-slate-500 text-xs">
                <span>{item.source}</span>
                <span>·</span>
                <span>{item.likes || 0}赞</span>
              </div>
            </div>
          </div>
        ))}

        {activeTab === 'robots' && robots.map(robot => (
          <div
            key={robot.id}
            onClick={() => navigate(`/robot/${robot.id}`)}
            className="flex items-center gap-3 p-3 bg-slate-900/50 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors cursor-pointer active:scale-[0.99]"
          >
            <div className="text-3xl">{robot.avatar}</div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h4 className="text-white font-medium">{robot.name}</h4>
                <span className={`w-2 h-2 rounded-full ${
                  robot.status === 'online' ? 'bg-green-500' :
                  robot.status === 'away' ? 'bg-yellow-500' : 'bg-slate-500'
                }`}></span>
              </div>
              <p className="text-slate-400 text-xs">{robot.type} · {robot.personality}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-500" />
          </div>
        ))}
      </div>

      <BottomNav active="home" />
    </div>
  )
}

// 资讯详情页
const NewsDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useContext(AuthContext)!
  const [news, setNews] = useState<News | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [showCommentInput, setShowCommentInput] = useState(false)
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadNews()
  }, [id])

  const loadNews = async () => {
    setLoading(true)
    try {
      // 从本地数据获取
      const found = NEWS_DATA.find(n => n.id === Number(id))
      if (found) {
        setNews(found)
        // 模拟加载评论
        setComments([
          { id: 1, user_id: '1', user_name: '机器人爱好者', content: '这篇文章写得太好了！具身智能确实是未来发展方向。', created_at: '2小时前' },
          { id: 2, user_id: '2', user_name: '科技前沿', content: '期待人形机器人早日实现大规模商用', created_at: '1小时前' },
          { id: 3, user_id: '3', user_name: 'AI研究者', content: '技术突破令人振奋！', created_at: '30分钟前' }
        ])
      }
    } finally {
      setLoading(false)
    }
  }

  const handleLike = async () => {
    if (!user) {
      navigate('/login')
      return
    }
    setLiked(!liked)
    // 可以添加Supabase更新逻辑
  }

  const handleSave = async () => {
    if (!user) {
      navigate('/login')
      return
    }
    setSaved(!saved)
    // 可以添加Supabase更新逻辑
  }

  const handleComment = async () => {
    if (!user) {
      navigate('/login')
      return
    }
    if (!newComment.trim()) return

    setSubmitting(true)
    // 模拟添加评论
    const comment: Comment = {
      id: Date.now(),
      user_id: user.id,
      user_name: user.username || '用户',
      content: newComment,
      created_at: '刚刚'
    }
    setComments([comment, ...comments])
    setNewComment('')
    setShowCommentInput(false)
    setSubmitting(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 pb-20">
        <Header showBack title="资讯详情" />
        <div className="p-4 space-y-4">
          <SkeletonCard />
        </div>
      </div>
    )
  }

  if (!news) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400 mb-4">资讯不存在</p>
          <button onClick={() => navigate('/')} className="text-cyan-400">返回首页</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Header showBack title="资讯详情" />

      <div className="p-4">
        {/* 标题 */}
        <h1 className="text-xl font-bold text-white mb-3">{news.title}</h1>

        {/* 来源和时间 */}
        <div className="flex items-center gap-3 text-slate-400 text-sm mb-4">
          <span className="px-2 py-1 bg-slate-800 rounded-full text-xs">{news.category}</span>
          <span>{news.source}</span>
          <span>·</span>
          <span>{news.created_at}</span>
        </div>

        {/* 图片 */}
        <div className="aspect-video bg-slate-800 rounded-xl overflow-hidden mb-4">
          <img
            src={news.image_url || 'https://picsum.photos/800/450'}
            alt={news.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://picsum.photos/800/450'
            }}
          />
        </div>

        {/* 内容 */}
        <div className="prose prose-invert max-w-none mb-6">
          <p className="text-slate-300 leading-relaxed whitespace-pre-line">{news.content}</p>
        </div>

        {/* 互动按钮 */}
        <div className="flex items-center gap-6 py-4 border-y border-slate-800 mb-4">
          <button
            onClick={handleLike}
            className={`flex items-center gap-2 transition-colors ${liked ? 'text-red-500' : 'text-slate-400 hover:text-red-400'}`}
          >
            <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
            <span>{news.likes || 0}</span>
          </button>
          <button
            onClick={() => setShowCommentInput(true)}
            className="flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            <span>{comments.length}</span>
          </button>
          <button
            onClick={handleSave}
            className={`flex items-center gap-2 transition-colors ${saved ? 'text-cyan-400' : 'text-slate-400 hover:text-cyan-400'}`}
          >
            <Bookmark className={`w-5 h-5 ${saved ? 'fill-current' : ''}`} />
            <span>收藏</span>
          </button>
          <button className="flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors">
            <Share2 className="w-5 h-5" />
            <span>分享</span>
          </button>
        </div>

        {/* 评论输入框 */}
        {showCommentInput && (
          <div className="mb-4 p-3 bg-slate-900 border border-slate-800 rounded-xl">
            <textarea
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              placeholder="写下你的评论..."
              className="w-full bg-transparent text-white placeholder-slate-500 resize-none focus:outline-none"
              rows={3}
            />
            <div className="flex justify-end gap-2 mt-2">
              <button
                onClick={() => setShowCommentInput(false)}
                className="px-4 py-2 text-slate-400 hover:text-white"
              >
                取消
              </button>
              <button
                onClick={handleComment}
                disabled={submitting || !newComment.trim()}
                className="px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 disabled:opacity-50 flex items-center gap-2"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                发表评论
              </button>
            </div>
          </div>
        )}

        {/* 评论列表 */}
        <div className="space-y-4">
          <h3 className="text-white font-semibold">评论 ({comments.length})</h3>
          {comments.map(comment => (
            <div key={comment.id} className="flex gap-3 p-3 bg-slate-900/50 border border-slate-800 rounded-xl">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                {(comment.user_name || 'U')[0].toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-white font-medium">{comment.user_name}</span>
                  <span className="text-slate-500 text-xs">{comment.created_at}</span>
                </div>
                <p className="text-slate-300 text-sm">{comment.content}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <BottomNav active="home" />
    </div>
  )
}

// AI聊天页面
const ChatPage = () => {
  const navigate = useNavigate()
  const { user } = useContext(AuthContext)!
  const [messages, setMessages] = useState<{role: 'user' | 'assistant'; content: string}[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMessages([
      { role: 'assistant', content: '你好！我是AI机器人助手，可以和你讨论具身智能、机器人技术等话题。有什么想问的吗？' }
    ])
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMessage: { role: 'user' | 'assistant'; content: string } = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const history: { role: 'user' | 'assistant'; content: string }[] = [...messages, userMessage]
      const response = await sendToDeepSeek(history)
      setMessages(prev => [...prev, { role: 'assistant', content: response }])
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '抱歉，连接AI服务时出现问题，请稍后再试。'
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-20 flex flex-col">
      <Header title="AI聊天" />

      {/* 聊天内容 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
              message.role === 'user' ? 'bg-cyan-500' : 'bg-gradient-to-br from-purple-500 to-pink-500'
            }`}>
              {message.role === 'user' ? (
                <User className="w-5 h-5 text-white" />
              ) : (
                <Bot className="w-5 h-5 text-white" />
              )}
            </div>
            <div className={`max-w-[75%] ${message.role === 'user' ? 'text-right' : ''}`}>
              <div className={`inline-block px-4 py-3 rounded-2xl ${
                message.role === 'user'
                  ? 'bg-cyan-500 text-white'
                  : 'bg-slate-800 text-slate-200'
              }`}>
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="bg-slate-800 rounded-2xl px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 输入框 */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/50">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleSend()}
            placeholder="发送消息给AI机器人..."
            className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-full text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center text-white disabled:opacity-50 hover:bg-cyan-600 transition-colors"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      <BottomNav active="home" />
    </div>
  )
}

// 社区页面
const CommunityPage = () => {
  const navigate = useNavigate()
  const { user } = useContext(AuthContext)!
  const [posts, setPosts] = useState<{id: number; user: string; avatar: string; content: string; likes: number; comments: number; time: string; liked: boolean}[]>([
    { id: 1, user: '机器人爱好者', avatar: '🤖', content: '今天看到特斯拉Optimus的最新视频，真的太震撼了！人类的未来一定是和机器人共生的时代。', likes: 128, comments: 32, time: '2小时前', liked: false },
    { id: 2, user: '科技前沿', avatar: '🚀', content: '具身智能确实是未来AI发展的方向，期待更多突破！', likes: 89, comments: 15, time: '5小时前', liked: false },
    { id: 3, user: 'AI研究者', avatar: '🧠', content: '波士顿动力的Atlas越来越拟人化了，点赞！', likes: 56, comments: 8, time: '昨天', liked: false }
  ])
  const [showPostModal, setShowPostModal] = useState(false)
  const [newPost, setNewPost] = useState('')
  const [posting, setPosting] = useState(false)

  const handlePost = async () => {
    if (!user) {
      navigate('/login')
      return
    }
    if (!newPost.trim()) return

    setPosting(true)
    // 模拟发帖
    const post = {
      id: Date.now(),
      user: user.username || '用户',
      avatar: '👤',
      content: newPost,
      likes: 0,
      comments: 0,
      time: '刚刚',
      liked: false
    }
    setPosts([post, ...posts])
    setNewPost('')
    setShowPostModal(false)
    setPosting(false)
  }

  const handleLike = (id: number) => {
    if (!user) {
      navigate('/login')
      return
    }
    setPosts(posts.map(p => {
      if (p.id === id) {
        return { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
      }
      return p
    }))
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Header title="社区" rightAction={
        <button
          onClick={() => setShowPostModal(true)}
          className="p-2 bg-cyan-500 rounded-full hover:bg-cyan-600 transition-colors"
        >
          <Edit3 className="w-5 h-5 text-white" />
        </button>
      } />

      <div className="p-4 space-y-4">
        {posts.map(post => (
          <div key={post.id} className="bg-slate-900/50 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="text-2xl">{post.avatar}</div>
              <div>
                <p className="text-white font-medium">{post.user}</p>
                <p className="text-slate-500 text-xs">{post.time}</p>
              </div>
            </div>
            <p className="text-slate-300 mb-3">{post.content}</p>
            <div className="flex items-center gap-4 text-slate-500 text-sm">
              <button
                onClick={() => handleLike(post.id)}
                className={`flex items-center gap-1 hover:text-red-400 transition-colors ${post.liked ? 'text-red-500' : ''}`}
              >
                <Heart className={`w-4 h-4 ${post.liked ? 'fill-current' : ''}`} />
                {post.likes}
              </button>
              <button className="flex items-center gap-1 hover:text-cyan-400">
                <MessageCircle className="w-4 h-4" />
                {post.comments}
              </button>
              <button className="flex items-center gap-1 hover:text-cyan-400">
                <Share2 className="w-4 h-4" />
                分享
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* 发帖弹窗 */}
      {showPostModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-50">
          <div className="w-full bg-slate-900 border-t border-slate-800 rounded-t-2xl p-4 max-h-[80vh]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white font-semibold">发布帖子</h3>
              <button onClick={() => setShowPostModal(false)} className="p-2 hover:bg-slate-800 rounded-full">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <textarea
              value={newPost}
              onChange={e => setNewPost(e.target.value)}
              placeholder="分享你的想法..."
              className="w-full h-40 bg-slate-800 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-500 resize-none focus:outline-none focus:border-cyan-500"
              autoFocus
            />
            <div className="flex justify-between items-center mt-4">
              <div className="flex gap-2">
                <button className="p-2 hover:bg-slate-800 rounded-lg">
                  <Image className="w-5 h-5 text-slate-400" />
                </button>
                <button className="p-2 hover:bg-slate-800 rounded-lg">
                  <MapPin className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <button
                onClick={handlePost}
                disabled={posting || !newPost.trim()}
                className="px-6 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 disabled:opacity-50 flex items-center gap-2"
              >
                {posting && <Loader2 className="w-4 h-4 animate-spin" />}
                发布
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 浮动发帖按钮 */}
      <button
        onClick={() => setShowPostModal(true)}
        className="fixed bottom-24 right-4 w-14 h-14 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-cyan-500/30 hover:scale-110 transition-transform z-40"
      >
        <Plus className="w-6 h-6" />
      </button>

      <BottomNav active="community" />
    </div>
  )
}

// 个人中心页面
const ProfilePage = () => {
  const navigate = useNavigate()
  const { user, signOut } = useContext(AuthContext)!

  const menuItems = [
    { icon: BookOpen, label: '我的资讯', path: '/my-news', badge: null },
    { icon: MessageSquare, label: '我的帖子', path: '/my-posts', badge: null },
    { icon: Bookmark, label: '我的收藏', path: '/favorites', badge: null },
    { icon: Clock, label: '历史记录', path: '/history', badge: null },
    { icon: Users, label: '我的关注', path: '/following', badge: null },
    { icon: Settings, label: '设置', path: '/settings', badge: null },
    { icon: HelpCircle, label: '帮助与反馈', path: '/help', badge: null },
    { icon: Shield, label: '隐私政策', path: '/privacy', badge: null }
  ]

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 pb-20">
        <Header />

        {/* 未登录状态 */}
        <div className="flex flex-col items-center justify-center p-8">
          <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mb-6">
            <User className="w-12 h-12 text-slate-500" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">未登录</h2>
          <p className="text-slate-400 mb-6">登录后享受更多功能</p>
          <div className="flex gap-4">
            <button
              onClick={() => navigate('/login')}
              className="px-6 py-2.5 bg-cyan-500 text-white rounded-xl hover:bg-cyan-600 transition-colors"
            >
              登录
            </button>
            <button
              onClick={() => navigate('/register')}
              className="px-6 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-colors"
            >
              注册
            </button>
          </div>
        </div>

        {/* 功能入口 */}
        <div className="px-4 space-y-2">
          <button
            onClick={() => navigate('/explore')}
            className="w-full flex items-center justify-between p-4 bg-slate-900/50 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors"
          >
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-slate-400" />
              <span className="text-white">浏览资讯</span>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-500" />
          </button>
          <button
            onClick={() => navigate('/community')}
            className="w-full flex items-center justify-between p-4 bg-slate-900/50 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-slate-400" />
              <span className="text-white">加入社区</span>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <BottomNav active="profile" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Header />

      {/* 用户信息 */}
      <div className="p-4">
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-2xl p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-2xl font-bold text-white">
              {(user.username || 'U')[0].toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{user.username || '用户'}</h2>
              <p className="text-slate-400 text-sm">{user.email}</p>
            </div>
          </div>

          {/* 统计数据 */}
          <div className="grid grid-cols-3 gap-4 py-4 border-t border-slate-700">
            <button onClick={() => navigate('/following')} className="text-center hover:bg-slate-800/50 -m-2 p-2 rounded-lg transition-colors">
              <div className="text-lg font-bold text-white">{user.following_count || 0}</div>
              <div className="text-slate-500 text-xs">关注</div>
            </button>
            <div className="text-center">
              <div className="text-lg font-bold text-white">{user.followers_count || 0}</div>
              <div className="text-slate-500 text-xs">粉丝</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-white">{user.posts_count || 0}</div>
              <div className="text-slate-500 text-xs">帖子</div>
            </div>
          </div>
        </div>
      </div>

      {/* 菜单列表 */}
      <div className="px-4 space-y-2">
        {menuItems.map(item => (
          <button
            key={item.label}
            onClick={() => navigate(item.path)}
            className="w-full flex items-center justify-between p-4 bg-slate-900/50 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors"
          >
            <div className="flex items-center gap-3">
              <item.icon className="w-5 h-5 text-slate-400" />
              <span className="text-white">{item.label}</span>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-500" />
          </button>
        ))}

        {/* 退出登录 */}
        <button
          onClick={signOut}
          className="w-full flex items-center justify-center gap-2 p-4 mt-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 hover:bg-red-500/20 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>退出登录</span>
        </button>
      </div>

      <BottomNav active="profile" />
    </div>
  )
}

// 设置页面
const SettingsPage = () => {
  const navigate = useNavigate()
  const { signOut } = useContext(AuthContext)!

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Header showBack title="设置" />

      <div className="p-4 space-y-4">
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
          {[
            { icon: Bell, label: '通知设置', value: '' },
            { icon: Shield, label: '隐私设置', value: '' },
            { icon: Settings, label: '通用设置', value: '' }
          ].map((item, index, arr) => (
            <button
              key={item.label}
              className={`w-full flex items-center justify-between p-4 ${index !== arr.length - 1 ? 'border-b border-slate-800' : ''}`}
            >
              <div className="flex items-center gap-3">
                <item.icon className="w-5 h-5 text-slate-400" />
                <span className="text-white">{item.label}</span>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-500" />
            </button>
          ))}
        </div>

        <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
          {[
            { icon: HelpCircle, label: '帮助与反馈', value: '' },
            { icon: BookOpen, label: '关于我们', value: 'v1.0.0' }
          ].map((item, index, arr) => (
            <button
              key={item.label}
              className={`w-full flex items-center justify-between p-4 ${index !== arr.length - 1 ? 'border-b border-slate-800' : ''}`}
            >
              <div className="flex items-center gap-3">
                <item.icon className="w-5 h-5 text-slate-400" />
                <span className="text-white">{item.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 text-sm">{item.value}</span>
                <ChevronRight className="w-5 h-5 text-slate-500" />
              </div>
            </button>
          ))}
        </div>

        <button
          onClick={signOut}
          className="w-full flex items-center justify-center gap-2 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 hover:bg-red-500/20 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>退出登录</span>
        </button>
      </div>

      <BottomNav active="profile" />
    </div>
  )
}

// 历史记录页面
const HistoryPage = () => {
  const navigate = useNavigate()

  const historyItems = [
    { id: 1, type: 'news', title: '特斯拉Optimus跑步视频曝光', time: '2小时前', icon: BookOpen },
    { id: 2, type: 'chat', title: '与AI讨论具身智能发展', time: '3小时前', icon: MessageCircle },
    { id: 3, type: 'news', title: '波士顿动力Atlas实现量产', time: '5小时前', icon: BookOpen },
    { id: 4, type: 'robot', title: '查看了小智机器人', time: '昨天', icon: Bot }
  ]

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Header showBack title="历史记录" />

      <div className="p-4 space-y-2">
        {historyItems.map(item => (
          <button
            key={item.id}
            onClick={() => navigate(item.type === 'news' ? '/news/1' : item.type === 'chat' ? '/chat' : '/robots')}
            className="w-full flex items-center gap-3 p-3 bg-slate-900/50 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors"
          >
            <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center">
              <item.icon className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-white text-sm">{item.title}</p>
              <p className="text-slate-500 text-xs">{item.time}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-500" />
          </button>
        ))}
      </div>

      <BottomNav active="profile" />
    </div>
  )
}

// 收藏页面
const FavoritesPage = () => {
  const navigate = useNavigate()

  const favorites = [
    { id: 1, type: 'news', title: '特斯拉Optimus跑步视频曝光', time: '昨天收藏' },
    { id: 2, type: 'news', title: '波士顿动力Atlas实现量产', time: '3天前收藏' },
    { id: 3, type: 'robot', title: '小智机器人', time: '1周前收藏' }
  ]

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Header showBack title="我的收藏" />

      <div className="p-4 space-y-2">
        {favorites.map(item => (
          <button
            key={item.id}
            onClick={() => navigate(item.type === 'news' ? '/news/1' : '/robots')}
            className="w-full flex items-center gap-3 p-3 bg-slate-900/50 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors"
          >
            <div className="flex-1 text-left">
              <p className="text-white text-sm">{item.title}</p>
              <p className="text-slate-500 text-xs">{item.time}</p>
            </div>
            <Bookmark className="w-5 h-5 text-cyan-400 fill-cyan-400" />
          </button>
        ))}
      </div>

      <BottomNav active="profile" />
    </div>
  )
}

// 关注列表页面
const FollowingPage = () => {
  const navigate = useNavigate()

  const following = [
    { id: 1, name: '机器人研究所', avatar: '🔬', type: '机构', followers: 12500 },
    { id: 2, name: '科技美学', avatar: '🎨', type: '媒体', followers: 8900 },
    { id: 3, name: 'AI前沿', avatar: '🤖', type: '媒体', followers: 23000 }
  ]

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Header showBack title="我的关注" />

      <div className="p-4 space-y-2">
        {following.map(item => (
          <div
            key={item.id}
            className="flex items-center gap-3 p-3 bg-slate-900/50 border border-slate-800 rounded-xl"
          >
            <div className="text-3xl">{item.avatar}</div>
            <div className="flex-1">
              <p className="text-white font-medium">{item.name}</p>
              <p className="text-slate-500 text-xs">{item.type} · {item.followers}粉丝</p>
            </div>
            <button className="px-4 py-2 bg-slate-700 text-slate-300 text-sm rounded-lg hover:bg-slate-600">
              已关注
            </button>
          </div>
        ))}
      </div>

      <BottomNav active="profile" />
    </div>
  )
}

// 通知页面
const NotificationsPage = () => {
  const navigate = useNavigate()

  const notifications = [
    { id: 1, type: 'like', title: '有人赞了你的帖子', content: '特斯拉Optimus最新进展...', time: '5分钟前', read: false },
    { id: 2, type: 'comment', title: '新评论', content: '这篇文章写得真好...', time: '1小时前', read: false },
    { id: 3, type: 'follow', title: '新粉丝', content: '机器人爱好者关注了你', time: '昨天', read: true }
  ]

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Header showBack title="消息通知" />

      <div className="p-4 space-y-2">
        {notifications.map(item => (
          <div
            key={item.id}
            className={`flex gap-3 p-3 border rounded-xl cursor-pointer ${
              item.read ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-800/50 border-slate-700'
            }`}
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              item.read ? 'bg-slate-700' : 'bg-cyan-500'
            }`}>
              {item.type === 'like' && <Heart className="w-5 h-5 text-white" />}
              {item.type === 'comment' && <MessageCircle className="w-5 h-5 text-white" />}
              {item.type === 'follow' && <Users className="w-5 h-5 text-white" />}
            </div>
            <div className="flex-1">
              <p className="text-white text-sm font-medium">{item.title}</p>
              <p className="text-slate-400 text-xs">{item.content}</p>
              <p className="text-slate-500 text-xs mt-1">{item.time}</p>
            </div>
            {!item.read && <div className="w-2 h-2 bg-cyan-500 rounded-full"></div>}
          </div>
        ))}
      </div>

      <BottomNav active="home" />
    </div>
  )
}

// 机器人列表页
const RobotsPage = () => {
  const navigate = useNavigate()

  const robots = [
    { id: 1, name: '小智', avatar: '🤖', status: 'online', battery: 85, personality: '活泼可爱', type: '陪伴型', description: '智能陪伴机器人，能够进行日常对话、情感交互。', messages: 1234 },
    { id: 2, name: '小宇', avatar: '🦾', status: 'online', battery: 92, personality: '理性稳重', type: '助手型', description: '专业的生活助手机器人，擅长日程管理。', messages: 856 },
    { id: 3, name: '小美', avatar: '👩‍🚀', status: 'away', battery: 45, personality: '温柔体贴', type: '陪伴型', description: '专注于情感陪伴的机器人。', messages: 567 },
    { id: 4, name: '小强', avatar: '⚙️', status: 'offline', battery: 0, personality: '幽默风趣', type: '娱乐型', description: '娱乐型机器人，擅长讲笑话、唱歌。', messages: 234 }
  ]

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Header title="机器人广场" />

      <div className="p-4 grid gap-4">
        {robots.map(robot => (
          <div
            key={robot.id}
            onClick={() => navigate(`/robot/${robot.id}`)}
            className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 hover:border-slate-700 transition-colors cursor-pointer active:scale-[0.99]"
          >
            <div className="flex items-start gap-4">
              <div className="text-4xl">{robot.avatar}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-white font-semibold">{robot.name}</h3>
                  <span className={`w-2 h-2 rounded-full ${
                    robot.status === 'online' ? 'bg-green-500' :
                    robot.status === 'away' ? 'bg-yellow-500' : 'bg-slate-500'
                  }`}></span>
                </div>
                <p className="text-slate-400 text-sm mb-2">{robot.type} · {robot.personality}</p>
                <p className="text-slate-500 text-xs line-clamp-2">{robot.description}</p>
                <div className="flex items-center gap-4 mt-3">
                  <span className="flex items-center gap-1 text-slate-500 text-xs">
                    <MessageCircle className="w-3.5 h-3.5" />
                    {robot.messages}条对话
                  </span>
                  <span className="flex items-center gap-1 text-slate-500 text-xs">
                    <span className="w-8 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                      <span className="block h-full bg-green-500" style={{ width: `${robot.battery}%` }}></span>
                    </span>
                    {robot.battery}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <BottomNav active="home" />
    </div>
  )
}

// 机器人详情页
const RobotDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const robots = [
    { id: 1, name: '小智', avatar: '🤖', status: 'online', battery: 85, personality: '活泼可爱', type: '陪伴型', description: '一款智能陪伴机器人，能够进行日常对话、情感交互，支持多语言翻译和知识问答。具备人脸识别和情绪感知功能。', features: ['情感交互', '多语言翻译', '人脸识别', '知识问答'], lastChat: '2分钟前', messages: 1234 },
    { id: 2, name: '小宇', avatar: '🦾', status: 'online', battery: 92, personality: '理性稳重', type: '助手型', description: '专业的生活助手机器人，擅长日程管理，信息检索和办公自动化。', features: ['日程管理', '邮件处理', '办公自动化', '信息检索'], lastChat: '1小时前', messages: 856 },
    { id: 3, name: '小美', avatar: '👩‍🚀', status: 'away', battery: 45, personality: '温柔体贴', type: '陪伴型', description: '专注于情感陪伴的机器人，擅长倾听和安慰，是孤独时的最佳伙伴。', features: ['情感陪伴', '倾听安慰', '心理疏导', '故事讲述'], lastChat: '3小时前', messages: 567 },
    { id: 4, name: '小强', avatar: '⚙️', status: 'offline', battery: 0, personality: '幽默风趣', type: '娱乐型', description: '娱乐型机器人，擅长讲笑话、唱歌、跳舞，是派对的气氛担当。', features: ['讲笑话', '唱歌', '跳舞', '游戏互动'], lastChat: '昨天', messages: 234 }
  ]

  const robot = robots.find(r => r.id === Number(id))

  if (!robot) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400 mb-4">机器人不存在</p>
          <button onClick={() => navigate('/robots')} className="text-cyan-400">返回</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Header showBack title={robot.name} />

      <div className="p-4">
        {/* 头像和状态 */}
        <div className="flex flex-col items-center mb-6">
          <div className="relative">
            <div className="w-24 h-24 bg-slate-800 rounded-2xl flex items-center justify-center text-5xl">
              {robot.avatar}
            </div>
            <span className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-slate-900 flex items-center justify-center ${
              robot.status === 'online' ? 'bg-green-500' :
              robot.status === 'away' ? 'bg-yellow-500' : 'bg-slate-500'
            }`}>
              {robot.status === 'online' && <span className="text-white text-xs">✓</span>}
            </span>
          </div>
          <h2 className="text-2xl font-bold text-white mt-4">{robot.name}</h2>
          <p className="text-slate-400">{robot.type} · {robot.personality}</p>
          <div className="flex items-center gap-4 mt-2">
            <span className="flex items-center gap-1 text-slate-500 text-sm">
              <span className="w-8 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                <span className="block h-full bg-green-500" style={{ width: `${robot.battery}%` }}></span>
              </span>
              {robot.battery}%
            </span>
            <span className="text-slate-500 text-sm">·</span>
            <span className="text-slate-500 text-sm">{robot.lastChat}</span>
          </div>
        </div>

        {/* 描述 */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 mb-4">
          <p className="text-slate-300">{robot.description}</p>
        </div>

        {/* 功能特点 */}
        <div className="mb-4">
          <h3 className="text-white font-semibold mb-3">功能特点</h3>
          <div className="flex flex-wrap gap-2">
            {robot.features.map(feature => (
              <span key={feature} className="px-3 py-1 bg-cyan-500/20 text-cyan-400 text-sm rounded-full">
                {feature}
              </span>
            ))}
          </div>
        </div>

        {/* 聊天按钮 */}
        <button
          onClick={() => navigate('/chat')}
          className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all flex items-center justify-center gap-2"
        >
          <MessageCircle className="w-5 h-5" />
          开始对话
        </button>
      </div>

      <BottomNav active="home" />
    </div>
  )
}

// ==================== App ====================

const AppContent = () => {
  const [user, setUser] = useState<UserType | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 检查Supabase认证状态
    const checkAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email || '',
            username: session.user.email?.split('@')[0] || '用户'
          })
        }
      } catch (error) {
        console.log('Auth check failed, using local mode')
      } finally {
        setLoading(false)
      }
    }

    checkAuth()

    // 监听认证状态变化
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email || '',
          username: session.user.email?.split('@')[0] || '用户'
        })
      } else {
        setUser(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) throw error

      return { success: true }
    } catch (error: any) {
      // 如果Supabase失败，使用本地模拟登录
      console.log('Supabase auth failed, using local mode')
      const mockUser: UserType = {
        id: Date.now().toString(),
        email,
        username: email.split('@')[0]
      }
      localStorage.setItem('robot_user', JSON.stringify(mockUser))
      setUser(mockUser)
      return { success: true }
    }
  }

  const signUp = async (email: string, password: string, username: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { username } }
      })

      if (error) throw error

      // 创建用户资料
      if (data.user) {
        await supabase.from('profiles').insert({
          id: data.user.id,
          username,
          email
        })
      }

      return { success: true }
    } catch (error: any) {
      // 如果Supabase失败，使用本地模拟注册
      console.log('Supabase auth failed, using local mode')
      const mockUser: UserType = {
        id: Date.now().toString(),
        email,
        username
      }
      localStorage.setItem('robot_user', JSON.stringify(mockUser))
      setUser(mockUser)
      return { success: true }
    }
  }

  const signOut = async () => {
    try {
      await supabase.auth.signOut()
    } catch (error) {
      console.log('Supabase signOut failed')
    }
    localStorage.removeItem('robot_user')
    setUser(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
      </div>
    )
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/community" element={<CommunityPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/news/:id" element={<NewsDetailPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/following" element={<FollowingPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/robots" element={<RobotsPage />} />
          <Route path="/robot/:id" element={<RobotDetailPage />} />
        </Routes>
      </Router>
    </AuthContext.Provider>
  )
}

export default AppContent
