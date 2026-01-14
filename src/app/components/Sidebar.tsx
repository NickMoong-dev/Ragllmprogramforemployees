import { Home, MessageSquare, Search, FileText, BarChart3, Plus, HelpCircle, Bookmark, Menu, FileSpreadsheet, Settings, Activity, Star } from 'lucide-react';
// import npsLogo from 'figma:asset/a5e25275be377a3d9cbb0ef863718bcdd15ec9bb.png';
const npsLogo = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDQwIDQwIj48cmVjdCB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIGZpbGw9IiMwMDg4Q0MiLz48L3N2Zz4=';

type PageType = 'dashboard' | 'chat' | 'report' | 'search' | 'activity' | 'saved' | 'forms' | 'mytemplates' | 'settings';

interface SidebarProps {
  currentPage: PageType;
  onNavigate: (page: PageType) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export default function Sidebar({ currentPage, onNavigate, isOpen, onToggle }: SidebarProps) {
  const menuItems = [
    { icon: Home, label: '대시보드', page: 'dashboard' as PageType },
    { icon: MessageSquare, label: 'Chat NPS', page: 'chat' as PageType },
    { icon: FileText, label: '보고서 작성', page: 'report' as PageType },
    { icon: Search, label: '검색 & 법률', page: 'search' as PageType },
    { icon: FileSpreadsheet, label: '서식 찾기', page: 'forms' as PageType },
    { icon: Bookmark, label: '디스커버리', page: 'saved' as PageType },
    { icon: Activity, label: '내 활동', page: 'activity' as PageType },
    { icon: Star, label: '내 템플릿', page: 'mytemplates' as PageType },
  ];

  return (
    <>
      {/* 토글 버튼 - 사이드바가 닫혔을 때만 표시 */}
      {!isOpen && (
        <button
          onClick={onToggle}
          className="fixed top-4 left-4 z-50 p-3 rounded-lg shadow-lg hover:shadow-xl transition-all"
          style={{ backgroundColor: 'var(--nps-blue)' }}
        >
          <Menu className="w-6 h-6 text-white" />
        </button>
      )}

      {/* 사이드바 */}
      <div 
        className={`flex flex-col transition-all duration-300 ease-in-out ${
          isOpen ? 'w-64' : 'w-0'
        } overflow-hidden flex-shrink-0`}
        style={{ backgroundColor: 'var(--nps-blue)' }}
      >
        {/* 로고 섹션 */}
        <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-sm flex-shrink-0">
              <img src={npsLogo} alt="NPS" className="w-10 h-10 object-contain" />
            </div>
            <div className="text-white min-w-0">
              <div className="font-semibold text-base whitespace-nowrap">CHAT NPS</div>
              <div className="text-xs opacity-80 whitespace-nowrap">국민연금공단</div>
            </div>
          </div>
          <button
            onClick={onToggle}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors flex-shrink-0"
            title="메뉴 접기"
          >
            <Menu className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* 메뉴 아이템 */}
        <nav className="flex-1 p-3">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={index}
                onClick={() => onNavigate(item.page)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-all ${
                  currentPage === item.page
                    ? 'bg-white text-[var(--nps-blue)] shadow-sm' 
                    : 'text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-medium whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* 새 대화 시작 */}
        <div className="p-3 border-t" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
          <button 
            onClick={() => onNavigate('chat')}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg hover:bg-white/5 transition-all"
            style={{ 
              backgroundColor: 'var(--nps-orange)',
              color: 'white'
            }}
          >
            <Plus className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-semibold whitespace-nowrap">새 대화 시작</span>
          </button>
        </div>

        {/* 하단 정보 */}
        <div className="p-4 border-t text-white" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-sm">
              <HelpCircle className="w-4 h-4 flex-shrink-0" />
              <span className="font-medium whitespace-nowrap">문의사항</span>
            </div>
            <button
              onClick={() => onNavigate('settings')}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              title="설정"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
          <div className="text-xs opacity-70 whitespace-nowrap">
            내선 1355
            <br />
            평일 09:00 - 18:00
          </div>
        </div>
      </div>
    </>
  );
}