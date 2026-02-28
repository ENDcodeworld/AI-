// DeepSeek API配置
const DEEPSEEK_API_KEY = 'sk-ce51bb6af16149c0b86f054cca4d8931';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';

// 发送消息到DeepSeek API
export async function sendToDeepSeek(messages: { role: 'user' | 'assistant'; content: string }[]): Promise<string> {
  try {
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: messages,
        temperature: 0.7,
        max_tokens: 2048
      })
    });

    if (!response.ok) {
      throw new Error(`API请求失败: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || '抱歉，我现在无法回答您的问题。';
  } catch (error) {
    console.error('DeepSeek API错误:', error);
    return '抱歉，连接AI服务时出现问题，请稍后再试。';
  }
}

// 机器人回复模板
export function getRobotGreeting(): string {
  const greetings = [
    '你好！我是AI机器人助手，有什么可以帮助你的吗？',
    '嗨！很高兴见到你，我可以和你聊关于机器人和科技的话题。',
    '你好！有什么关于具身智能或人形机器人的问题想问吗？',
    '欢迎！我是一个专注于机器人领域的AI助手，有什么想了解的？'
  ];
  return greetings[Math.floor(Math.random() * greetings.length)];
}

export function getRobotIntroduction(): string {
  return `我是AI机器人助手，专注于具身智能和人形机器人领域。我可以和你讨论：

• 特斯拉Optimus的最新进展
• 波士顿动力Atlas的技术突破
• 宇树、智元、Figure AI等公司的动态
• 具身智能技术的发展趋势
• 人形机器人的商业化前景

有什么感兴趣的话题吗？`;
}
