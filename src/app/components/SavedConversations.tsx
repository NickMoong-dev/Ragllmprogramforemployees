import { useState, useEffect } from 'react';
import { Bookmark, Trash2, Search, Calendar, Star, Copy, Check, Plus, Edit2, Folder, FolderOpen, ChevronDown, ChevronRight, MoreVertical, GripVertical } from 'lucide-react';
import { toast } from 'sonner';
import { getSavedMessages as getSavedMessagesFromDB, setSavedMessages as setSavedMessagesToDB } from '../utils/indexedDB';

interface SavedMessage {
  id: string;
  question: string;
  answer: string;
  sources?: string[];
  savedAt: string;
  tags?: string[];
  isFavorite?: boolean;
  folderId?: string;
  priority?: 'high' | 'medium' | 'low';
}

interface FolderType {
  id: string;
  name: string;
  emoji: string;
  color: string;
  priority: 'high' | 'medium' | 'low';
  isExpanded: boolean;
  isTeamFolder?: boolean; // 팀 폴더 여부
  department?: string; // 부서명
  memberCount?: number; // 멤버 수
}

export default function SavedConversations() {
  const [savedMessages, setSavedMessages] = useState<SavedMessage[]>([]);
  const [folders, setFolders] = useState<FolderType[]>([
    { id: 'pension', name: '연금급여', emoji: '💰', color: '#0088CC', priority: 'high', isExpanded: true },
    { id: 'law', name: '법령해석', emoji: '⚖️', color: '#FF5900', priority: 'high', isExpanded: true },
    { id: 'report', name: '보고서', emoji: '📊', color: '#00C73C', priority: 'medium', isExpanded: true },
    { id: 'consultation', name: '상담', emoji: '💬', color: '#9B59B6', priority: 'medium', isExpanded: true },
    { id: 'other', name: '기타', emoji: '📌', color: '#95A5A6', priority: 'low', isExpanded: true },
  ]);
  
  // 팀 폴더 (부서별)
  const [teamFolders, setTeamFolders] = useState<FolderType[]>([
    { id: 'team_giveup', name: '급여팀', emoji: '👥', color: '#0088CC', priority: 'high', isExpanded: true, isTeamFolder: true, department: '급여팀', memberCount: 12 },
    { id: 'team_fund', name: '기금운용팀', emoji: '💼', color: '#00C73C', priority: 'high', isExpanded: true, isTeamFolder: true, department: '기금운용팀', memberCount: 8 },
    { id: 'team_hr', name: '인사팀', emoji: '📋', color: '#FF5900', priority: 'medium', isExpanded: true, isTeamFolder: true, department: '인사팀', memberCount: 6 },
    { id: 'team_legal', name: '법무팀', emoji: '⚖️', color: '#9B59B6', priority: 'medium', isExpanded: true, isTeamFolder: true, department: '법무팀', memberCount: 5 },
  ]);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isAddingFolder, setIsAddingFolder] = useState(false);
  const [newFolder, setNewFolder] = useState({ name: '', emoji: '📁', color: '#3498DB', priority: 'medium' as const });
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [dragOverFolder, setDragOverFolder] = useState<string | null>(null);

  useEffect(() => {
    loadSavedMessages();
  }, []);

  const loadSavedMessages = async () => {
    try {
      // Try IndexedDB first
      const dbSaved = await getSavedMessagesFromDB<SavedMessage[]>();

      if (dbSaved && Array.isArray(dbSaved)) {
        setSavedMessages(dbSaved);
      } else {
        // Fallback: Check localStorage (Migration path)
        const saved = localStorage.getItem('nps_saved_conversations');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            setSavedMessages(parsed);
            // Migrate to IndexedDB and clear localStorage
            const success = await setSavedMessagesToDB(parsed);
            if (success) {
              localStorage.removeItem('nps_saved_conversations');
            }
          } catch (e) {
            console.error('Failed to parse localStorage data', e);
          }
        } else {
          // 샘플 데이터 추가
          const sampleMessages: SavedMessage[] = [
            {
              id: '1',
              question: '노령연금 수급 개시 연령은?',
              answer: '출생연도별로 60세~65세 차등 적용됩니다. 1953년생 이전은 60세, 1969년생 이후는 65세입니다.',
              sources: ['국민연금법 제61조'],
              savedAt: new Date().toISOString(),
              folderId: 'pension',
              priority: 'high',
              isFavorite: true
            },
            {
              id: '2',
              question: '국민연금법 제62조 해석',
              answer: '조기노령연금은 수급개시연령에서 5년을 뺀 연령부터 신청 가능하며, 연 6%씩 감액됩니다.',
              sources: ['국민연금법 제62조'],
              savedAt: new Date().toISOString(),
              folderId: 'law',
              priority: 'high'
            },
            {
              id: '3',
              question: '월간 보고서 작성 방법',
              answer: 'AI 보고서 작성 기능을 사용하면 자동으로 생성됩니다.',
              savedAt: new Date().toISOString(),
              folderId: 'report',
              priority: 'medium'
            }
          ];
          setSavedMessages(sampleMessages);
          setSavedMessagesToDB(sampleMessages);
        }
      }
    } catch (error) {
      console.error('Failed to load messages', error);
    }
  };

  const handleDelete = (id: string) => {
    const updated = savedMessages.filter(msg => msg.id !== id);
    setSavedMessages(updated);
    setSavedMessagesToDB(updated);
    toast.success('대화가 삭제되었습니다.');
  };

  const handleToggleFavorite = (id: string) => {
    const updated = savedMessages.map(msg => 
      msg.id === id ? { ...msg, isFavorite: !msg.isFavorite } : msg
    );
    setSavedMessages(updated);
    setSavedMessagesToDB(updated);
  };

  const handleAddFolder = () => {
    if (!newFolder.name.trim()) return;
    const folder: FolderType = {
      id: `folder_${Date.now()}`,
      ...newFolder,
      isExpanded: true
    };
    setFolders([...folders, folder]);
    setNewFolder({ name: '', emoji: '📁', color: '#3498DB', priority: 'medium' });
    setIsAddingFolder(false);
  };

  const toggleFolder = (folderId: string) => {
    setFolders(folders.map(f => 
      f.id === folderId ? { ...f, isExpanded: !f.isExpanded } : f
    ));
  };

  const handleCopyText = async (id: string, text: string) => {
    try {
      // 방법 1: 최신 Clipboard API 시도
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        setCopiedId(id);
        toast.success('복사되었습니다.');
        setTimeout(() => setCopiedId(null), 2000);
        return;
      }
    } catch (err) {
      console.log('Clipboard API failed, trying fallback...');
    }
    
    // 방법 2: Fallback - execCommand 사용
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.left = '-999999px';
      textarea.style.top = '-999999px';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      
      const successful = document.execCommand('copy');
      document.body.removeChild(textarea);
      
      if (successful) {
        setCopiedId(id);
        toast.success('복사되었습니다.');
        setTimeout(() => setCopiedId(null), 2000);
      } else {
        toast.error('복사에 실패했습니다.');
      }
    } catch (err) {
      toast.error('복사에 실패했습니다.');
    }
  };

  // 드래그 앤 드롭 핸들러
  const handleDragStart = (e: React.DragEvent, messageId: string) => {
    setDraggedItem(messageId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, folderId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverFolder(folderId);
  };

  const handleDragLeave = () => {
    setDragOverFolder(null);
  };

  const handleDrop = (e: React.DragEvent, targetFolderId: string) => {
    e.preventDefault();
    if (!draggedItem) return;

    const targetFolder = folders.find(f => f.id === targetFolderId);
    const updated = savedMessages.map(msg =>
      msg.id === draggedItem 
        ? { ...msg, folderId: targetFolderId, priority: targetFolder?.priority } 
        : msg
    );
    
    setSavedMessages(updated);
    setSavedMessagesToDB(updated);
    setDraggedItem(null);
    setDragOverFolder(null);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
    setDragOverFolder(null);
  };

  const getMessagesInFolder = (folderId: string) => {
    return savedMessages.filter(msg => {
      const matchesFolder = msg.folderId === folderId;
      const matchesSearch = 
        msg.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.answer.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFolder && (searchQuery ? matchesSearch : true);
    }).sort((a, b) => {
      if (a.isFavorite && !b.isFavorite) return -1;
      if (!a.isFavorite && b.isFavorite) return 1;
      return new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime();
    });
  };

  const getUnassignedMessages = () => {
    return savedMessages.filter(msg => {
      const matchesFolder = !msg.folderId;
      const matchesSearch = 
        msg.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.answer.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFolder && (searchQuery ? matchesSearch : true);
    });
  };

  const emojiOptions = ['📁', '💰', '⚖️', '📊', '💬', '📌', '🏢', '📝', '🔍', '💡', '⭐', '🎯', '📈', '🔔'];

  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: '#f8f9fa' }}>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200 px-8 py-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <Bookmark className="w-6 h-6" style={{ color: 'var(--nps-blue)' }} />
          <div>
            <h1 className="text-xl font-semibold" style={{ color: 'var(--nps-blue)' }}>디스커버리</h1>
            <p className="text-gray-600 text-sm mt-1">나중에 다시 보고 싶은 대화를 폴더별로 정리하세요</p>
          </div>
        </div>

        {/* 검색 */}
        <div className="flex gap-3 items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="저장한 대화 검색..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition-all"
              style={{ '--tw-ring-color': 'var(--nps-blue)' } as any}
            />
          </div>
        </div>
      </header>

      <div className="p-8">
        {/* 폴더 관리 섹션 */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--nps-blue)' }}>
              <Folder className="w-4 h-4" />
              내 폴더
            </h2>
            <button
              onClick={() => setIsAddingFolder(!isAddingFolder)}
              className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
              style={{ color: 'var(--nps-blue)' }}
            >
              <Plus className="w-3 h-3" />
              <span>새 폴더</span>
            </button>
          </div>

          {/* 폴더 추가 폼 */}
          {isAddingFolder && (
            <div className="bg-white rounded-lg border-2 border-dashed p-4 mb-4" style={{ borderColor: 'var(--nps-blue)' }}>
              <div className="flex gap-2 items-end">
                <div className="flex-1">
                  <label className="block text-xs text-gray-600 mb-1">폴더 이름</label>
                  <input
                    type="text"
                    value={newFolder.name}
                    onChange={(e) => setNewFolder({ ...newFolder, name: e.target.value })}
                    placeholder="예: 장애연금"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                    style={{ '--tw-ring-color': 'var(--nps-blue)' } as any}
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">아이콘</label>
                  <select
                    value={newFolder.emoji}
                    onChange={(e) => setNewFolder({ ...newFolder, emoji: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-lg focus:outline-none focus:ring-2"
                    style={{ '--tw-ring-color': 'var(--nps-blue)' } as any}
                  >
                    {emojiOptions.map(emoji => (
                      <option key={emoji} value={emoji}>{emoji}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">중요도</label>
                  <select
                    value={newFolder.priority}
                    onChange={(e) => setNewFolder({ ...newFolder, priority: e.target.value as any })}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                    style={{ '--tw-ring-color': 'var(--nps-blue)' } as any}
                  >
                    <option value="high">높음</option>
                    <option value="medium">보통</option>
                    <option value="low">낮음</option>
                  </select>
                </div>
                <button
                  onClick={handleAddFolder}
                  className="px-4 py-2 text-white rounded-lg hover:opacity-90 transition-all text-sm font-medium"
                  style={{ backgroundColor: 'var(--nps-blue)' }}
                >
                  추가
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 폴더 및 대화 목록 */}
        <div className="space-y-4">
          {/* 미분류 메시지 */}
          {getUnassignedMessages().length > 0 && (
            <div className="bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Folder className="w-5 h-5 text-gray-400" />
                <h3 className="text-sm font-semibold text-gray-600">미분류 ({getUnassignedMessages().length})</h3>
              </div>
              <p className="text-xs text-gray-500 mb-3">아래 대화를 드래그하여 폴더로 이동하세요</p>
              <div className="space-y-2">
                {getUnassignedMessages().map(msg => (
                  <MessageCard
                    key={msg.id}
                    message={msg}
                    onDelete={handleDelete}
                    onToggleFavorite={handleToggleFavorite}
                    onCopy={handleCopyText}
                    copiedId={copiedId}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    isDragging={draggedItem === msg.id}
                  />
                ))}
              </div>
            </div>
          )}

          {/* 폴더 목록 */}
          {folders.map((folder) => {
            const messagesInFolder = getMessagesInFolder(folder.id);
            const priorityColor = folder.priority === 'high' ? '#E74C3C' : folder.priority === 'medium' ? '#F39C12' : '#95A5A6';

            return (
              <div
                key={folder.id}
                className={`bg-white rounded-xl border-2 shadow-sm transition-all ${
                  dragOverFolder === folder.id ? 'ring-4 ring-opacity-50' : ''
                }`}
                style={{ 
                  borderColor: dragOverFolder === folder.id ? folder.color : '#E5E7EB',
                  '--tw-ring-color': folder.color
                } as any}
                onDragOver={(e) => handleDragOver(e, folder.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, folder.id)}
              >
                {/* 폴더 헤더 */}
                <div
                  className="px-5 py-4 cursor-pointer hover:bg-opacity-80 transition-colors"
                  style={{ backgroundColor: `${folder.color}15` }}
                  onClick={() => toggleFolder(folder.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {folder.isExpanded ? (
                        <ChevronDown className="w-4 h-4" style={{ color: folder.color }} />
                      ) : (
                        <ChevronRight className="w-4 h-4" style={{ color: folder.color }} />
                      )}
                      {folder.isExpanded ? (
                        <FolderOpen className="w-5 h-5" style={{ color: folder.color }} />
                      ) : (
                        <Folder className="w-5 h-5" style={{ color: folder.color }} />
                      )}
                      <span className="text-lg">{folder.emoji}</span>
                      <h3 className="text-sm font-semibold" style={{ color: folder.color }}>
                        {folder.name}
                      </h3>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full text-white font-medium"
                        style={{ backgroundColor: folder.color }}
                      >
                        {messagesInFolder.length}
                      </span>
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: priorityColor }}></div>
                    </div>
                  </div>
                </div>

                {/* 폴더 내용 */}
                {folder.isExpanded && (
                  <div className="p-4">
                    {messagesInFolder.length === 0 ? (
                      <div className="text-center py-8 text-gray-400">
                        <Folder className="w-12 h-12 mx-auto mb-2 opacity-30" />
                        <p className="text-sm">폴더가 비어있습니다</p>
                        <p className="text-xs mt-1">대화를 이곳으로 드래그하세요</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {messagesInFolder.map(msg => (
                          <MessageCard
                            key={msg.id}
                            message={msg}
                            onDelete={handleDelete}
                            onToggleFavorite={handleToggleFavorite}
                            onCopy={handleCopyText}
                            copiedId={copiedId}
                            onDragStart={handleDragStart}
                            onDragEnd={handleDragEnd}
                            isDragging={draggedItem === msg.id}
                            folderColor={folder.color}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* 팀 폴더 섹션 */}
          <div className="mt-8 pt-8 border-t-2 border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--nps-blue)' }}>
                <span className="text-lg">👥</span>
                팀 폴더 (부서별)
              </h2>
              <span className="text-xs text-gray-500">팀원과 공유되는 폴더입니다</span>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full flex items-center justify-center bg-blue-600 text-white flex-shrink-0">
                  <span className="text-xs">💡</span>
                </div>
                <p className="text-xs text-blue-900">
                  팀 폴더에 저장된 대화는 같은 부서 직원들과 공유됩니다. 개인 정보는 저장하지 마세요.
                </p>
              </div>
            </div>

            {teamFolders.map((folder) => {
              const messagesInFolder = getMessagesInFolder(folder.id);
              const priorityColor = folder.priority === 'high' ? '#E74C3C' : folder.priority === 'medium' ? '#F39C12' : '#95A5A6';

              return (
                <div
                  key={folder.id}
                  className={`bg-white rounded-xl border-2 shadow-sm transition-all mb-4 ${
                    dragOverFolder === folder.id ? 'ring-4 ring-opacity-50' : ''
                  }`}
                  style={{ 
                    borderColor: dragOverFolder === folder.id ? folder.color : '#E5E7EB',
                    '--tw-ring-color': folder.color
                  } as any}
                  onDragOver={(e) => handleDragOver(e, folder.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, folder.id)}
                >
                  {/* 팀 폴더 헤더 */}
                  <div
                    className="px-5 py-4 cursor-pointer hover:bg-opacity-80 transition-colors"
                    style={{ backgroundColor: `${folder.color}15` }}
                    onClick={() => {
                      setTeamFolders(teamFolders.map(f => 
                        f.id === folder.id ? { ...f, isExpanded: !f.isExpanded } : f
                      ));
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {folder.isExpanded ? (
                          <ChevronDown className="w-4 h-4" style={{ color: folder.color }} />
                        ) : (
                          <ChevronRight className="w-4 h-4" style={{ color: folder.color }} />
                        )}
                        {folder.isExpanded ? (
                          <FolderOpen className="w-5 h-5" style={{ color: folder.color }} />
                        ) : (
                          <Folder className="w-5 h-5" style={{ color: folder.color }} />
                        )}
                        <span className="text-lg">{folder.emoji}</span>
                        <h3 className="text-sm font-semibold" style={{ color: folder.color }}>
                          {folder.name}
                        </h3>
                        <span
                          className="text-xs px-2 py-0.5 rounded-full text-white font-medium"
                          style={{ backgroundColor: folder.color }}
                        >
                          {messagesInFolder.length}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-200 text-gray-700">
                          {folder.memberCount}명
                        </span>
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: priorityColor }}></div>
                      </div>
                    </div>
                  </div>

                  {/* 팀 폴더 내용 */}
                  {folder.isExpanded && (
                    <div className="p-4">
                      {messagesInFolder.length === 0 ? (
                        <div className="text-center py-8 text-gray-400">
                          <Folder className="w-12 h-12 mx-auto mb-2 opacity-30" />
                          <p className="text-sm">팀 폴더가 비어있습니다</p>
                          <p className="text-xs mt-1">팀원들과 공유할 대화를 드래그하세요</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {messagesInFolder.map(msg => (
                            <MessageCard
                              key={msg.id}
                              message={msg}
                              onDelete={handleDelete}
                              onToggleFavorite={handleToggleFavorite}
                              onCopy={handleCopyText}
                              copiedId={copiedId}
                              onDragStart={handleDragStart}
                              onDragEnd={handleDragEnd}
                              isDragging={draggedItem === msg.id}
                              folderColor={folder.color}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// 메시지 카드 컴포넌트
interface MessageCardProps {
  message: SavedMessage;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onCopy: (id: string, text: string) => void;
  copiedId: string | null;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onDragEnd: () => void;
  isDragging: boolean;
  folderColor?: string;
}

function MessageCard({ 
  message, 
  onDelete, 
  onToggleFavorite, 
  onCopy, 
  copiedId,
  onDragStart,
  onDragEnd,
  isDragging,
  folderColor
}: MessageCardProps) {
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, message.id)}
      onDragEnd={onDragEnd}
      className={`bg-white rounded-lg border shadow-sm hover:shadow-md transition-all cursor-move ${
        isDragging ? 'opacity-50 scale-95' : ''
      }`}
      style={{ borderColor: folderColor || '#E5E7EB' }}
    >
      <div className="p-4">
        {/* 드래그 핸들 & 헤더 */}
        <div className="flex items-start gap-3 mb-3">
          <GripVertical className="w-4 h-4 text-gray-400 flex-shrink-0 mt-1 cursor-grab active:cursor-grabbing" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold" style={{ color: 'var(--nps-blue)' }}>질문</span>
              {message.isFavorite && (
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              )}
            </div>
            <p className="text-sm font-medium text-gray-800">{message.question}</p>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={() => onToggleFavorite(message.id)}
              className="p-1.5 hover:bg-gray-100 rounded transition-colors"
              title={message.isFavorite ? '즐겨찾기 해제' : '즐겨찾기'}
            >
              <Star className={`w-4 h-4 ${message.isFavorite ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`} />
            </button>
            <button
              onClick={() => onDelete(message.id)}
              className="p-1.5 hover:bg-red-50 rounded transition-colors"
              title="삭제"
            >
              <Trash2 className="w-4 h-4 text-red-500" />
            </button>
          </div>
        </div>

        {/* 답변 */}
        <div className="ml-7">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-gray-600">답변</span>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed mb-3 line-clamp-2">{message.answer}</p>

          {/* 출처 */}
          {message.sources && message.sources.length > 0 && (
            <div className="mb-3 pb-3 border-b border-gray-100">
              <div className="flex flex-wrap gap-1">
                {message.sources.slice(0, 2).map((source, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center px-2 py-0.5 rounded text-xs"
                    style={{ 
                      backgroundColor: 'rgba(0, 24, 111, 0.08)', 
                      color: 'var(--nps-blue)'
                    }}
                  >
                    {source}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 메타 정보 */}
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span>{new Date(message.savedAt).toLocaleDateString('ko-KR')}</span>
            </div>
            <button
              onClick={() => onCopy(message.id, message.answer)}
              className="flex items-center gap-1 px-2 py-1 hover:bg-gray-100 rounded transition-colors"
            >
              {copiedId === message.id ? (
                <>
                  <Check className="w-3 h-3 text-green-600" />
                  <span className="text-green-600 font-medium">복사됨</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 text-gray-600" />
                  <span className="text-gray-600">복사</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}