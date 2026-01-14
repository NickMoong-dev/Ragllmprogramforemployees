import { useState } from 'react';
import { Send, Bell, Settings, FileText, Calculator, Briefcase, DollarSign, Users, BookOpen, AlertCircle, Copy, Share2, ThumbsUp, ThumbsDown, Check, Download, Bookmark } from 'lucide-react';
import npsLogo from 'figma:asset/a5e25275be377a3d9cbb0ef863718bcdd15ec9bb.png';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
}

interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (message: string) => void;
}

export default function ChatInterface({ messages, onSendMessage }: ChatInterfaceProps) {
  const [inputValue, setInputValue] = useState('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [feedbackGiven, setFeedbackGiven] = useState<{ [key: number]: 'up' | 'down' | null }>({});
  const [savedIndexes, setSavedIndexes] = useState<Set<number>>(new Set());

  const handleCopy = async (text: string, index: number) => {
    // Clipboard API 사용 가능 여부 체크
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
        return;
      } catch (err) {
        // 권한 에러면 fallback으로 진행
      }
    }
    
    // Fallback: execCommand 사용
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      
      if (successful) {
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
      }
    } catch (fallbackErr) {
      // 최종 실패 시에만 사용자에게 알림
      alert('복사에 실패했습니다. 텍스트를 직접 선택해서 복사해주세요.');
    }
  };

  const handleShare = async (text: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'CHAT NPS 답변',
          text: text,
        });
        return;
      } catch (err) {
        // 사용자가 취소한 경우는 무시
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        // 공유 실패시 복사로 대체
      }
    }
    
    // 공유 API 미지원 또는 실패시 복사 (fallback 포함)
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        alert('답변이 클립보드에 복사되었습니다.');
        return;
      } catch (err) {
        // 권한 에러면 fallback으로 진행
      }
    }
    
    // Fallback: execCommand 사용
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      
      if (successful) {
        alert('답변이 클립보드에 복사되었습니다.');
      } else {
        alert('복사에 실패했습니다.');
      }
    } catch (err) {
      alert('복사에 실패했습니다.');
    }
  };

  const handleFeedback = (index: number, type: 'up' | 'down') => {
    setFeedbackGiven(prev => ({
      ...prev,
      [index]: prev[index] === type ? null : type
    }));
  };

  const handleSaveConversation = (answerIndex: number) => {
    // 질문은 답변 바로 앞 메시지
    const questionIndex = answerIndex - 1;
    if (questionIndex < 0 || messages[questionIndex].role !== 'user') {
      alert('질문을 찾을 수 없습니다.');
      return;
    }

    const question = messages[questionIndex].content;
    const answer = messages[answerIndex].content;
    const sources = messages[answerIndex].sources;

    // localStorage에서 기존 저장 목록 가져오기
    const saved = localStorage.getItem('nps_saved_conversations');
    const savedList = saved ? JSON.parse(saved) : [];

    // 새 대화 추가
    const newConversation = {
      id: Date.now().toString(),
      question,
      answer,
      sources,
      savedAt: new Date().toISOString(),
      tags: [],
      isFavorite: false
    };

    savedList.unshift(newConversation);
    localStorage.setItem('nps_saved_conversations', JSON.stringify(savedList));

    // 저장된 인덱스 표시
    setSavedIndexes(prev => new Set(prev).add(answerIndex));

    // 2초 후 표시 제거
    setTimeout(() => {
      setSavedIndexes(prev => {
        const newSet = new Set(prev);
        newSet.delete(answerIndex);
        return newSet;
      });
    }, 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSendMessage(inputValue);
      setInputValue('');
    }
  };

  const quickActions = [
    { icon: FileText, label: '예상 연금액 계산', color: 'var(--nps-blue)' },
    { icon: Calculator, label: '가입 자격 확인', color: 'var(--nps-light-green)' },
    { icon: Briefcase, label: '운용률 업무 방법', color: 'var(--nps-orange)' },
    { icon: DollarSign, label: '노령연금 수급 조건', color: 'var(--nps-dark-green)' },
    { icon: Users, label: '법령해석과 안내', color: 'var(--nps-yellow)' },
  ];

  return (
    <div className="flex-1 flex">
      {/* 메인 채팅 영역 */}
      <div className="flex-1 flex flex-col">
        {/* 헤더 */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm">
          <div>
            <h1 className="text-lg font-semibold" style={{ color: 'var(--nps-blue)' }}>CHAT NPS</h1>
            <p className="text-xs text-gray-500">국민연금공단 AI 업무 지원 시스템</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--nps-orange)' }}></span>
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Settings className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </header>

        {/* 메인 컨텐츠 */}
        <main className="flex-1 overflow-y-auto p-6" style={{ backgroundColor: '#f8f9fa' }}>
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center max-w-4xl mx-auto">
              {/* 중앙 로고 및 환영 메시지 */}
              <div className="text-center mb-12">
                <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6" style={{ backgroundColor: 'var(--nps-blue)' }}>
                  <img src={npsLogo} alt="NPS" className="w-14 h-14 object-contain" />
                </div>
                <h1 className="text-3xl font-bold mb-3" style={{ color: 'var(--nps-blue)' }}>
                  안녕하세요, CHAT NPS입니다
                </h1>
                <p className="text-gray-600 text-lg mb-2">
                  국민연금공단 AI 업무 지원 시스템
                </p>
                <p className="text-gray-500">
                  연금과 관련된 질문을 하시면 공식 문서를 토대로 정확하게 답변해드립니다
                </p>
              </div>

              {/* 중앙 입력창 */}
              <div className="w-full max-w-3xl mb-12">
                <form onSubmit={handleSubmit} className="relative">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="연금 관련 질문을 입력하세요..."
                    className="w-full px-6 py-4 pr-14 border-2 border-gray-300 rounded-full focus:outline-none focus:border-blue-500 transition-all text-base shadow-lg"
                    style={{ '--tw-ring-color': 'var(--nps-blue)' } as any}
                  />
                  <button
                    type="submit"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-3 text-white rounded-full hover:opacity-90 transition-all"
                    style={{ backgroundColor: 'var(--nps-orange)' }}
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </div>

              {/* 자주 묻는 질문 카드 */}
              <div className="w-full max-w-4xl">
                <h3 className="text-base font-semibold mb-4 text-center text-gray-700">빠른 시작</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {quickActions.map((action, index) => {
                    const Icon = action.icon;
                    return (
                      <button
                        key={index}
                        onClick={() => onSendMessage(action.label)}
                        className="bg-white p-4 rounded-2xl shadow-sm hover:shadow-lg transition-all text-left border border-gray-100 hover:border-gray-200 group"
                      >
                        <div className="flex flex-col items-start gap-2">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform" style={{ backgroundColor: action.color }}>
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                          <span className="text-gray-800 text-sm font-medium">{action.label}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* 안내 메시지 */}
                <div className="mt-8 text-center">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm" style={{ backgroundColor: 'rgba(0, 24, 111, 0.05)', color: 'var(--nps-blue)' }}>
                    <AlertCircle className="w-4 h-4" />
                    <span>AI가 내부 문서를 검색하여 정확한 답변을 제공합니다</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-5xl mx-auto space-y-6">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`${message.role === 'user' ? 'flex justify-end' : ''}`}
                >
                  {message.role === 'user' ? (
                    <div className="flex gap-3 max-w-2xl">
                      <div className="flex-1 p-4 rounded-xl text-white" style={{ backgroundColor: 'var(--nps-blue)' }}>
                        <div className="whitespace-pre-line text-sm">{message.content}</div>
                      </div>
                      <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-base">👤</span>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                      <div className="flex gap-4 p-5">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'var(--nps-blue)' }}>
                          <img src={npsLogo} alt="NPS" className="w-6 h-6 object-contain" />
                        </div>
                        <div className="flex-1">
                          <div className="whitespace-pre-line text-gray-800 text-sm leading-relaxed">{message.content}</div>
                        </div>
                      </div>
                      {message.sources && message.sources.length > 0 && (
                        <div className="px-5 py-4 bg-gray-50 border-t border-gray-100">
                          <div className="flex items-start gap-2 text-xs text-gray-600 mb-2">
                            <BookOpen className="w-4 h-4 mt-0.5" style={{ color: 'var(--nps-blue)' }} />
                            <span className="font-semibold">참조 출처:</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {message.sources.map((source, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-medium"
                                style={{ 
                                  backgroundColor: 'rgba(0, 24, 111, 0.08)', 
                                  color: 'var(--nps-blue)',
                                  border: '1px solid rgba(0, 24, 111, 0.15)'
                                }}
                              >
                                {source}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="px-5 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleSaveConversation(index)}
                            className={`flex items-center gap-1 px-3 py-2 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-gray-200 ${
                              savedIndexes.has(index) ? 'bg-blue-50 border-blue-200' : ''
                            }`}
                            title="저장"
                          >
                            {savedIndexes.has(index) ? (
                              <>
                                <Check className="w-4 h-4 text-blue-600" />
                                <span className="text-xs text-blue-600 font-medium">저장됨</span>
                              </>
                            ) : (
                              <>
                                <Bookmark className="w-4 h-4 text-gray-600" />
                                <span className="text-xs text-gray-600">저장</span>
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleCopy(message.content, index)}
                            className="flex items-center gap-1 px-3 py-2 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-gray-200"
                            title="복사"
                          >
                            {copiedIndex === index ? (
                              <>
                                <Check className="w-4 h-4 text-green-600" />
                                <span className="text-xs text-green-600 font-medium">복사됨</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4 text-gray-600" />
                                <span className="text-xs text-gray-600">복사</span>
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleShare(message.content)}
                            className="flex items-center gap-1 px-3 py-2 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-gray-200"
                            title="공유"
                          >
                            <Share2 className="w-4 h-4 text-gray-600" />
                            <span className="text-xs text-gray-600">공유</span>
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500 mr-2">도움이 되었나요?</span>
                          <button
                            onClick={() => handleFeedback(index, 'up')}
                            className={`p-2 rounded-lg transition-colors ${
                              feedbackGiven[index] === 'up' 
                                ? 'bg-green-100 border border-green-300' 
                                : 'hover:bg-white border border-transparent hover:border-gray-200'
                            }`}
                            title="좋아요"
                          >
                            <ThumbsUp className={`w-4 h-4 ${feedbackGiven[index] === 'up' ? 'text-green-600' : 'text-gray-600'}`} />
                          </button>
                          <button
                            onClick={() => handleFeedback(index, 'down')}
                            className={`p-2 rounded-lg transition-colors ${
                              feedbackGiven[index] === 'down' 
                                ? 'bg-red-100 border border-red-300' 
                                : 'hover:bg-white border border-transparent hover:border-gray-200'
                            }`}
                            title="싫어요"
                          >
                            <ThumbsDown className={`w-4 h-4 ${feedbackGiven[index] === 'down' ? 'text-red-600' : 'text-gray-600'}`} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>

        {/* 입력 영역 - 메시지가 있을 때만 표시 */}
        {messages.length > 0 && (
          <div className="border-t border-gray-200 bg-white p-4 shadow-lg">
            <div className="max-w-5xl mx-auto">
              <form onSubmit={handleSubmit} className="flex gap-3">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="연금 관련 질문을 입력하세요... (예: 노령연금 수급 조건은?)"
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition-all"
                  style={{ '--tw-ring-color': 'var(--nps-blue)' } as any}
                />
                <button
                  type="submit"
                  className="px-6 py-3 text-white rounded-lg hover:opacity-90 transition-all flex items-center gap-2 font-semibold"
                  style={{ backgroundColor: 'var(--nps-orange)' }}
                >
                  <Send className="w-5 h-5" />
                  <span>전송</span>
                </button>
              </form>
              <p className="text-xs text-gray-500 mt-2 text-center">
                Enter를 눌러 전송 • Shift + Enter로 줄바꿈
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}