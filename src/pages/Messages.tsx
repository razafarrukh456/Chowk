import React, { useState, useEffect, useRef } from 'react';
import { Send, Phone, Video, Info, MoreVertical, Search, Paperclip, File as FileIcon, X, Image as ImageIcon } from 'lucide-react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  doc, 
  updateDoc, 
  getDoc,
  setDoc,
  limit
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { cn } from '@/src/lib/utils';

const ChatListItem = ({ chatId, otherUser, lastMsg, time, active, online, unreadCount, onClick }: any) => (
  <div 
    onClick={() => onClick(chatId)}
    className={cn(
      "flex items-center gap-3 p-4 border-b border-slate-100 cursor-pointer transition-colors hover:bg-slate-50",
      active && "bg-blue-50/50"
    )}
  >
    <div className="relative">
      <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-500 overflow-hidden">
        {otherUser?.photoUrl ? (
          <img src={otherUser.photoUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          otherUser?.name?.split(' ').map((n: string) => n[0]).join('') || '?'
        )}
      </div>
      {online && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>}
    </div>
    <div className="flex-1 overflow-hidden">
      <div className="flex justify-between items-center mb-0.5">
        <h3 className="text-sm font-bold text-slate-900 truncate">{otherUser?.name || 'Loading...'}</h3>
        <span className="text-[10px] text-slate-400">{time}</span>
      </div>
      <div className="flex justify-between items-center">
        <p className="text-xs text-slate-500 truncate flex-1">{lastMsg || 'No messages yet'}</p>
        {unreadCount > 0 && (
          <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-2">
            {unreadCount}
          </span>
        )}
      </div>
    </div>
  </div>
);

const MessageBubble = ({ text, time, sent, file }: any) => (
  <div className={cn(
    "flex flex-col mb-4 max-w-[80%]",
    sent ? "items-end ml-auto" : "items-start"
  )}>
    <div className={cn(
      "px-4 py-2.5 rounded-2xl text-sm shadow-sm",
      sent ? "bg-blue-600 text-white rounded-tr-none" : "bg-white text-slate-800 border border-slate-100 rounded-tl-none"
    )}>
      {file && (
        <div className={cn(
          "mb-2 p-2 rounded-lg flex items-center gap-3",
          sent ? "bg-blue-500/50" : "bg-slate-50"
        )}>
          {file.type?.startsWith('image/') ? (
            <div className="relative group">
               <img src={file.url} alt="Shared attachment" className="max-h-48 rounded cursor-pointer hover:opacity-90" />
            </div>
          ) : (
            <>
              <FileIcon className="w-5 h-5 flex-shrink-0" />
              <div className="flex-1 truncate">
                <p className="text-xs font-bold truncate">{file.name}</p>
                <p className="text-[10px] opacity-70">Blueprint/Document</p>
              </div>
            </>
          )}
        </div>
      )}
      {text}
    </div>
    <span className="text-[10px] text-slate-400 mt-1">{time}</span>
  </div>
);

export const MessagesPage = () => {
  const [msg, setMsg] = useState('');
  const [chats, setChats] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [otherUsers, setOtherUsers] = useState<Record<string, any>>({});
  const [pendingFile, setPendingFile] = useState<{file: File, preview: string} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'chats'), 
      where('participants', 'array-contains', auth.currentUser.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chatData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setChats(chatData);

      // Fetch profiles for other participants
      chatData.forEach(async (chat: any) => {
        const otherId = chat.participants.find((p: string) => p !== auth.currentUser?.uid);
        if (otherId && !otherUsers[otherId]) {
          const path = `users/${otherId}`;
          try {
            const userDoc = await getDoc(doc(db, 'users', otherId));
            if (userDoc.exists()) {
              setOtherUsers(prev => ({ ...prev, [otherId]: userDoc.data() }));
            }
          } catch (error) {
            handleFirestoreError(error, OperationType.GET, path);
          }
        }
      });
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'chats');
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!activeChatId) return;

    const q = query(
      collection(db, 'chats', activeChatId, 'messages'),
      orderBy('timestamp', 'asc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      
      // Reset unread count for this chat
      if (auth.currentUser) {
        const path = `chats/${activeChatId}`;
        const chatRef = doc(db, 'chats', activeChatId);
        updateDoc(chatRef, {
          [`unreadCount.${auth.currentUser.uid}`]: 0
        }).catch(error => {
          handleFirestoreError(error, OperationType.UPDATE, path);
        });
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `chats/${activeChatId}/messages`);
    });

    return () => unsubscribe();
  }, [activeChatId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!msg.trim() && !pendingFile) || !activeChatId || !auth.currentUser) return;

    try {
      const chatRef = doc(db, 'chats', activeChatId);
      const messagesRef = collection(db, 'chats', activeChatId, 'messages');
      const currentMsg = msg;
      const currentFile = pendingFile;
      
      setMsg('');
      setPendingFile(null);

      // Add message
      await addDoc(messagesRef, {
        id: crypto.randomUUID(),
        senderId: auth.currentUser.uid,
        text: currentMsg,
        timestamp: Date.now(),
        ...(currentFile && {
          fileUrl: currentFile.preview, // In prod, this would be a Storage URL
          fileName: currentFile.file.name,
          fileType: currentFile.file.type
        })
      });

      // Update chat last message and unread counts
      let chatSnap;
      try {
        chatSnap = await getDoc(chatRef);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `chats/${activeChatId}`);
      }

      if (chatSnap && chatSnap.exists()) {
        const data = chatSnap.data();
        const otherId = data.participants.find((p: string) => p !== auth.currentUser?.uid);
        const newUnread = { ...data.unreadCount };
        if (otherId) {
          newUnread[otherId] = (newUnread[otherId] || 0) + 1;
        }

        try {
          await updateDoc(chatRef, {
            lastMessage: currentMsg || (currentFile ? "Sent a file" : ""),
            lastSenderId: auth.currentUser.uid,
            unreadCount: newUnread,
            updatedAt: Date.now()
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `chats/${activeChatId}`);
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `chats/${activeChatId}/messages`);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPendingFile({
          file,
          preview: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const activeChat = chats.find(c => c.id === activeChatId);
  const otherParticipantId = activeChat?.participants.find((p: string) => p !== auth.currentUser?.uid);
  const otherUser = otherParticipantId ? otherUsers[otherParticipantId] : null;

  return (
    <div className="flex h-[calc(100vh-64px)] bg-slate-50 overflow-hidden">
      {/* Sidebar - Chat List */}
      <div className="w-80 border-r border-slate-200 bg-white flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-100">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search messages..." 
              className="w-full pl-9 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {chats.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-400">No conversations yet</p>
            </div>
          ) : (
            chats.map(chat => (
              <ChatListItem 
                key={chat.id}
                chatId={chat.id}
                otherUser={otherUsers[chat.participants.find((p: string) => p !== auth.currentUser?.uid) || '']}
                lastMsg={chat.lastMessage}
                time={chat.updatedAt ? new Date(chat.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                active={activeChatId === chat.id}
                online={otherUsers[chat.participants.find((p: string) => p !== auth.currentUser?.uid) || '']?.isOnline}
                unreadCount={chat.unreadCount?.[auth.currentUser?.uid || ''] || 0}
                onClick={setActiveChatId}
              />
            ))
          )}
        </div>
      </div>
      
      {/* Chat Window */}
      <div className="flex-1 flex flex-col bg-slate-50 relative">
        {activeChatId ? (
          <>
            {/* Header */}
            <div className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-500 text-sm overflow-hidden text-center leading-10 uppercase">
                  {otherUser?.photoUrl ? (
                    <img src={otherUser.photoUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    otherUser?.name?.split(' ').map((n: string) => n[0]).join('') || '?'
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{otherUser?.name || 'Loading...'}</h3>
                  <p className={cn(
                    "text-[10px] font-medium",
                    otherUser?.isOnline ? "text-green-500" : "text-slate-400"
                  )}>
                    {otherUser?.isOnline ? "Online" : "Offline"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50"><Phone className="w-5 h-5" /></button>
                <button className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50"><Video className="w-5 h-5" /></button>
                <button className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50"><Info className="w-5 h-5" /></button>
                <button className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50"><MoreVertical className="w-5 h-5" /></button>
              </div>
            </div>
            
            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 scrollbar-hide">
              <div className="flex justify-center mb-8">
                <span className="text-[10px] bg-slate-200 text-slate-500 px-3 py-1 rounded-full font-bold uppercase tracking-wider">
                  Conversation Started
                </span>
              </div>
              
              {messages.map(m => (
                <MessageBubble 
                  key={m.id}
                  text={m.text}
                  sent={m.senderId === auth.currentUser?.uid}
                  time={new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  file={m.fileUrl ? { url: m.fileUrl, name: m.fileName, type: m.fileType } : null}
                />
              ))}
            </div>
            
            {/* Input */}
            <div className="p-4 bg-white border-t border-slate-100">
              {pendingFile && (
                <div className="mb-4 p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {pendingFile.file.type.startsWith('image/') ? (
                      <img src={pendingFile.preview} alt="" className="w-12 h-12 rounded object-cover" />
                    ) : (
                      <FileIcon className="w-8 h-8 text-slate-400" />
                    )}
                    <div>
                      <p className="text-xs font-bold text-slate-900">{pendingFile.file.name}</p>
                      <p className="text-[10px] text-slate-500">{(pendingFile.file.size / 1024).toFixed(1)} KB • Ready to send</p>
                    </div>
                  </div>
                  <button onClick={() => setPendingFile(null)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
              <form className="flex items-center gap-3 bg-slate-100 p-2 pl-4 rounded-2xl" onSubmit={handleSendMessage}>
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  <Paperclip className="w-5 h-5" />
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileSelect} 
                  className="hidden" 
                  accept="image/*,.pdf,.doc,.docx"
                />
                <input 
                  type="text" 
                  value={msg}
                  onChange={(e) => setMsg(e.target.value)}
                  placeholder="Type your message..." 
                  className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-1"
                />
                <button 
                  disabled={!msg.trim() && !pendingFile}
                  className="bg-blue-600 text-white p-2.5 rounded-xl shadow-lg hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 disabled:scale-100"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-white">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <Send className="w-10 h-10 text-slate-300" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Your Messages</h2>
            <p className="text-slate-500 max-w-sm">Select a conversation from the sidebar to start messaging with contractors and clients.</p>
          </div>
        )}
      </div>
    </div>
  );
};
