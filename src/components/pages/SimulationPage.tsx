import { useState, useRef, useEffect, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button, Textarea, LoadingSpinner, Input, Modal } from '../ui';
import { useApp } from '../../stores/AppContext';
import type { Message } from '../../types';

export function SimulationPage() {
  const navigate = useNavigate();
  const {
    profile,
    activeChat,
    sendMessage,
    createNewChat,
    isLoading,
    chats,
    setActiveChat,
    deleteChat,
    addContextNode,
    removeContextNode
  } = useApp();
  
  const [input, setInput] = useState('');
  const [showSidebar, setShowSidebar] = useState(true);
  const [showKnowledgeModal, setShowKnowledgeModal] = useState(false);
  const [newNode, setNewNode] = useState<{ title: string; content: string; type: 'note' | 'link' | 'document' }>({
    title: '',
    content: '',
    type: 'note'
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages]);

  useEffect(() => {
    if (!profile) {
      navigate('/');
    } else if (!activeChat) {
      createNewChat();
    }
  }, [profile, activeChat]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const content = input.trim();
    setInput('');
    await sendMessage(content);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!profile) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const handleAddNode = () => {
    if (!newNode.title || !newNode.content) return;
    addContextNode(newNode);
    setNewNode({ title: '', content: '', type: 'note' });
    setShowKnowledgeModal(false);
  };

  return (
    <div className="min-h-screen bg-bg-primary flex">
      {/* Sidebar */}
      <div className={`${showSidebar ? 'w-80' : 'w-0'} transition-all duration-300 overflow-hidden bg-bg-secondary border-r border-border flex flex-col`}>
        <div className="p-4 w-80 flex-1 overflow-y-auto">
          <div className="flex items-center gap-3 mb-6">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt={profile.name} className="w-10 h-10 rounded-full object-cover border border-accent-primary/50" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-accent-primary flex items-center justify-center text-bg-primary font-bold">
                {profile.name[0]}
              </div>
            )}
            <div>
              <h2 className="text-text-primary font-semibold truncate max-w-[160px]">{profile.name}</h2>
              <p className="text-xs text-text-secondary">Digital Twin</p>
            </div>
          </div>

          <Button onClick={createNewChat} className="w-full mb-6 py-2" size="sm">
            New Conversation
          </Button>

          <div className="mb-8">
            <h3 className="text-xs font-heading text-text-secondary uppercase tracking-wider mb-3 px-2">Conversations</h3>
            <div className="space-y-1">
              {chats.map(chat => (
                <div
                  key={chat.id}
                  className={`p-2 px-3 rounded-lg cursor-pointer flex items-center justify-between group transition-colors ${
                    activeChat?.id === chat.id ? 'bg-accent-primary/10 border border-accent-primary/30' : 'hover:bg-bg-tertiary'
                  }`}
                  onClick={() => setActiveChat(chat.id)}
                >
                  <span className={`text-sm truncate ${activeChat?.id === chat.id ? 'text-accent-primary' : 'text-text-secondary group-hover:text-text-primary'}`}>
                    {chat.title}
                  </span>
                  <button
                    onClick={e => { e.stopPropagation(); deleteChat(chat.id); }}
                    className="opacity-0 group-hover:opacity-100 text-text-secondary hover:text-error transition-all"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3 px-2">
              <h3 className="text-xs font-heading text-text-secondary uppercase tracking-wider">Knowledge Base</h3>
              <button
                onClick={() => setShowKnowledgeModal(true)}
                className="text-accent-primary hover:text-accent-primary/80 transition-colors"
                title="Add Context Node"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>

            <div className="space-y-2">
              {activeChat?.contextNodes.map(node => (
                <div key={node.id} className="p-3 rounded-lg bg-bg-tertiary/30 border border-border group">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-accent-tertiary uppercase">{node.type}</span>
                    <button
                      onClick={() => removeContextNode(node.id)}
                      className="opacity-0 group-hover:opacity-100 text-text-secondary hover:text-error transition-all"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <h4 className="text-sm font-medium text-text-primary mb-1">{node.title}</h4>
                  <p className="text-xs text-text-secondary line-clamp-2">{node.content}</p>
                </div>
              ))}
              {(!activeChat?.contextNodes || activeChat.contextNodes.length === 0) && (
                <p className="text-xs text-text-secondary italic px-2">No context nodes added.</p>
              )}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-border bg-bg-tertiary/20">
          <Button variant="ghost" className="w-full flex items-center justify-center gap-2" size="sm" onClick={() => navigate('/settings')}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Settings
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 bg-bg-secondary border-b border-border flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="p-2 text-text-secondary hover:text-accent-primary transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h1 className="text-xl font-heading text-accent-primary">Simulation</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-text-secondary">
              {profile.preferredProvider} - {profile.preferredModel.split('/').pop()}
            </span>
            <Button variant="ghost" size="sm" onClick={() => navigate('/settings')}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </Button>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeChat?.messages.length === 0 && (
            <div className="text-center py-12">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-accent-primary/20 flex items-center justify-center">
                <span className="text-3xl">👤</span>
              </div>
              <h2 className="text-xl font-heading text-text-primary mb-2">Your Digital Twin</h2>
              <p className="text-text-secondary max-w-md mx-auto">
                Start a conversation with your parallel consciousness. Ask anything - your twin will respond in your unique voice and perspective.
              </p>
            </div>
          )}

          {activeChat?.messages.map(msg => (
            <MessageBubble key={msg.id} message={msg} />
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-text-secondary">
              <LoadingSpinner size="sm" />
              <span>Your twin is thinking...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 bg-bg-secondary border-t border-border shadow-[0_-10px_20px_rgba(0,0,0,0.3)]">
          <div className="max-w-4xl mx-auto flex gap-3 items-end">
            <div className="flex-1 bg-bg-tertiary/50 border border-border rounded-2xl focus-within:border-accent-primary/50 transition-colors p-1 flex items-end">
              <Textarea
                ref={inputRef}
                value={input}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Message ${profile.name}...`}
                className="bg-transparent border-none focus:ring-0 min-h-[44px] py-2.5"
                rows={1}
              />
              <div className="p-1">
                <Button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  variant="primary"
                  size="sm"
                  className="rounded-xl w-10 h-10 p-0 flex items-center justify-center"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-bg-primary border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Knowledge Modal */}
        <Modal
          isOpen={showKnowledgeModal}
          onClose={() => setShowKnowledgeModal(false)}
          title="Add Knowledge Node"
        >
          <div className="space-y-4">
            <Input
              label="Title"
              placeholder="e.g., Personal Manifesto, Research Paper..."
              value={newNode.title}
              onChange={e => setNewNode(prev => ({ ...prev, title: e.target.value }))}
            />
            <div>
              <label className="block text-sm font-semibold text-text-secondary mb-2">Type</label>
              <div className="flex gap-2">
                {['note', 'link', 'document'].map(t => (
                  <button
                    key={t}
                    onClick={() => setNewNode(prev => ({ ...prev, type: t as 'note' | 'link' | 'document' }))}
                    className={`flex-1 py-2 rounded-lg border text-sm capitalize transition-all ${
                      newNode.type === t ? 'bg-accent-tertiary/20 border-accent-tertiary text-accent-tertiary' : 'bg-bg-tertiary border-border text-text-secondary hover:border-border/80'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <Textarea
              label="Content"
              placeholder="Paste content or summary here..."
              rows={5}
              value={newNode.content}
              onChange={e => setNewNode(prev => ({ ...prev, content: e.target.value }))}
            />
            <div className="flex gap-3 pt-2">
              <Button variant="ghost" className="flex-1" onClick={() => setShowKnowledgeModal(false)}>Cancel</Button>
              <Button variant="primary" className="flex-1" onClick={handleAddNode} disabled={!newNode.title || !newNode.content}>Add Node</Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[70%] p-4 rounded-2xl bg-accent-primary/10 border border-accent-primary/20 text-text-primary shadow-sm">
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
      </div>
    );
  }

  const parsed = message.parsedResponse;

  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] sm:max-w-[75%]">
        {parsed ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {parsed.primary && (
                <div className="p-3 rounded-xl bg-bg-tertiary/40 border border-accent-secondary/20 border-l-4 border-l-accent-secondary">
                  <div className="text-[10px] text-accent-secondary font-heading uppercase tracking-widest mb-1.5 font-bold">Primary Cognition</div>
                  <div className="text-sm text-text-secondary leading-relaxed">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{parsed.primary}</ReactMarkdown>
                  </div>
                </div>
              )}
              {parsed.meta && (
                <div className="p-3 rounded-xl bg-bg-tertiary/40 border border-accent-tertiary/20 border-l-4 border-l-accent-tertiary">
                  <div className="text-[10px] text-accent-tertiary font-heading uppercase tracking-widest mb-1.5 font-bold">Meta Reflection</div>
                  <div className="text-sm text-text-secondary leading-relaxed">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{parsed.meta}</ReactMarkdown>
                  </div>
                </div>
              )}
            </div>

            {parsed.response && (
              <div className="p-5 rounded-2xl bg-bg-secondary border border-accent-primary/20 shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-10">
                  <svg className="w-12 h-12 text-accent-primary" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14.017 21L14.017 18C14.017 16.8954 13.1216 16 12.017 16L9.01705 16C7.91248 16 7.01705 16.8954 7.01705 18L7.01705 21L4.01705 21L4.01705 11L1.01705 11L1.01705 21L1.01705 21ZM17.017 21L17.017 11L20.017 11L20.017 21L17.017 21ZM10.5171 3C10.5171 2.44772 10.9648 2 11.5171 2L12.5171 2C13.0694 2 13.5171 2.44772 13.5171 3V5H10.5171V3ZM10.5171 7H13.5171V9H10.5171V7ZM15.0171 7H18.0171C18.5693 7 19.0171 7.44772 19.0171 8V9C19.0171 9.55228 18.5693 10 18.0171 10H15.0171V7ZM6.01705 7H9.01705V10H6.01705C5.46477 10 5.01705 9.55228 5.01705 9V8C5.01705 7.44772 5.46477 7 6.01705 7Z" />
                  </svg>
                </div>
                <div className="text-xs text-accent-primary font-heading uppercase tracking-widest mb-3 font-bold flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-accent-primary animate-pulse"></span>
                  Response
                </div>
                <div className="text-text-primary leading-relaxed prose prose-invert max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{parsed.response}</ReactMarkdown>
                </div>
              </div>
            )}

            {parsed.sketch && !message.imageUrl && (
              <div className="p-4 rounded-xl bg-bg-tertiary/20 border border-border border-dashed">
                <div className="text-[10px] text-text-secondary font-heading uppercase tracking-widest mb-2">Generating Sketch...</div>
                <p className="text-xs text-text-secondary italic leading-relaxed">{parsed.sketch}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="p-5 rounded-2xl bg-bg-secondary border border-border text-text-primary shadow-sm leading-relaxed">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
          </div>
        )}

        {message.imageUrl && (
          <div className="mt-4 group relative">
            <img
              src={message.imageUrl}
              alt="Simulation Visual"
              className="max-w-full rounded-2xl border border-accent-primary/20 shadow-2xl transition-transform duration-500 group-hover:scale-[1.01]"
            />
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-bg-primary/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
              <p className="text-xs text-white font-medium">Digital Twin Visualization</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}