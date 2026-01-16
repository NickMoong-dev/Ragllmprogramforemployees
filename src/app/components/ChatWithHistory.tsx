import { useState, useEffect } from 'react';
import { Send, Paperclip, Sparkles, User, Bot, Plus, Trash2, MessageSquare, Clock, Search, Copy, Share2, ThumbsUp, ThumbsDown, Bookmark, Check } from 'lucide-react';
import { toast } from 'sonner';
import { generateOllamaResponse, mapMessagesToOllama, defaultOllamaConfig, OllamaConfig } from '../utils/ollama';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  sources?: string[];
}

interface Conversation {
  id: string;
  title: string;
  preview: string;
  timestamp: Date;
  messages: Message[];
}

export default function ChatWithHistory() {
  const [input, setInput] = useState('');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [currentMessages, setCurrentMessages] = useState<Message[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isHistoryOpen, setIsHistoryOpen] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [likedMessages, setLikedMessages] = useState<Set<string>>(new Set());
  const [dislikedMessages, setDislikedMessages] = useState<Set<string>>(new Set());

  useEffect(() => {
    // 로컬 스토리지에서 대화 이력 로드
    const savedConversations = localStorage.getItem('nps_conversations');
    if (savedConversations) {
      const parsed = JSON.parse(savedConversations);
      const conversationsWithDates = parsed.map((conv: any) => ({
        ...conv,
        timestamp: new Date(conv.timestamp),
        messages: conv.messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }))
      }));
      setConversations(conversationsWithDates);
    } else {
      // 샘플 대화 이력
      const sampleConversations: Conversation[] = [
        {
          id: '1',
          title: '노령연금 수급 연령',
          preview: '노령연금 수급개시 연령은?',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
          messages: [
            {
              id: 'm1',
              text: '노령연금 수급개시 연령은?',
              sender: 'user',
              timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
            },
            {
              id: 'm2',
              text: '노령연금은 출생연도별로 수급개시 연령이 다릅니다.\n\n• 1953년생 이전: 60세\n• 1957년생: 61세\n• 1961년생: 62세\n• 1965년생: 63세\n• 1969년생 이후: 65세\n\n가입기간이 10년 이상이어야 수급 가능합니다.',
              sender: 'ai',
              timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000 + 3000),
              sources: ['국민연금법 제61조']
            }
          ]
        },
        {
          id: '2',
          title: '장애연금 등급 기준',
          preview: '장애연금 등급 판정 기준은?',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
          messages: [
            {
              id: 'm3',
              text: '장애연금 등급 판정 기준은?',
              sender: 'user',
              timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000)
            },
            {
              id: 'm4',
              text: '장애연금은 1급부터 4급까지 구분됩니다.\n\n• 1급: 완전 폐질 상태\n• 2급: 노동능력 현저한 상실\n• 3급: 노동능력 일부 상실\n• 4급: 경미한 신체 장애\n\n의학적 기준은 국민연금법 시행령 별표에서 상세히 규정하고 있습니다.',
              sender: 'ai',
              timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000 + 5000),
              sources: ['국민연금법 제67조', '국민연금법 시행령 별표3']
            }
          ]
        },
        {
          id: '3',
          title: '유족연금 수급권자',
          preview: '유족연금 수급권자는 누구인가요?',
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          messages: [
            {
              id: 'm5',
              text: '유족연금 수급권자는 누구인가요?',
              sender: 'user',
              timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
            },
            {
              id: 'm6',
              text: '유족연금 수급권자는 다음 순위로 정해집니다.\n\n1순위: 배우자 및 자녀\n2순위: 부모\n3순위: 손자녀\n4순위: 조부모\n\n단, 배우자는 연령 및 소득 요건을 충족해야 하며, 자녀는 만 25세 미만이어야 합니다.',
              sender: 'ai',
              timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 4000),
              sources: ['국민연금법 제73조', '국민연금법 제74조']
            }
          ]
        }
      ];
      setConversations(sampleConversations);
      localStorage.setItem('nps_conversations', JSON.stringify(sampleConversations));
    }
  }, []);

  useEffect(() => {
    if (currentMessages.length > 0) {
      const lastMessage = currentMessages[currentMessages.length - 1];
      if (lastMessage.sender === 'ai' && !lastMessage.sources) {
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
        }, 2000);
      }
    }
  }, [currentMessages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date()
    };

    const newMessages = [...currentMessages, userMessage];
    setCurrentMessages(newMessages);
    setInput('');

    // 현재 대화 업데이트 또는 새 대화 생성
    if (currentConversationId) {
      updateCurrentConversation(newMessages, input);
    } else {
      createNewConversation(newMessages, input);
    }

    // Load AI Config
    let config: OllamaConfig = defaultOllamaConfig;
    const savedConfig = localStorage.getItem('nps_ai_config');
    if (savedConfig) {
        try {
            config = JSON.parse(savedConfig);
        } catch (e) {
            console.error(e);
        }
    }

    if (config.provider === 'ollama') {
        setIsTyping(true);
        try {
            const ollamaMessages = mapMessagesToOllama(newMessages);
            const responseText = await generateOllamaResponse(config, ollamaMessages);

             const aiMessage: Message = {
                id: Date.now().toString(),
                text: responseText,
                sender: 'ai',
                timestamp: new Date(),
                // sources: [] // Ollama usually doesn't provide sources unless RAG is implemented on top.
            };
            const updatedMessages = [...newMessages, aiMessage];
            setCurrentMessages(updatedMessages);
            updateCurrentConversation(updatedMessages, aiMessage.text);

        } catch (error) {
            console.error(error);
            toast.error('Ollama 응답 생성 실패. 설정을 확인하세요.');
            const errorMessage: Message = {
                id: Date.now().toString(),
                text: '오류가 발생했습니다. Ollama 연결을 확인해주세요. (Settings > AI Model)',
                sender: 'ai',
                timestamp: new Date()
            };
            const updatedMessages = [...newMessages, errorMessage];
            setCurrentMessages(updatedMessages);
        } finally {
            setIsTyping(false);
        }
    } else {
        // AI 응답 시뮬레이션
        setTimeout(() => {
          const aiMessage: Message = {
            id: Date.now().toString(),
            text: 'AI 응답 예시입니다.',
            sender: 'ai',
            timestamp: new Date(),
            sources: ['국민연금법 제61조']
          };
          const updatedMessages = [...newMessages, aiMessage];
          setCurrentMessages(updatedMessages);
          updateCurrentConversation(updatedMessages, aiMessage.text);
        }, 2000);
    }
  };

  const createNewConversation = (messages: Message[], firstMessage: string) => {
    const newConv: Conversation = {
      id: Date.now().toString(),
      title: firstMessage.slice(0, 30) + (firstMessage.length > 30 ? '...' : ''),
      preview: firstMessage,
      timestamp: new Date(),
      messages: messages
    };
    const updated = [newConv, ...conversations];
    setConversations(updated);
    setCurrentConversationId(newConv.id);
    localStorage.setItem('nps_conversations', JSON.stringify(updated));
  };

  const updateCurrentConversation = (messages: Message[], latestMessage: string) => {
    const updated = conversations.map(conv => {
      if (conv.id === currentConversationId) {
        return {
          ...conv,
          messages: messages,
          preview: latestMessage,
          timestamp: new Date()
        };
      }
      return conv;
    });
    setConversations(updated);
    localStorage.setItem('nps_conversations', JSON.stringify(updated));
  };

  const handleNewChat = () => {
    setCurrentConversationId(null);
    setCurrentMessages([]);
  };

  const handleNewConversation = () => {
    setCurrentConversationId(null);
    setCurrentMessages([]);
  };

  const handleSelectConversation = (conv: Conversation) => {
    setCurrentConversationId(conv.id);
    setCurrentMessages(conv.messages);
  };

  const handleDeleteConversation = (convId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = conversations.filter(c => c.id !== convId);
    setConversations(updated);
    localStorage.setItem('nps_conversations', JSON.stringify(updated));
    if (currentConversationId === convId) {
      handleNewChat();
    }
  };

  const filteredConversations = conversations.filter(conv =>
    conv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.preview.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return '방금 전';
    if (diffMins < 60) return `${diffMins}분 전`;
    if (diffHours < 24) return `${diffHours}시간 전`;
    if (diffDays < 7) return `${diffDays}일 전`;
    return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
  };

  const handleCopy = async (id: string) => {
    const message = currentMessages.find(msg => msg.id === id);
    if (!message) return;

    try {
      // 방법 1: 최신 Clipboard API 시도
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(message.text);
        setCopiedId(id);
        toast.success('메시지가 복사되었습니다.');
        setTimeout(() => setCopiedId(null), 2000);
        return;
      }
    } catch (err) {
      console.log('Clipboard API failed, trying fallback...');
    }

    // 방법 2: Fallback - execCommand 사용
    try {
      const textArea = document.createElement('textarea');
      textArea.value = message.text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      
      if (successful) {
        setCopiedId(id);
        toast.success('메시지가 복사되었습니다.');
        setTimeout(() => setCopiedId(null), 2000);
      } else {
        toast.error('복사에 실패했습니다. 텍스트를 직접 선택해서 복사해주세요.');
      }
    } catch (err) {
      toast.error('복사에 실패했습니다. 텍스트를 직접 선택해서 복사해주세요.');
    }
  };

  const handleLike = (id: string) => {
    const newSet = new Set(likedMessages);
    newSet.add(id);
    setLikedMessages(newSet);
    const dislikeSet = new Set(dislikedMessages);
    dislikeSet.delete(id);
    setDislikedMessages(dislikeSet);
  };

  const handleDislike = (id: string) => {
    const newSet = new Set(dislikedMessages);
    newSet.add(id);
    setDislikedMessages(newSet);
    const likeSet = new Set(likedMessages);
    likeSet.delete(id);
    setLikedMessages(likeSet);
  };

  return (
    <div className="flex-1 flex overflow-hidden" style={{ backgroundColor: '#f8f9fa' }}>
      {/* 대화 이력 사이드바 */}
      <div 
        className={`transition-all duration-300 ease-in-out bg-white border-r border-gray-200 flex flex-col flex-shrink-0 ${
          isHistoryOpen ? 'w-80' : 'w-0'
        } overflow-hidden`}
      >
        {/* 사이드바 헤더 */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">대화 이력</h2>
            <button
              onClick={handleNewConversation}
              className="p-2 rounded-lg text-white hover:opacity-90 transition-all"
              style={{ backgroundColor: 'var(--nps-blue)' }}
              title="새 대화"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 검색 */}
        <div className="p-3 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="대화 검색..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': 'var(--nps-blue)' } as any}
            />
          </div>
        </div>

        {/* 대화 목록 */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.length === 0 ? (
            <div className="p-6 text-center text-sm text-gray-500">
              {searchQuery ? '검색 결과가 없습니다' : '대화 이력이 없습니다'}
            </div>
          ) : (
            <div className="p-2">
              {filteredConversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => handleSelectConversation(conv)}
                  className={`group p-3 rounded-lg mb-2 cursor-pointer transition-all ${
                    currentConversationId === conv.id
                      ? 'bg-blue-50 border border-blue-200'
                      : 'hover:bg-gray-50 border border-transparent'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-medium text-sm text-gray-900 line-clamp-1 flex-1">
                      {conv.title}
                    </h3>
                    <button
                      onClick={(e) => handleDeleteConversation(conv.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 rounded transition-all flex-shrink-0"
                      title="삭제"
                    >
                      <Trash2 className="w-3 h-3 text-red-500" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-600 line-clamp-2 mb-2">{conv.preview}</p>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    <span>{formatTime(conv.timestamp)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 이력 토글 버튼 (사이드바가 닫혔을 때) */}
      {!isHistoryOpen && (
        <button
          onClick={() => setIsHistoryOpen(true)}
          className="fixed left-4 top-24 z-40 p-2 bg-white rounded-lg shadow-lg hover:shadow-xl transition-all border border-gray-200"
          title="대화 이력 열기"
        >
          <MessageSquare className="w-5 h-5" style={{ color: 'var(--nps-blue)' }} />
        </button>
      )}

      {/* 메인 채팅 영역 */}
      <div className="flex-1 flex flex-col">
        {/* 헤더 */}
        <header className="bg-white border-b border-gray-200 px-8 py-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="w-6 h-6" style={{ color: 'var(--nps-blue)' }} />
              <div>
                <h1 className="text-xl font-semibold" style={{ color: 'var(--nps-blue)' }}>
                  {currentConversationId 
                    ? conversations.find(c => c.id === currentConversationId)?.title 
                    : 'Chat NPS'}
                </h1>
                <p className="text-gray-600 text-sm mt-1">
                  {currentConversationId
                    ? '이전 대화를 계속하고 있습니다'
                    : '국민연금공단 업무 지원 AI'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsHistoryOpen(!isHistoryOpen)}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-gray-300 hover:bg-gray-50"
                title="대화 이력 토글"
              >
                <MessageSquare className="w-4 h-4 inline mr-2" />
                대화 이력
              </button>
              <button
                onClick={handleNewConversation}
                className="px-4 py-2 rounded-lg text-white text-sm font-medium transition-all hover:opacity-90"
                style={{ backgroundColor: 'var(--nps-blue)' }}
              >
                <Plus className="w-4 h-4 inline mr-2" />
                새 대화 시작
              </button>
            </div>
          </div>
        </header>

        {/* 메시지 영역 */}
        <div className="flex-1 overflow-y-auto p-8">
          {currentMessages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center max-w-2xl">
                <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(0, 136, 204, 0.1)' }}>
                  <Sparkles className="w-10 h-10" style={{ color: 'var(--nps-blue)' }} />
                </div>
                <h2 className="text-2xl font-semibold mb-3" style={{ color: 'var(--nps-blue)' }}>
                  무엇을 도와드릴까요?
                </h2>
                <p className="text-gray-600 mb-8">
                  국민연금 관련 업무를 지원하는 AI 챗봇입니다.<br />
                  궁금한 점을 자유롭게 질문해주세요.
                </p>
                <div className="grid grid-cols-2 gap-4 max-w-xl mx-auto">
                  {[
                    { text: '노령연금 수급 조건은?', color: '#0088CC', bgColor: 'rgba(0, 136, 204, 0.1)', icon: '💰' },
                    { text: '장애연금 신청 방법은?', color: '#00C73C', bgColor: 'rgba(0, 199, 60, 0.1)', icon: '📋' },
                    { text: '유족연금 수급권자는?', color: '#FF5900', bgColor: 'rgba(255, 89, 0, 0.1)', icon: '👨‍👩‍👧‍👦' },
                    { text: '조기노령연금 감액율은?', color: '#9B59B6', bgColor: 'rgba(155, 89, 182, 0.1)', icon: '📊' }
                  ].map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => setInput(item.text)}
                      className="group relative p-5 text-left rounded-xl border-2 transition-all duration-200 hover:shadow-lg hover:scale-105"
                      style={{ 
                        borderColor: item.color,
                        backgroundColor: item.bgColor
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0 shadow-sm"
                          style={{ backgroundColor: item.color }}
                        >
                          <span className="text-white">{item.icon}</span>
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-sm leading-relaxed" style={{ color: item.color }}>
                            {item.text}
                          </p>
                        </div>
                      </div>
                      <div 
                        className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ 
                          backgroundColor: item.color,
                          opacity: 0
                        }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto space-y-6">
              {currentMessages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-4 ${message.sender === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.sender === 'user' 
                      ? 'bg-gray-200' 
                      : 'bg-gradient-to-br from-blue-500 to-blue-600'
                  }`}>
                    {message.sender === 'user' ? (
                      <User className="w-5 h-5 text-gray-700" />
                    ) : (
                      <Bot className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <div className={`flex-1 ${message.sender === 'user' ? 'flex justify-end' : ''}`}>
                    <div className={`inline-block max-w-3xl ${
                      message.sender === 'user'
                        ? 'bg-blue-600 text-white rounded-2xl rounded-tr-sm'
                        : 'bg-white border border-gray-200 rounded-2xl rounded-tl-sm'
                    } px-5 py-3 shadow-sm`}>
                      <p className={`text-sm leading-relaxed whitespace-pre-line ${
                        message.sender === 'user' ? 'text-white' : 'text-gray-800'
                      }`}>
                        {message.text}
                      </p>
                      {message.sources && message.sources.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <div className="text-xs text-gray-600 mb-2 font-medium">📚 참조 출처:</div>
                          <div className="flex flex-wrap gap-2">
                            {message.sources.map((source, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center px-2 py-1 rounded text-xs"
                                style={{ backgroundColor: 'rgba(0, 136, 204, 0.1)', color: 'var(--nps-blue)' }}
                              >
                                {source}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-gray-500 px-2">
                      {message.timestamp ? new Date(message.timestamp).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) : ''}
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => handleCopy(message.id)}
                        className={`p-1 rounded-lg transition-colors ${
                          copiedId === message.id ? 'bg-gray-200' : 'hover:bg-gray-100'
                        }`}
                        title="복사"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleLike(message.id)}
                        className={`p-1 rounded-lg transition-colors ${
                          likedMessages.has(message.id) ? 'bg-blue-500 text-white' : 'hover:bg-gray-100'
                        }`}
                        title="좋아요"
                      >
                        <ThumbsUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDislike(message.id)}
                        className={`p-1 rounded-lg transition-colors ${
                          dislikedMessages.has(message.id) ? 'bg-red-500 text-white' : 'hover:bg-gray-100'
                        }`}
                        title="싫어요"
                      >
                        <ThumbsDown className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex gap-4 flex-row-reverse">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-blue-500 to-blue-600">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 flex justify-end">
                    <div className="inline-block max-w-3xl bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-5 py-3 shadow-sm">
                      <p className="text-sm leading-relaxed whitespace-pre-line text-gray-800">
                        AI가 응답 중입니다...
                      </p>
                    </div>
                    <div className="mt-1 text-xs text-gray-500 px-2">
                      {new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 입력 영역 */}
        <div className="border-t border-gray-200 p-6" style={{ backgroundColor: 'white', boxShadow: '0 -2px 10px rgba(0,0,0,0.05)' }}>
          <div className="max-w-4xl mx-auto">
            <div className="flex gap-3 items-end">
              <button className="p-3 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0">
                <Paperclip className="w-5 h-5 text-gray-600" />
              </button>
              <div className="flex-1 relative">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="메시지를 입력하세요..."
                  className="w-full px-5 py-4 border-2 rounded-2xl focus:outline-none focus:ring-0 resize-none text-base shadow-sm transition-all"
                  style={{ 
                    borderColor: input.trim() ? 'var(--nps-blue)' : '#D1D5DB',
                    backgroundColor: '#F9FAFB'
                  }}
                  rows={1}
                />
                <div className="absolute bottom-3 right-3 text-xs text-gray-400">
                  Shift+Enter로 줄바꿈
                </div>
              </div>
              <button
                onClick={handleSend}
                disabled={!input.trim()}
                className="p-4 rounded-2xl text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 shadow-md hover:shadow-lg flex-shrink-0"
                style={{ backgroundColor: 'var(--nps-blue)' }}
              >
                <Send className="w-6 h-6" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-3 text-center">
              💡 AI는 실수를 할 수 있습니다. 중요한 정보는 반드시 출처를 확인하세요.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}