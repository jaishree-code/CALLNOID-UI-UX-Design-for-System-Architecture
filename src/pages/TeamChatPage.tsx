import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { FileText, Hash, Paperclip, Search, Send, User } from 'lucide-react';
import { usePortal } from '../context/PortalContext';

export function TeamChatPage() {
  const {
    user,
    channels,
    messages,
    files,
    sendMessage,
    markChannelRead,
    setActivePage,
    setSelectedFileId,
  } = usePortal();

  const [activeChannelId, setActiveChannelId] = useState<string>(channels[0]?.id ?? 'ch-hardware');
  const [channelQuery, setChannelQuery] = useState('');
  const [draft, setDraft] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedAttachmentId, setSelectedAttachmentId] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const activeChannel = channels.find((c) => c.id === activeChannelId) ?? channels[0];

  useEffect(() => {
    markChannelRead(activeChannelId);
  }, [activeChannelId, markChannelRead]);

  const filteredChannels = useMemo(() => {
    const q = channelQuery.trim().toLowerCase();
    if (!q) return channels;
    return channels.filter((c) => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));
  }, [channelQuery, channels]);

  const channelMessages = useMemo(
    () => messages.filter((m) => m.channelId === activeChannelId),
    [activeChannelId, messages]
  );

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [channelMessages.length, activeChannelId]);

  const attachedFile = selectedAttachmentId ? files.find((f) => f.id === selectedAttachmentId) : undefined;

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim() && !attachedFile) return;
    sendMessage(
      activeChannelId,
      draft.trim() || `Shared ${attachedFile?.name}`,
      attachedFile
        ? { name: attachedFile.name, sizeLabel: attachedFile.sizeLabel, fileId: attachedFile.id }
        : undefined
    );
    setDraft('');
    setSelectedAttachmentId(null);
    setPickerOpen(false);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[#F2F4F3]">Team Chat</h2>
        <p className="mt-1 text-[14px] text-[#9CA6A0]">
          Direct engineering threads and hardware validation channels with inline file references.
        </p>
      </div>

      <div className="rounded-xl bg-[#151917] border border-[#232A26] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[600px] lg:h-[calc(100vh-220px)]">
        {/* Channel Sidebar */}
        <aside className="lg:col-span-4 xl:col-span-3 border-b lg:border-b-0 lg:border-r border-[#232A26] bg-[#101312] flex flex-col">
          <div className="p-3 border-b border-[#232A26]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#6C7670] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={channelQuery}
                onChange={(e) => setChannelQuery(e.target.value)}
                placeholder="Filter channels..."
                className="w-full h-9 pl-8 pr-3 rounded-lg bg-[#151917] border border-[#232A26] text-[13px] text-[#F2F4F3] placeholder-[#5F6963] focus:outline-none focus:border-[#22C55E]"
              />
            </div>
          </div>

          <div className="p-2.5 space-y-4 overflow-y-auto flex-1">
            <div className="space-y-0.5">
              <div className="px-2.5 py-1 text-[11px] font-medium text-[#6C7670]">Channels</div>
              {filteredChannels
                .filter((c) => c.kind === 'channel')
                .map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setActiveChannelId(ch.id)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[13px] transition-colors ${
                      ch.id === activeChannelId
                        ? 'bg-[#22C55E]/12 text-[#4ADE80] font-medium'
                        : 'text-[#A6B0AA] hover:text-[#F2F4F3] hover:bg-[#191E1B]'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Hash className="w-3.5 h-3.5 shrink-0 opacity-75" />
                      <span className="truncate">{ch.name}</span>
                    </span>
                    {ch.unread > 0 && (
                      <span className="font-mono text-[11px] text-[#4ADE80] tabular-nums">{ch.unread}</span>
                    )}
                  </button>
                ))}
            </div>

            <div className="space-y-0.5">
              <div className="px-2.5 py-1 text-[11px] font-medium text-[#6C7670]">Direct Messages</div>
              {filteredChannels
                .filter((c) => c.kind === 'dm')
                .map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setActiveChannelId(ch.id)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[13px] transition-colors ${
                      ch.id === activeChannelId
                        ? 'bg-[#22C55E]/12 text-[#4ADE80] font-medium'
                        : 'text-[#A6B0AA] hover:text-[#F2F4F3] hover:bg-[#191E1B]'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <User className="w-3.5 h-3.5 shrink-0 opacity-75" />
                      <span className="truncate">{ch.name}</span>
                    </span>
                    {ch.unread > 0 && (
                      <span className="font-mono text-[11px] text-[#4ADE80] tabular-nums">{ch.unread}</span>
                    )}
                  </button>
                ))}
            </div>
          </div>
        </aside>

        {/* Thread Viewport */}
        <section className="lg:col-span-8 xl:col-span-9 flex flex-col min-h-[460px]">
          <div className="px-5 py-3.5 border-b border-[#232A26] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {activeChannel?.kind === 'channel' ? (
                  <Hash className="w-4 h-4 text-[#22C55E] shrink-0" />
                ) : (
                  <User className="w-4 h-4 text-[#22C55E] shrink-0" />
                )}
                <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3] truncate">
                  {activeChannel?.name}
                </h3>
              </div>
              <p className="text-[12px] text-[#6C7670] truncate mt-0.5">{activeChannel?.description}</p>
            </div>
            {activeChannel?.memberCount && (
              <span className="text-[12px] text-[#6C7670] tabular-nums whitespace-nowrap shrink-0">
                {activeChannel.memberCount} members
              </span>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
            {channelMessages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-center text-[13px] text-[#6C7670]">
                No messages yet in {activeChannel?.name}. Start the conversation below.
              </div>
            ) : (
              channelMessages.map((msg) => {
                const isSelf = msg.senderEmail === user?.email;
                return (
                  <div key={msg.id} className="flex items-start gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-display text-[11px] font-semibold shrink-0 border ${
                        isSelf
                          ? 'bg-[#22C55E]/15 border-[#22C55E]/30 text-[#4ADE80]'
                          : 'bg-[#1D2320] border-[#2C3530] text-[#E3E8E5]'
                      }`}
                    >
                      {msg.senderName
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-[13px] font-semibold text-[#F2F4F3]">{msg.senderName}</span>
                        <span className="text-[11px] text-[#6C7670] capitalize">{msg.senderRole}</span>
                        <span className="text-[11px] text-[#6C7670] font-mono tabular-nums">{msg.timestamp}</span>
                      </div>
                      <p className="mt-1 text-[13.5px] leading-relaxed text-[#CFD6D2] max-w-[70ch]">{msg.content}</p>
                      {msg.attachment && (
                        <button
                          type="button"
                          onClick={() => {
                            if (msg.attachment?.fileId) {
                              setSelectedFileId(msg.attachment.fileId);
                              setActivePage('search-file');
                            }
                          }}
                          className="mt-2 inline-flex items-center gap-2.5 px-3 py-2 rounded-lg bg-[#101312] border border-[#262E29] hover:border-[#394840] text-left transition-colors"
                        >
                          <FileText className="w-4 h-4 text-[#22C55E] shrink-0" />
                          <div>
                            <div className="font-mono text-[12px] text-[#E3E8E5]">{msg.attachment.name}</div>
                            <div className="text-[11px] text-[#6C7670] tabular-nums">
                              {msg.attachment.sizeLabel} · Open in Search File
                            </div>
                          </div>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Composer */}
          <div className="p-4 border-t border-[#232A26] bg-[#101312] space-y-2.5">
            {attachedFile && (
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#151917] border border-[#2B332E] text-[12px]">
                <span className="font-mono text-[#4ADE80] truncate">{attachedFile.name} ({attachedFile.sizeLabel})</span>
                <button
                  type="button"
                  onClick={() => setSelectedAttachmentId(null)}
                  className="text-[#8C9690] hover:text-[#F2F4F3]"
                >
                  Remove
                </button>
              </div>
            )}

            {pickerOpen && (
              <div className="p-2.5 rounded-lg bg-[#151917] border border-[#2B332E] max-h-40 overflow-y-auto space-y-1">
                <div className="px-2 pb-1 text-[11px] text-[#6C7670]">Attach file from portal repository</div>
                {files.slice(0, 6).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setSelectedAttachmentId(f.id);
                      setPickerOpen(false);
                    }}
                    className="w-full px-2 py-1.5 rounded-md hover:bg-[#212724] flex items-center justify-between text-left text-[12px]"
                  >
                    <span className="font-mono text-[#E3E8E5] truncate">{f.name}</span>
                    <span className="text-[#6C7670] tabular-nums shrink-0 ml-2">{f.sizeLabel}</span>
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleSend} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPickerOpen((prev) => !prev)}
                className="h-10 w-10 rounded-lg border border-[#262E29] bg-[#151917] text-[#9CA6A0] hover:text-[#F2F4F3] hover:bg-[#1E2421] flex items-center justify-center shrink-0 transition-colors"
                aria-label="Attach portal file"
              >
                <Paperclip className="w-4 h-4" />
              </button>
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Message ${activeChannel?.kind === 'channel' ? '#' : ''}${activeChannel?.name}...`}
                className="flex-1 h-10 px-3.5 rounded-lg bg-[#151917] border border-[#232A26] text-[13px] text-[#F2F4F3] placeholder-[#5F6963] focus:outline-none focus:border-[#22C55E]"
              />
              <button
                type="submit"
                className="h-10 px-4 rounded-lg bg-[#22C55E] hover:bg-[#1EB054] text-[#07110B] text-[13px] font-semibold flex items-center gap-2 shrink-0 transition-colors whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
