import { useState, useRef, useEffect, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Textarea, LoadingSpinner } from '../ui';
import { useApp } from '../../stores/AppContext';
import type { Message } from '../../types';

export function SimulationPage() {
  const navigate = useNavigate();
  const { profile, activeChat, sendMessage, createNewChat, isLoading, chats, setActiveChat, deleteChat } = useApp();
  
  const [input, setInput] = useState('');
  const [showSidebar, setShowSidebar] = useState(false);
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

  return (
    <div className="min-h-screen bg-bg-primary flex">
      {/* Sidebar */}
      <div className={`${showSidebar ? 'w-64' : 'w-0'} transition-all duration-300 overflow-hidden bg-bg-secondary border-r border-border`}>
        <div className="p-4 w-64">
          <div className="flex items-center gap-3 mb-6">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt={profile.name} className="w-10 h-10 rounded-full" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-accent-primary flex items-center justify-center text-bg-primary font-bold">
                {profile.name[0]}
              </div>
            )}
            <div>
              <h2 className="text-text-primary font-semibold">{profile.name}</h2>
              <p className="text-xs text-text-secondary">Digital Twin</p>
            </div>
          </div>

          <Button onClick={createNewChat} className="w-full mb-4">
            New Conversation
          </Button>

          <div className="space-y-2">
            <h3 className="text-sm text-text-secondary mb-2">Conversations</h3>
            {chats.map(chat => (
              <div
                key={chat.id}
                className={`p-2 rounded-lg cursor-pointer flex items-center justify-between group ${
                  activeChat?.id === chat.id ? 'bg-bg-tertiary border border-accent-primary' : 'hover:bg-bg-tertiary'
                }`}
                onClick={() => setActiveChat(chat.id)}
              >
                <span className="text-sm text-text-primary truncate">{chat.title}</span>
                <button
                  onClick={e => { e.stopPropagation(); deleteChat(chat.id); }}
                  className="opacity-0 group-hover:opacity-100 text-error hover:text-error/80"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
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
        <div className="p-4 bg-bg-secondary border-t border-border">
          <div className="flex gap-2">
            <Textarea
              ref={inputRef}
              value={input}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message your digital twin..."
              className="flex-1 resize-none"
              rows={1}
            />
            <Button onClick={handleSend} disabled={!input.trim() || isLoading}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[70%] p-4 rounded-xl bg-accent-primary/20 border border-accent-primary/30 text-text-primary">
          <p>{message.content}</p>
        </div>
      </div>
    );
  }

  const parsed = message.parsedResponse;

  return (
    <div className="flex justify-start">
      <div className="max-w-[80%]">
        {parsed ? (
          <div className="space-y-3">
            {parsed.primary && (
              <div className="p-3 rounded-lg bg-bg-tertiary/50 border-l-2 border-accent-secondary">
                <div className="text-xs text-accent-secondary font-semibold mb-1">[[PRIMARY]]</div>
                <p className="text-sm text-text-secondary">{parsed.primary}</p>
              </div>
            )}
            {parsed.meta && (
              <div className="p-3 rounded-lg bg-bg-tertiary/50 border-l-2 border-accent-tertiary">
                <div className="text-xs text-accent-tertiary font-semibold mb-1">[[META]]</div>
                <p className="text-sm text-text-secondary">{parsed.meta}</p>
              </div>
            )}
            {parsed.response && (
              <div className="p-4 rounded-lg bg-bg-secondary border border-accent-primary/30">
                <div className="text-xs text-accent-primary font-semibold mb-2">[[RESPONSE]]</div>
                <p className="text-text-primary">{parsed.response}</p>
              </div>
            )}
            {parsed.sketch && (
              <div className="p-3 rounded-lg bg-bg-tertiary border border-border">
                <div className="text-xs text-accent-primary font-semibold mb-2">[[SKETCH]]</div>
                <p className="text-sm text-text-secondary italic">{parsed.sketch}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 rounded-lg bg-bg-secondary border border-border text-text-primary">
            {message.content}
          </div>
        )}

        {message.imageUrl && (
          <div className="mt-3">
            <img src={message.imageUrl} alt="Generated" className="max-w-full rounded-lg border border-accent-primary/30" />
          </div>
        )}
      </div>
    </div>
  );
}