import { useState, useRef, useEffect } from 'react';
import { FileText, Download, Wand2, RefreshCw, Copy, Check, Send, Sparkles, Mail, FileCheck, Users, Building2, Bookmark, Trash2, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface WritingStyle {
  id: string;
  name: string;
  icon: any;
  description: string;
  color: string;
  emoji: string;
}

interface FormTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  fileType: 'HWP' | 'DOCX' | 'XLSX' | 'PDF';
  downloadCount: number;
  lastUpdated: string;
  version: string;
  fileSize: string;
  tags: string[];
  addedAt?: string;
}

export default function ReportWriter() {
  const [activeTab, setActiveTab] = useState<'writer' | 'templates'>('writer');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: '안녕하세요! 업무 문서 작성을 도와드리는 AI 에이전트입니다.\n\n어떤 문서를 작성하시겠어요?\n- 이메일\n- 회의록\n- 보고서\n- 안내문\n- 메시지\n\n작성하고 싶은 문서의 형식과 내용을 말씀해주세요. 필요한 정보가 있다면 질문드리겠습니다!',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<string>('formal');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const writingStyles: WritingStyle[] = [
    { 
      id: 'formal', 
      name: '공식적', 
      icon: Building2,
      description: '격식있고 전문적인 문체',
      color: '#0088CC',
      emoji: '🏢'
    },
    { 
      id: 'friendly', 
      name: '친근한', 
      icon: Users,
      description: '부드럽고 친근한 문체',
      color: '#00C73C',
      emoji: '😊'
    },
    { 
      id: 'concise', 
      name: '간결한', 
      icon: FileCheck,
      description: '핵심만 담은 간단한 문체',
      color: '#FF5900',
      emoji: '📌'
    },
    { 
      id: 'persuasive', 
      name: '설득적', 
      icon: Sparkles,
      description: '논리적이고 설득력 있는 문체',
      color: '#9B59B6',
      emoji: '💡'
    },
  ];

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsGenerating(true);

    // AI 응답 시뮬레이션
    setTimeout(() => {
      const selectedStyleInfo = writingStyles.find(s => s.id === selectedStyle);
      
      // 간단한 예시 응답 생성
      let aiResponse = '';
      
      if (inputValue.includes('이메일') || inputValue.includes('메일')) {
        aiResponse = generateEmail(inputValue, selectedStyle);
      } else if (inputValue.includes('회의록')) {
        aiResponse = generateMeetingMinutes(inputValue, selectedStyle);
      } else if (inputValue.includes('보고서')) {
        aiResponse = generateReport(inputValue, selectedStyle);
      } else if (inputValue.includes('안내')) {
        aiResponse = generateNotice(inputValue, selectedStyle);
      } else {
        aiResponse = `${selectedStyleInfo?.emoji} **${selectedStyleInfo?.name} 스타일**로 작성했습니다:\n\n` +
          `[요청하신 내용을 바탕으로 문서를 작성해드렸습니다]\n\n` +
          `${inputValue}에 대한 내용을 포함하여 작성했습니다.\n\n` +
          `수정이 필요하시면 구체적으로 말씀해주세요!`;
      }

      const assistantMessage: Message = {
        id: `assistant_${Date.now()}`,
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
      setIsGenerating(false);
    }, 1500);
  };

  const generateEmail = (request: string, style: string) => {
    const styleInfo = writingStyles.find(s => s.id === style);
    const stylePrefix = `${styleInfo?.emoji} **${styleInfo?.name} 스타일**`;

    if (style === 'formal') {
      return `${stylePrefix}로 이메일을 작성했습니다:\n\n` +
        `**제목:** 2026년 1월 연금급여 업무 현황 보고\n\n` +
        `안녕하십니까,\n\n` +
        `국민연금공단 급여팀입니다.\n\n` +
        `본 메일은 2026년 1월 연금급여 업무 현황을 귀하께 보고드리고자 발송하였습니다.\n\n` +
        `주요 내용은 다음과 같습니다:\n\n` +
        `1. 월간 지급 현황: 5조 3,200억원 (전월 대비 2.1% 증가)\n` +
        `2. 신규 수급자: 12,450명 (전월 대비 450명 증가)\n` +
        `3. 조기노령연금 신청: 전월 대비 8% 증가 추세\n` +
        `4. 장애연금 심사 처리: 평균 15.3일 소요\n\n` +
        `상세 내용은 첨부 파일을 참고해 주시기 바라며, 추가 문의 사항이 있으시면 연락 주시기 바랍니다.\n\n` +
        `감사합니다.\n\n` +
        `국민연금공단 급여팀 드림\n` +
        `---\n수정이 필요하시면 말씀해주세요!`;
    } else if (style === 'friendly') {
      return `${stylePrefix}로 이메일을 작성했습니다:\n\n` +
        `**제목:** 1월 연금급여 업무 현황 공유드려요 😊\n\n` +
        `안녕하세요!\n\n` +
        `급여팀에서 인사드립니다.\n\n` +
        `1월 한 달간 수고 많으셨어요! 이번 달 업무 현황을 간단히 공유드립니다.\n\n` +
        `✅ 주요 현황\n` +
        `• 월간 지급액: 5조 3,200억원 (지난달보다 좀 더 늘었네요!)\n` +
        `• 새로 수급 시작하신 분들: 12,450명\n` +
        `• 조기노령연금 신청이 많이 늘었어요 (8% 증가)\n\n` +
        `자세한 내용은 첨부파일로 확인해주시면 되고요, 궁금하신 점 있으시면 언제든지 연락주세요!\n\n` +
        `감사합니다 :)\n\n` +
        `급여팀 일동\n` +
        `---\n수정이 필요하시면 말씀해주세요!`;
    } else if (style === 'concise') {
      return `${stylePrefix}로 이메일을 작성했습니다:\n\n` +
        `**제목:** [보고] 1월 연금급여 현황\n\n` +
        `급여팀입니다.\n\n` +
        `1월 업무 현황 보고드립니다.\n\n` +
        `**핵심 수치**\n` +
        `• 지급액: 5조 3,200억원 (↑2.1%)\n` +
        `• 신규 수급자: 12,450명\n` +
        `• 조기노령연금: ↑8%\n` +
        `• 심사 처리: 평균 15.3일\n\n` +
        `상세: 첨부파일 참조\n\n` +
        `급여팀\n` +
        `---\n수정이 필요하시면 말씀해주세요!`;
    } else { // persuasive
      return `${stylePrefix}로 이메일을 작성했습니다:\n\n` +
        `**제목:** 1월 연금급여 성과 및 개선 방향\n\n` +
        `안녕하세요,\n\n` +
        `급여팀입니다.\n\n` +
        `1월 연금급여 업무 성과를 보고드리며, 향후 발전 방향을 제안드립니다.\n\n` +
        `**주목할 만한 성과**\n` +
        `1. 지급액 5조 3,200억원 달성 - 안정적 운영의 증거입니다\n` +
        `2. 신규 수급자 12,450명 - 체계적 관리가 빛을 발하고 있습니다\n` +
        `3. 조기노령연금 신청 8% 증가 - 수급자의 신뢰가 높아지고 있습니다\n\n` +
        `**제안 사항**\n` +
        `조기노령연금 신청 증가 추세를 고려할 때, AI 기반 자동 심사 시스템 도입이 시급합니다. 이를 통해 처리 시간을 30% 단축하고, 인적 오류를 최소화할 수 있습니다.\n\n` +
        `상세 데이터는 첨부 파일에서 확인하실 수 있으며, 제안서는 별도로 제출하겠습니다.\n\n` +
        `감사합니다.\n\n` +
        `급여팀 드림\n` +
        `---\n수정이 필요하시면 말씀해주세요!`;
    }
  };

  const generateMeetingMinutes = (request: string, style: string) => {
    const styleInfo = writingStyles.find(s => s.id === style);
    const stylePrefix = `${styleInfo?.emoji} **${styleInfo?.name} 스타일**`;

    if (style === 'formal') {
      return `${stylePrefix}로 회의록을 작성했습니다:\n\n` +
        `**회 의 록**\n\n` +
        `**회의명:** 2026년 업무 개선 방안 검토 회의\n` +
        `**일시:** 2026년 1월 12일(월) 14:00-16:00\n` +
        `**장소:** 본부 대회의실\n` +
        `**참석자:** 급여팀장, 심사팀장, 법무팀장 및 각 팀 담당자 8명\n\n` +
        `**안건**\n` +
        `1. 2026년 연금급여 업무 개선 방안 검토\n` +
        `2. AI 기반 업무 지원 시스템 도입 타당성 검토\n\n` +
        `**주요 논의 내용**\n` +
        `1) 급여팀장은 현행 급여 심사 프로세스의 자동화 필요성을 제기하였음\n` +
        `2) 법무팀장은 AI 기반 법령 검색 시스템이 업무 효율성 제고에 기여할 것으로 판단함\n` +
        `3) 심사팀장은 3개월간의 파일럿 운영을 통한 검증 후 전사 확대를 제안함\n\n` +
        `**의결 사항**\n` +
        `1. AI 업무 지원 시스템 파일럿 운영 승인\n` +
        `2. 예산 10억원 배정 승인\n` +
        `3. 차기 회의 일정: 2026년 2월 12일(수) 14:00\n\n` +
        `**작성자:** 급여팀 ○○○\n` +
        `---\n수정이 필요하시면 말씀해주세요!`;
    } else if (style === 'friendly') {
      return `${stylePrefix}로 회의록을 작성했습니다:\n\n` +
        `**회의록** 📝\n\n` +
        `**언제:** 2026.1.12 (월) 오후 2시~4시\n` +
        `**어디서:** 대회의실\n` +
        `**누가:** 급여팀, 심사팀, 법무팀 팀장님들과 담당자분들\n\n` +
        `**무엇을 얘기했나요?**\n` +
        `1. 올해 업무를 어떻게 개선할까?\n` +
        `2. AI 시스템 도입해볼까?\n\n` +
        `**주요 내용**\n` +
        `• 급여 심사를 자동화하면 좋겠다는 의견이 많았어요\n` +
        `• AI로 법령 검색하면 시간 많이 절약될 것 같대요\n` +
        `• 일단 3개월 테스트해보고 괜찮으면 전체적으로 쓰자고 합의했어요\n\n` +
        `**결정된 것**\n` +
        `✅ AI 시스템 테스트 운영 시작!\n` +
        `✅ 예산 10억원 확보\n` +
        `✅ 다음 회의는 2월 12일이에요\n\n` +
        `---\n수정이 필요하시면 말씀해주세요!`;
    } else if (style === 'concise') {
      return `${stylePrefix}로 회의록을 작성했습니다:\n\n` +
        `**회의록**\n\n` +
        `일시: 2026.1.12 14:00-16:00\n` +
        `장소: 대회의실\n` +
        `참석: 급여/심사/법무팀장 외 5명\n\n` +
        `**안건**\n` +
        `1. 업무 개선 방안\n` +
        `2. AI 시스템 도입\n\n` +
        `**핵심**\n` +
        `• 심사 자동화 필요\n` +
        `• AI 법령검색 긍정적\n` +
        `• 3개월 파일럿 후 확대\n\n` +
        `**결정**\n` +
        `• 파일럿 승인\n` +
        `• 예산 10억\n` +
        `• 차기회의: 2.12\n` +
        `---\n수정이 필요하시면 말씀해주세요!`;
    } else { // persuasive
      return `${stylePrefix}로 회의록을 작성했습니다:\n\n` +
        `**전략 회의록: AI 시스템 도입 승인 건**\n\n` +
        `**일시:** 2026년 1월 12일 14:00-16:00\n` +
        `**참석:** 급여팀, 심사팀, 법무팀 리더십\n\n` +
        `**핵심 의제**\n` +
        `디지털 전환 시대에 발맞춰 국민연금공단의 업무 혁신을 가속화할 AI 시스템 도입을 논의했습니다.\n\n` +
        `**주요 합의 사항**\n` +
        `1. **시급성 공감**\n` +
        `   급여 심사 업무량이 연 15% 증가하는 상황에서, 자동화는 선택이 아닌 필수입니다.\n\n` +
        `2. **법무팀의 긍정적 검토**\n` +
        `   AI 법령 검색으로 답변 시간을 70% 단축할 수 있다는 분석이 제시되었습니다.\n\n` +
        `3. **단계적 접근 전략**\n` +
        `   리스크 최소화를 위해 3개월 파일럿 → 성과 검증 → 전사 확대 로드맵을 확정했습니다.\n\n` +
        `**승인 결과**\n` +
        `• AI 시스템 파일럿 운영 만장일치 승인\n` +
        `• 예산 10억원 즉시 배정\n` +
        `• 2월 12일 1차 성과 점검\n\n` +
        `**의의**\n` +
        `본 회의는 국민연금공단의 디지털 혁신 원년을 여는 역사적 결정이었습니다.\n` +
        `---\n수정이 필요하시면 말씀해주세요!`;
    }
  };

  const generateReport = (request: string, style: string) => {
    const styleInfo = writingStyles.find(s => s.id === style);
    const stylePrefix = `${styleInfo?.emoji} **${styleInfo?.name} 스타일**`;

    if (style === 'formal') {
      return `${stylePrefix}로 보고서를 작성했습니다:\n\n` +
        `# 2026년 1월 연금급여 업무 현황 보고서\n\n` +
        `**작성일:** 2026년 1월 12일\n` +
        `**작성부서:** 국민연금공단 급여팀\n\n` +
        `---\n\n` +
        `## 1. 보고 개요\n\n` +
        `본 보고서는 2026년 1월 국민연금공단 연금급여 업무 전반에 대한 현황을 정리하고, 주요 이슈 및 향후 대응 방안을 제시하기 위해 작성되었습니다.\n\n` +
        `## 2. 주요 업무 현황\n\n` +
        `### 2.1 가입자 현황\n` +
        `- 총 가입자 수: 22,450,000명 (전월 대비 1.2% 증가)\n` +
        `- 사업장가입자: 14,500,000명 (64.6%)\n` +
        `- 지역가입자: 7,950,000명 (35.4%)\n\n` +
        `### 2.2 연금급여 지급 현황\n` +
        `- 노령연금 수급자: 6,450,000명 (전월 대비 35,000명 증가)\n` +
        `- 월간 총 지급액: 5조 3,200억원 (전월 대비 2.1% 증가)\n` +
        `- 1인당 평균 수급액: 824,000원\n\n` +
        `## 3. 주요 이슈 분석\n\n` +
        `조기노령연금 신청자가 전년 동월 대비 15.2% 증가하였습니다. 이는 수급개시연령 단계적 상향 조정에 따른 자연스러운 현상으로 판단되며, 향후 2~3년간 지속될 것으로 전망됩니다.\n\n` +
        `## 4. 향후 대응 방안\n\n` +
        `1. AI 기반 업무 지원 시스템 도입을 통한 심사 프로세스 효율화\n` +
        `2. 증가하는 업무량에 대응하기 위한 인력 재배치 검토\n` +
        `3. 고객 서비스 품질 유지를 위한 교육 강화\n\n` +
        `## 5. 결론\n\n` +
        `2026년 1월 연금급여 업무는 전반적으로 안정적으로 수행되었으며, 조기노령연금 증가 추세에 대한 선제적 대응이 필요한 시점입니다.\n` +
        `---\n수정이 필요하시면 말씀해주세요!`;
    } else if (style === 'friendly') {
      return `${stylePrefix}로 보고서를 작성했습니다:\n\n` +
        `# 1월 업무 현황 리포트 📊\n\n` +
        `**날짜:** 2026.1.12\n` +
        `**팀:** 급여팀\n\n` +
        `---\n\n` +
        `## 이번 달 어떠셨나요?\n\n` +
        `1월 한 달간 수고 많으셨습니다! 주요 현황을 정리해봤어요.\n\n` +
        `## 숫자로 보는 1월\n\n` +
        `**가입자 현황** 👥\n` +
        `• 전체: 2,245만명 (지난달보다 1.2% 늘었어요!)\n` +
        `• 사업장: 1,450만명\n` +
        `• 지역: 795만명\n\n` +
        `**연금 지급 현황** 💰\n` +
        `• 노령연금 받으시는 분: 645만명\n` +
        `• 이번 달 지급액: 5조 3,200억원\n` +
        `• 평균 수급액: 82만 4천원\n\n` +
        `## 눈여겨볼 점\n\n` +
        `조기노령연금 신청이 작년보다 15% 정도 많아졌어요. 수급 나이가 올라가면서 미리 받으시려는 분들이 늘어난 것 같아요.\n\n` +
        `## 앞으로 계획\n\n` +
        `✅ AI 시스템 도입해서 업무 더 편하게!\n` +
        `✅ 고객님들께 더 나은 서비스 제공\n` +
        `✅ 팀원분들 교육으로 역량 강화\n\n` +
        `## 마무리\n\n` +
        `1월도 모두 수고하셨고, 2월도 화이팅입니다! 🎉\n` +
        `---\n수정이 필요하시면 말씀해주세요!`;
    } else if (style === 'concise') {
      return `${stylePrefix}로 보고서를 작성했습니다:\n\n` +
        `# 1월 연금급여 현황\n\n` +
        `**일자:** 2026.1.12\n` +
        `**부서:** 급여팀\n\n` +
        `---\n\n` +
        `## 가입자\n` +
        `• 총 2,245만명 (↑1.2%)\n` +
        `• 사업장 1,450만 / 지역 795만\n\n` +
        `## 급여 지급\n` +
        `• 수급자: 645만명 (↑35,000)\n` +
        `• 지급액: 5.32조원 (↑2.1%)\n` +
        `• 평균: 82.4만원\n\n` +
        `## 이슈\n` +
        `조기노령연금 ↑15.2% (전년비)\n\n` +
        `## 대응\n` +
        `1. AI 시스템 도입\n` +
        `2. 인력 재배치\n` +
        `3. 교육 강화\n\n` +
        `## 결론\n` +
        `안정적 운영. 조기노령연금 증가 대응 필요.\n` +
        `---\n수정이 필요하시면 말씀해주세요!`;
    } else { // persuasive
      return `${stylePrefix}로 보고서를 작성했습니다:\n\n` +
        `# 2026년 1월 연금급여 성과 분석 및 혁신 제안\n\n` +
        `**제출일:** 2026년 1월 12일\n` +
        `**제출부서:** 급여팀\n\n` +
        `---\n\n` +
        `## Executive Summary\n\n` +
        `1월 연금급여 업무는 우수한 성과를 기록했으나, 조기노령연금 15% 급증이라는 중요한 변화를 포착했습니다. 이는 위기가 아닌, **AI 혁신을 통한 도약의 기회**입니다.\n\n` +
        `## 1. 정량적 성과\n\n` +
        `**가입자 관리**\n` +
        `• 2,245만명 관리 (↑1.2%) - 안정적 성장세 유지\n` +
        `• 사업장 64.6% 비중 - 고용시장 활성화 반영\n\n` +
        `**급여 지급 실적**\n` +
        `• 5조 3,200억원 지급 - 계획 대비 102% 달성\n` +
        `• 평균 82.4만원 - 노후소득 보장 강화\n\n` +
        `## 2. 전략적 인사이트\n\n` +
        `**조기노령연금 15% 급증의 의미**\n` +
        `이는 단순한 수치 증가가 아닙니다. 수급자들이 우리 시스템을 신뢰하고, 적극적으로 활용하고 있다는 증거입니다.\n\n` +
        `**문제:** 현행 수작업 중심 프로세스로는 향후 2년간 30% 이상 증가할 업무량을 감당하기 어렵습니다.\n\n` +
        `**해법:** AI 기반 자동화로 처리 시간 70% 단축 가능 (벤치마크: 일본 연금기구)\n\n` +
        `## 3. 혁신 제안\n\n` +
        `**1단계** (즉시): AI 심사 시스템 파일럿 (3개월)\n` +
        `**2단계** (3개월 후): 전사 확대 + 교육\n` +
        `**3단계** (6개월 후): 글로벌 Best Practice 달성\n\n` +
        `**ROI 예측**\n` +
        `• 투자: 10억원\n` +
        `• 절감: 연 50억원 (인건비 + 오류 감소)\n` +
        `• 회수기간: 2.4개월\n\n` +
        `## 4. 결론 및 요청\n\n` +
        `지금이 바로 **국민연금공단이 디지털 리더로 도약할 최적의 타이밍**입니다. AI 시스템 투자 승인을 적극 건의드립니다.\n` +
        `---\n수정이 필요하시면 말씀해주세요!`;
    }
  };

  const generateNotice = (request: string, style: string) => {
    const styleInfo = writingStyles.find(s => s.id === style);
    const stylePrefix = `${styleInfo?.emoji} **${styleInfo?.name} 스타일**`;

    if (style === 'formal') {
      return `${stylePrefix}로 안내문을 작성했습니다:\n\n` +
        `**[공지] AI 업무 지원 시스템 'CHAT NPS' 도입 안내**\n\n` +
        `안녕하십니까, 국민연금공단입니다.\n\n` +
        `업무 효율성 제고 및 디지털 전환을 위하여 AI 기반 업무 지원 시스템 'CHAT NPS'를 도입하게 되었음을 알려드립니다.\n\n` +
        `**1. 도입 목적**\n` +
        `- 문서 검색 및 법령 조회 업무 효율화\n` +
        `- 업무 문서 작성 지원을 통한 생산성 향상\n` +
        `- RAG 기반 정확한 정보 제공\n\n` +
        `**2. 주요 기능**\n` +
        `- RAG 기반 내부 문서 검색 및 질의응답\n` +
        `- 법령 해석 및 업무 상담 지원\n` +
        `- AI 보고서 자동 생성\n\n` +
        `**3. 운영 일정**\n` +
        `- 파일럿 운영 기간: 2026년 2월 1일 ~ 4월 30일 (3개월)\n` +
        `- 전사 확대 시행: 2026년 5월 1일 예정\n\n` +
        `**4. 교육 안내**\n` +
        `부서별 교육 일정은 추후 별도 공지할 예정이오니 참고하시기 바랍니다.\n\n` +
        `**5. 문의처**\n` +
        `- 담당부서: 정보화팀\n` +
        `- 연락처: 내선 1234\n\n` +
        `감사합니다.\n\n` +
        `2026년 1월 12일\n` +
        `국민연금공단 정보화팀\n` +
        `---\n수정이 필요하시면 말씀해주세요!`;
    } else if (style === 'friendly') {
      return `${stylePrefix}로 안내문을 작성했습니다:\n\n` +
        `**[공지] 새로운 AI 동료 'CHAT NPS' 소개합니다! 🤖**\n\n` +
        `안녕하세요, 여러분!\n\n` +
        `반가운 소식 하나 전해드려요. 업무를 더 편하게 도와줄 AI 친구 'CHAT NPS'가 우리 공단에 합류합니다! 😊\n\n` +
        `**CHAT NPS가 뭐하는 애인가요?**\n` +
        `• 📚 문서 찾기: "노령연금 관련 규정 찾아줘" → 바로 찾아줍니다!\n` +
        `• 💬 질문 답변: 업무 궁금한 거 물어보면 출처와 함께 답해줘요\n` +
        `• ✍️ 보고서 작성: "회의록 써줘" 하면 뚝딱 만들어줍니다\n\n` +
        `**언제부터 쓸 수 있나요?**\n` +
        `• 2월 1일부터 3개월간 테스트해봅니다\n` +
        `• 괜찮으면 5월부터 모두 함께 사용해요!\n\n` +
        `**사용법 어렵지 않나요?**\n` +
        `걱정 마세요! 각 부서별로 교육 예정이고요, 정말 쉬워서 5분이면 익힐 수 있어요.\n\n` +
        `**궁금한 점 있으시면?**\n` +
        `정보화팀(내선 1234)으로 언제든 연락주세요!\n\n` +
        `다들 기대해주시고, 많이 활용해주세요! 🎉\n\n` +
        `정보화팀 드림\n` +
        `---\n수정이 필요하시면 말씀해주세요!`;
    } else if (style === 'concise') {
      return `${stylePrefix}로 안내문을 작성했습니다:\n\n` +
        `**[공지] AI 시스템 'CHAT NPS' 도입**\n\n` +
        `**목적**\n` +
        `업무 효율화 및 생산성 향상\n\n` +
        `**기능**\n` +
        `• RAG 기반 문서 검색/질의응답\n` +
        `• 법령 해석 지원\n` +
        `• 보고서 자동 생성\n\n` +
        `**일정**\n` +
        `• 파일럿: 2026.2.1~4.30 (3개월)\n` +
        `• 전사 확대: 2026.5.1\n\n` +
        `**교육**\n` +
        `부서별 일정 추후 공지\n\n` +
        `**문의**\n` +
        `정보화팀 (내선 1234)\n\n` +
        `2026.1.12\n` +
        `정보화팀\n` +
        `---\n수정이 필요하시면 말씀해주세요!`;
    } else { // persuasive
      return `${stylePrefix}로 안내문을 작성했습니다:\n\n` +
        `**[필독] 업무 혁신의 시작, CHAT NPS가 여러분을 기다립니다**\n\n` +
        `안녕하세요,\n\n` +
        `**"하루에 문서 찾는 시간이 2시간이라면?"**\n` +
        `**"보고서 작성에 반나절이 걸린다면?"**\n\n` +
        `이제 그 시간을 70% 줄일 수 있습니다.\n\n` +
        `국민연금공단이 자랑스럽게 소개하는 AI 업무 지원 시스템 **'CHAT NPS'**는 단순한 도구가 아닙니다. 여러분의 **업무 파트너**입니다.\n\n` +
        `**왜 CHAT NPS인가?**\n\n` +
        `1. **정확성**: RAG 기술로 출처가 명확한 답변만 제공합니다\n` +
        `2. **신속성**: 수십 개 문서를 1초 만에 검색합니다\n` +
        `3. **편리성**: 말로 물어보면 글로 답해줍니다\n\n` +
        `**실제 사례** (일본 연금기구)\n` +
        `• 문서 검색 시간 75% 단축\n` +
        `• 보고서 작성 시간 60% 절감\n` +
        `• 직원 만족도 92%\n\n` +
        `**참여 방법**\n` +
        `2월 1일부터 3개월간 파일럿 운영에 참여하실 부서를 모집합니다. 먼저 경험하고, 동료들에게 전파해주세요.\n\n` +
        `**여러분의 적극적인 참여가 공단의 미래를 바꿉니다.**\n\n` +
        `문의: 정보화팀 (내선 1234)\n\n` +
        `함께 혁신을 만들어갑시다.\n\n` +
        `2026.1.12\n` +
        `정보화팀 드림\n` +
        `---\n수정이 필요하시면 말씀해주세요!`;
    }
  };

  const handleCopy = async (id: string, content: string) => {
    try {
      // 방법 1: 최신 Clipboard API 시도
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(content);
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
      textarea.value = content;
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

  const handleDownload = (content: string) => {
    try {
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `문서_${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('다운로드가 시작되었습니다.');
    } catch (err) {
      toast.error('다운로드에 실패했습니다.');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: '#f8f9fa' }}>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200 px-8 py-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="w-6 h-6" style={{ color: 'var(--nps-blue)' }} />
            <div>
              <h1 className="text-xl font-semibold" style={{ color: 'var(--nps-blue)' }}>보고서 작성</h1>
              <p className="text-gray-600 text-sm mt-1">업무에 특화된 글을 깔끔하게 작성해드립니다</p>
            </div>
          </div>
        </div>
      </header>

      <div className="h-[calc(100vh-140px)] flex flex-col">
        {/* 스타일 선택 바 */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b-2 px-8 py-6" style={{ borderColor: 'var(--nps-blue)' }}>
          <div className="flex items-center gap-2 mb-4">
            <Wand2 className="w-5 h-5" style={{ color: 'var(--nps-blue)' }} />
            <span className="font-bold text-lg" style={{ color: 'var(--nps-blue)' }}>✨ 글 스타일 선택</span>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {writingStyles.map((style) => {
              const Icon = style.icon;
              return (
                <button
                  key={style.id}
                  onClick={() => setSelectedStyle(style.id)}
                  className={`relative p-5 rounded-xl border-2 transition-all duration-200 text-left group hover:shadow-lg hover:scale-105 ${
                    selectedStyle === style.id
                      ? 'border-blue-500 shadow-xl scale-105'
                      : 'border-gray-200 hover:border-blue-300 shadow-sm'
                  }`}
                  style={{
                    backgroundColor: selectedStyle === style.id ? 'white' : '#FAFBFC'
                  }}
                >
                  {selectedStyle === style.id && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--nps-blue)' }}>
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`p-2.5 rounded-lg transition-all ${
                      selectedStyle === style.id ? 'shadow-md' : ''
                    }`} style={{ 
                      backgroundColor: selectedStyle === style.id ? style.color : 'rgba(0,0,0,0.05)',
                      color: selectedStyle === style.id ? 'white' : style.color
                    }}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-2xl">{style.emoji}</div>
                  </div>
                  <div>
                    <h3 className={`font-bold mb-1 transition-colors ${
                      selectedStyle === style.id ? 'text-blue-700' : 'text-gray-900'
                    }`} style={selectedStyle === style.id ? { color: 'var(--nps-blue)' } : {}}>
                      {style.name}
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed">{style.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 대화 영역 */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          <div className="max-w-4xl mx-auto space-y-4">
            {messages.map((message) => (
              <div 
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`max-w-3xl rounded-xl px-6 py-4 ${
                    message.role === 'user' 
                      ? 'text-white'
                      : 'bg-white border border-gray-100 shadow-sm'
                  }`}
                  style={message.role === 'user' ? { backgroundColor: 'var(--nps-blue)' } : {}}
                >
                  <div className="text-sm leading-relaxed whitespace-pre-line">
                    {message.content}
                  </div>
                  {message.role === 'assistant' && message.content.includes('---') && (
                    <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                      <button
                        onClick={() => handleCopy(message.id, message.content.split('---')[0])}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors text-xs"
                      >
                        {copiedId === message.id ? (
                          <>
                            <Check className="w-4 h-4 text-green-600" />
                            <span className="text-green-600 font-medium">복사됨</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 text-gray-600" />
                            <span className="text-gray-600">복사</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleDownload(message.content.split('---')[0])}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors text-xs"
                      >
                        <Download className="w-4 h-4 text-gray-600" />
                        <span className="text-gray-600">다운로드</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isGenerating && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-100 shadow-sm rounded-xl px-6 py-4">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" style={{ color: 'var(--nps-blue)' }} />
                    <span className="text-sm text-gray-600">작성 중...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* 입력 영역 */}
        <div className="bg-white border-t border-gray-200 px-8 py-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex gap-3 items-end">
              <div className="flex-1 relative">
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="작성하고 싶은 글의 형식과 내용을 입력하세요... (예: '급여팀에 1월 실적 보고 이메일 작성해줘')"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 resize-none"
                  style={{ '--tw-ring-color': 'var(--nps-blue)' } as any}
                  rows={3}
                />
                <div className="absolute bottom-2 right-2 text-xs text-gray-400">
                  Shift + Enter로 줄바꿈
                </div>
              </div>
              <button
                onClick={handleSend}
                disabled={!inputValue.trim() || isGenerating}
                className="px-6 py-3 text-white rounded-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-semibold"
                style={{ backgroundColor: 'var(--nps-blue)', height: 'fit-content' }}
              >
                <Send className="w-5 h-5" />
                <span>전송</span>
              </button>
            </div>
            
            {/* 예시 질문 */}
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4" style={{ color: 'var(--nps-blue)' }} />
                <span className="text-sm font-medium text-gray-700">빠른 시작</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: '📧 급여팀에 이메일 작성', value: '급여팀에 이메일 작성', color: '#0088CC' },
                  { label: '📝 회의록 작성', value: '회의록 작성', color: '#00C73C' },
                  { label: '📊 월간 보고서 작성', value: '월간 보고서 작성', color: '#FF5900' },
                  { label: '📢 시스템 도입 안내문', value: '시스템 도입 안내문', color: '#9B59B6' }
                ].map((example) => (
                  <button
                    key={example.value}
                    onClick={() => setInputValue(example.value)}
                    className="text-sm px-4 py-3 rounded-lg border-2 border-gray-200 hover:border-blue-300 bg-white hover:bg-blue-50 transition-all text-left font-medium text-gray-700 hover:text-blue-700"
                  >
                    {example.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}