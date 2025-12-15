import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Zap, Users, Coffee, BookOpen, Gamepad2, MapPin, Clock,
  X, Check, Send, Trophy, Star, Sparkles, MessageCircle, Shield,
  Crown, Award
} from 'lucide-react';
import './App.css';

const CATEGORIES = [
  { id: 'sports', name: 'Sports', icon: Zap, gradient: 'gradient-cyan-blue', glow: 'glow-cyan' },
  { id: 'food', name: 'Food', icon: Coffee, gradient: 'gradient-orange-red', glow: 'glow-orange' },
  { id: 'study', name: 'Study', icon: BookOpen, gradient: 'gradient-green-emerald', glow: 'glow-green' },
  { id: 'chill', name: 'Chill', icon: Gamepad2, gradient: 'gradient-purple-pink', glow: 'glow-purple' }
];

const DURATIONS = [
  { value: 15, label: '15 mins' },
  { value: 30, label: '30 mins' },
  { value: 60, label: '1 hour' },
  { value: 120, label: '2 hours' },
  { value: 240, label: '4 hours' }
];

function App() {
  const [currentUser] = useState({ id: 'user1', name: 'You', avatar: '👤' });
  const [view, setView] = useState('home');
  const [beacons, setBeacons] = useState([
    {
      id: '1',
      category: 'sports',
      title: 'Basketball 🏀',
      creator: { id: 'user2', name: 'Alex' },
      members: [{ id: 'user2', name: 'Alex' }, { id: 'user3', name: 'Jordan' }],
      slots: { current: 2, max: 4 },
      createdAt: Date.now() - 600000,
      expiresAt: Date.now() + 3000000,
      scheduledFor: null,
      isActive: true,
      location: { x: 30, y: 25 },
      chatEnabled: false
    },
    {
      id: '2',
      category: 'food',
      title: 'Late night snacks',
      creator: { id: 'user4', name: 'Sam' },
      members: [{ id: 'user4', name: 'Sam' }],
      slots: { current: 1, max: 3 },
      createdAt: Date.now() - 300000,
      expiresAt: Date.now() + 1500000,
      scheduledFor: null,
      isActive: true,
      location: { x: 65, y: 60 },
      chatEnabled: false
    }
  ]);

  const [userHistory, setUserHistory] = useState([
    { beaconId: 'past1', withUsers: ['user2', 'user3'], category: 'sports', completedAt: Date.now() - 86400000 },
    { beaconId: 'past2', withUsers: ['user2', 'user3'], category: 'food', completedAt: Date.now() - 172800000 },
    { beaconId: 'past3', withUsers: ['user2', 'user3'], category: 'study', completedAt: Date.now() - 259200000 },
    { beaconId: 'past4', withUsers: ['user2', 'user3'], category: 'chill', completedAt: Date.now() - 345600000 },
    { beaconId: 'past5', withUsers: ['user2', 'user3'], category: 'sports', completedAt: Date.now() - 432000000 }
  ]);

  const [guilds, setGuilds] = useState([]);
  const [showBeaconModal, setShowBeaconModal] = useState(false);
  const [selectedBeacon, setSelectedBeacon] = useState(null);
  const [activeChat, setActiveChat] = useState(null);
  const [showGuildFormation, setShowGuildFormation] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();

      setBeacons(prev => {
        return prev.filter(b => {
          if (b.expiresAt <= now) return false;
          if (b.chatEnabled && b.chatEnabledAt && now - b.chatEnabledAt > 3600000) {
            return false;
          }
          return true;
        }).map(b => {
          if (!b.isActive && b.scheduledFor && now >= b.scheduledFor) {
            return { ...b, isActive: true };
          }
          if (b.slots.current >= b.slots.max && !b.chatEnabled) {
            return { ...b, chatEnabled: true, chatEnabledAt: now, messages: [] };
          }
          return b;
        });
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const userGroups = {};

    userHistory.forEach(event => {
      const sortedUsers = [...event.withUsers, currentUser.id].sort().join(',');
      if (!userGroups[sortedUsers]) {
        userGroups[sortedUsers] = [];
      }
      userGroups[sortedUsers].push(event);
    });

    Object.entries(userGroups).forEach(([users, events]) => {
      if (events.length >= 5) {
        const existingGuild = guilds.find(g => g.members.sort().join(',') === users);
        if (!existingGuild) {
          const userIds = users.split(',');
          const guildData = {
            id: Date.now().toString(),
            name: `The ${CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)].name} Squad`,
            members: userIds,
            questsCompleted: events.length,
            createdAt: Date.now()
          };

          setShowGuildFormation(guildData);
          setTimeout(() => {
            setGuilds(prev => [...prev, guildData]);
          }, 3000);
        }
      }
    });
  }, [userHistory]);

  const createBeacon = (data) => {
    const now = Date.now();
    const scheduledFor = data.scheduledFor || null;
    const isActive = !scheduledFor || scheduledFor <= now;

    const newBeacon = {
      id: Date.now().toString(),
      ...data,
      creator: currentUser,
      members: [currentUser],
      slots: { current: 1, max: data.maxSlots },
      createdAt: now,
      scheduledFor: scheduledFor,
      isActive: isActive,
      expiresAt: scheduledFor
        ? scheduledFor + (data.duration * 60000)
        : now + (data.duration * 60000),
      location: {
        x: Math.random() * 80 + 10,
        y: Math.random() * 80 + 10
      },
      chatEnabled: false
    };
    setBeacons(prev => [...prev, newBeacon]);
    setShowBeaconModal(false);
  };

  const joinBeacon = (beaconId) => {
    setBeacons(prev => prev.map(b => {
      if (b.id === beaconId && b.slots.current < b.slots.max) {
        const alreadyJoined = b.members.some(m => m.id === currentUser.id);
        if (!alreadyJoined) {
          return {
            ...b,
            members: [...b.members, currentUser],
            slots: { ...b.slots, current: b.slots.current + 1 }
          };
        }
      }
      return b;
    }));
  };

  const sendMessage = (beaconId, text) => {
    setBeacons(prev => prev.map(b => {
      if (b.id === beaconId) {
        return {
          ...b,
          messages: [...(b.messages || []), {
            id: Date.now().toString(),
            userId: currentUser.id,
            userName: currentUser.name,
            text,
            timestamp: Date.now()
          }]
        };
      }
      return b;
    }));
  };

  return (
    <div className="app-container">
      <div className="animated-background">
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
      </div>

      <div className="main-content">
        {view === 'home' && (
          <HomeView
            beacons={beacons}
            currentUser={currentUser}
            onBeaconClick={setSelectedBeacon}
            onCreateBeacon={() => setShowBeaconModal(true)}
            onJoinBeacon={joinBeacon}
            onOpenChat={(beacon) => {
              setActiveChat(beacon);
              setView('chat');
            }}
          />
        )}

        {view === 'chat' && activeChat && (
          <ChatView
            beacon={activeChat}
            currentUser={currentUser}
            onBack={() => {
              setView('home');
              setActiveChat(null);
            }}
            onSendMessage={sendMessage}
          />
        )}

        {view === 'guilds' && (
          <GuildsView
            guilds={guilds}
            currentUser={currentUser}
            onBack={() => setView('home')}
          />
        )}

        {view === 'profile' && (
          <ProfileView
            currentUser={currentUser}
            userHistory={userHistory}
            guilds={guilds}
            onBack={() => setView('home')}
          />
        )}
      </div>

      {view === 'home' && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowBeaconModal(true)}
          className="fab glass-button"
        >
          <Plus size={32} />
        </motion.button>
      )}

      <BottomNav currentView={view} onViewChange={setView} />

      <AnimatePresence>
        {showBeaconModal && (
          <BeaconCreationModal
            onClose={() => setShowBeaconModal(false)}
            onCreate={createBeacon}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedBeacon && (
          <BeaconDetailModal
            beacon={selectedBeacon}
            currentUser={currentUser}
            onClose={() => setSelectedBeacon(null)}
            onJoin={joinBeacon}
            onOpenChat={(beacon) => {
              setActiveChat(beacon);
              setView('chat');
              setSelectedBeacon(null);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showGuildFormation && (
          <GuildFormationModal
            guild={showGuildFormation}
            onClose={() => setShowGuildFormation(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

const HomeView = ({ beacons, currentUser, onBeaconClick, onCreateBeacon, onJoinBeacon, onOpenChat }) => {
  const myBeacons = beacons.filter(b => b.members.some(m => m.id === currentUser.id));
  const activeBeacons = beacons.filter(b => b.isActive);
  const scheduledBeacons = beacons.filter(b => !b.isActive && b.scheduledFor);
  const otherBeacons = activeBeacons.filter(b => !b.members.some(m => m.id === currentUser.id));

  return (
    <>
      <header className="header">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="header-flex"
        >
          <div>
            <h1 className="header-title">SideQuest</h1>
            <p className="header-subtitle">Your hostel. Your adventure.</p>
          </div>
          <div className="glass-card active-indicator">
            <div className="active-dot" />
            <span className="active-text">{activeBeacons.length} Active</span>
          </div>
        </motion.div>
      </header>

      {myBeacons.length > 0 && (
        <div className="section">
          <h2 className="section-header">
            <Star size={20} color="#fbbf24" />
            My Quests
          </h2>
          <div className="section-content">
            {myBeacons.map((beacon, idx) => (
              <BeaconCard
                key={beacon.id}
                beacon={beacon}
                currentUser={currentUser}
                index={idx}
                onJoin={onJoinBeacon}
                onClick={() => onBeaconClick(beacon)}
                onOpenChat={() => onOpenChat(beacon)}
                isMyBeacon={true}
              />
            ))}
          </div>
        </div>
      )}

      {scheduledBeacons.length > 0 && (
        <div className="section">
          <h2 className="section-header">
            <Clock size={20} color="#a855f7" />
            Scheduled Quests
          </h2>
          <div className="section-content">
            {scheduledBeacons.map((beacon, idx) => (
              <ScheduledBeaconCard
                key={beacon.id}
                beacon={beacon}
                currentUser={currentUser}
                index={idx}
                onClick={() => onBeaconClick(beacon)}
              />
            ))}
          </div>
        </div>
      )}

      <RadarView
        beacons={activeBeacons}
        onBeaconClick={onBeaconClick}
      />

      <div className="section section-bottom-padding">
        <h2 className="section-header">
          <Zap size={20} color="#818cf8" />
          Available Quests
        </h2>
        <div className="section-content">
          {otherBeacons.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card empty-state"
            >
              <Sparkles className="empty-state-icon" />
              <p className="empty-state-text">No active quests right now</p>
              <button
                onClick={onCreateBeacon}
                className="glass-button empty-state-button"
              >
                Light the First Beacon
              </button>
            </motion.div>
          ) : (
            otherBeacons.map((beacon, idx) => (
              <BeaconCard
                key={beacon.id}
                beacon={beacon}
                currentUser={currentUser}
                index={idx}
                onJoin={onJoinBeacon}
                onClick={() => onBeaconClick(beacon)}
                onOpenChat={() => onOpenChat(beacon)}
              />
            ))
          )}
        </div>
      </div>
    </>
  );
};

const RadarView = ({ beacons, onBeaconClick }) => {
  return (
    <div className="radar-container">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card radar-view"
      >
        {[1, 2, 3].map((ring) => (
          <motion.div
            key={ring}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 0.1, scale: 1 }}
            transition={{ delay: ring * 0.1 }}
            className={`radar-ring radar-ring-${ring}`}
          />
        ))}

        <div className="radar-center">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="radar-pulse"
          />
        </div>

        {beacons.map((beacon) => {
          const category = CATEGORIES.find(c => c.id === beacon.category);
          const Icon = category.icon;

          return (
            <motion.button
              key={beacon.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={{ scale: 1.2 }}
              onClick={() => onBeaconClick(beacon)}
              className={`radar-beacon glass-card glass-card-hover ${category.glow}`}
              style={{
                left: `${beacon.location.x}%`,
                top: `${beacon.location.y}%`,
              }}
            >
              <Icon size={24} />
              <motion.div
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="radar-beacon-ring"
              />
            </motion.button>
          );
        })}

        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
          className="radar-sweep"
        />
      </motion.div>
    </div>
  );
};

const BeaconCard = ({ beacon, currentUser, index, onJoin, onClick, onOpenChat, isMyBeacon = false }) => {
  const category = CATEGORIES.find(c => c.id === beacon.category);
  const Icon = category.icon;
  const timeLeft = Math.max(0, beacon.expiresAt - Date.now());
  const minutes = Math.floor(timeLeft / 60000);
  const isFull = beacon.slots.current >= beacon.slots.max;
  const isJoined = beacon.members.some(m => m.id === currentUser.id);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`glass-card glass-card-hover beacon-card ${isMyBeacon ? 'beacon-card-my' : ''}`}
    >
      {beacon.chatEnabled && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="beacon-badge badge-chat"
        >
          <MessageCircle size={16} />
        </motion.div>
      )}

      {isMyBeacon && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="beacon-badge badge-star"
        >
          <Star size={16} />
        </motion.div>
      )}

      <div onClick={onClick} className="beacon-content">
        <div className="beacon-left">
          <div className={`beacon-icon ${category.gradient} ${category.glow}`}>
            <Icon size={24} />
          </div>

          <div className="beacon-info">
            <h3 className="beacon-title">{beacon.title}</h3>
            <div className="beacon-meta">
              <span className="beacon-creator">by {beacon.creator.name}</span>
              <div className="beacon-time">
                <Clock size={12} />
                {minutes}m left
              </div>
            </div>
          </div>
        </div>

        <div className="beacon-right">
          <div className={`beacon-slots ${isFull ? 'beacon-slots-full' : ''}`}>
            <Users size={16} color={isFull ? "#fbbf24" : "#818cf8"} />
            <span>{beacon.slots.current}/{beacon.slots.max}</span>
          </div>

          {beacon.chatEnabled && isJoined ? (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                onOpenChat();
              }}
              className="beacon-button beacon-button-chat"
            >
              Open Chat
            </motion.button>
          ) : !isFull && !isJoined ? (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                onJoin(beacon.id);
              }}
              className="beacon-button beacon-button-join glass-button"
            >
              Join
            </motion.button>
          ) : isJoined ? (
            <span className="beacon-button beacon-button-joined">
              Joined
            </span>
          ) : (
            <span className="beacon-button beacon-button-full">
              Full
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const ScheduledBeaconCard = ({ beacon, currentUser, index, onClick }) => {
  const category = CATEGORIES.find(c => c.id === beacon.category);
  const Icon = category.icon;
  const timeUntilStart = Math.max(0, beacon.scheduledFor - Date.now());
  const hours = Math.floor(timeUntilStart / 3600000);
  const minutes = Math.floor((timeUntilStart % 3600000) / 60000);
  const scheduledTime = new Date(beacon.scheduledFor);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      onClick={onClick}
      className="glass-card glass-card-hover beacon-card scheduled-beacon-card"
    >
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="beacon-badge badge-scheduled"
      >
        <Clock size={16} />
      </motion.div>

      <div className="beacon-content">
        <div className="beacon-left">
          <div className={`beacon-icon ${category.gradient} ${category.glow}`} style={{ opacity: 0.6 }}>
            <Icon size={24} />
          </div>

          <div className="beacon-info">
            <h3 className="beacon-title">{beacon.title}</h3>
            <div className="beacon-meta">
              <span className="scheduled-time">
                Starts at {scheduledTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
              </span>
            </div>
          </div>
        </div><div className="beacon-right">
          <div className="beacon-slots">
            {hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`}
          </div>
          <span className="scheduled-badge-text">
            Scheduled
          </span>
        </div>
      </div>
    </motion.div>);
};
const ChatView = ({ beacon, currentUser, onBack, onSendMessage }) => {
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef(null);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [beacon.messages]);
  const handleSend = () => {
    if (message.trim()) {
      onSendMessage(beacon.id, message);
      setMessage('');
    }
  };
  const timeUntilDelete = beacon.chatEnabledAt ? 3600000 - (Date.now() - beacon.chatEnabledAt) : 3600000;
  const minutesLeft = Math.floor(timeUntilDelete / 60000);
  return (
    <div className="chat-container">
      <header className="chat-header glass-card">
        <div className="chat-header-top">
          <button onClick={onBack} className="modal-close">
            <X size={24} />
          </button>
          <div className="chat-title">
            <h2 className="chat-title-text">{beacon.title}</h2>
            <p className="chat-subtitle">Chat auto-deletes in {minutesLeft}m</p>
          </div>
          <div style={{ width: 24 }} />
        </div> <div className="chat-members scrollbar-hide">
          {beacon.members.map(member => (
            <div key={member.id} className="glass-card chat-member-badge">
              {member.name}
            </div>
          ))}
        </div>
      </header>

      <div className="chat-messages scrollbar-hide">
        <div className="glass-card chat-info">
          <MessageCircle className="chat-info-icon" />
          <p>Chat is only for coordination!</p>
          <p className="chat-info-subtitle">Example: "Meet at lobby in 5 mins"</p>
        </div>

        {(beacon.messages || []).map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`message-wrapper ${msg.userId === currentUser.id ? 'message-wrapper-right' : 'message-wrapper-left'}`}
          >
            <div className="glass-card message-bubble">
              <p className="message-sender">{msg.userName}</p>
              <p className="message-text">{msg.text}</p>
            </div>
          </motion.div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-container glass-card">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type your message..."
          className="glass-input chat-input"
        />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSend}
          className="glass-button chat-send-button"
        >
          <Send size={20} />
        </motion.button>
      </div>
    </div>);
};
const GuildsView = ({ guilds, currentUser, onBack }) => {
  return (
    <div className="guilds-container">
      <header className="guilds-header">
        <div className="guilds-header-content">
          <button onClick={onBack} className="modal-close">
            <X size={24} />
          </button>
          <h1 className="guilds-title">Your Guilds</h1>
        </div>
      </header><div className="guilds-content">
        {guilds.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card guild-empty"
          >
            <Shield className="guild-empty-icon" />
            <h3 className="guild-empty-title">No Guilds Yet</h3>
            <p className="guild-empty-text">Complete 5 quests with the same people to form a guild!</p>
          </motion.div>
        ) : (
          guilds.map((guild, idx) => (
            <motion.div
              key={guild.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="glass-card glass-card-hover guild-card"
            >
              <div className="guild-header">
                <div className="guild-info">
                  <div className="guild-name-wrapper">
                    <Crown className="guild-name-icon" />
                    <h3 className="guild-name">{guild.name}</h3>
                  </div>
                  <p className="guild-members">{guild.members.length} Members</p>
                </div>
                <div className="glass-card guild-stats">
                  <div className="guild-stats-number">{guild.questsCompleted}</div>
                  <div className="guild-stats-label">Quests</div>
                </div>
              </div>

              <div className="guild-footer">
                <Award className="guild-footer-icon" />
                <span className="guild-footer-text">Formed {new Date(guild.createdAt).toLocaleDateString()}</span>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>);
};
const ProfileView = ({ currentUser, userHistory, guilds, onBack }) => {
  const stats = {
    totalQuests: userHistory.length,
    guilds: guilds.length,
    categories: {
      sports: userHistory.filter(h => h.category === 'sports').length,
      food: userHistory.filter(h => h.category === 'food').length,
      study: userHistory.filter(h => h.category === 'study').length,
      chill: userHistory.filter(h => h.category === 'chill').length
    }
  };
  return (
    <div className="profile-container">
      <header className="profile-header">
        <div className="profile-header-top">
          <button onClick={onBack} className="modal-close">
            <X size={24} />
          </button>
          <h1 className="profile-title">Profile</h1>
        </div><motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card profile-card"
        >
          <div className="profile-avatar">
            {currentUser.avatar}
          </div>
          <h2 className="profile-name">{currentUser.name}</h2>
          <p className="profile-role">Adventurer</p>
        </motion.div>
      </header>

      <div className="profile-content">
        <h3 className="section-header">
          <Trophy size={20} color="#fbbf24" />
          Your Stats
        </h3>

        <div className="stats-grid">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card stat-card"
          >
            <div className="stat-number">{stats.totalQuests}</div>
            <div className="stat-label">Quests Completed</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card stat-card"
          >
            <div className="stat-number stat-number-alt">{stats.guilds}</div>
            <div className="stat-label">Guilds</div>
          </motion.div>
        </div>

        <h3 className="section-header" style={{ marginTop: 24 }}>
          <Star size={20} color="#818cf8" />
          Category Breakdown
        </h3>

        <div className="category-breakdown">
          {CATEGORIES.map((cat, idx) => {
            const Icon = cat.icon;
            const count = stats.categories[cat.id];
            const percentage = stats.totalQuests > 0 ? (count / stats.totalQuests) * 100 : 0;

            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="glass-card category-item"
              >
                <div className="category-header">
                  <div className="category-left">
                    <div className={`category-icon-wrapper ${cat.gradient}`}>
                      <Icon size={20} />
                    </div>
                    <span className="category-name">{cat.name}</span>
                  </div>
                  <span className="category-count">{count} quests</span>
                </div>
                <div className="progress-bar">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ delay: idx * 0.1 + 0.3, duration: 0.5 }}
                    className={`progress-fill ${cat.gradient}`}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>);
};
const BeaconCreationModal = ({ onClose, onCreate }) => {
  const [formData, setFormData] = useState({
    category: null,
    title: '',
    duration: 30,
    maxSlots: 4,
    scheduleType: 'now',
    scheduledFor: null
  });
  const [scheduleTime, setScheduleTime] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');
  useEffect(() => {
    const today = new Date();
    setScheduleDate(today.toISOString().split('T')[0]);
  }, []);
  const handleSubmit = () => {
    if (formData.category && formData.title.trim()) {
      let scheduledTimestamp = null; if (formData.scheduleType === 'later' && scheduleDate && scheduleTime) {
        const dateTime = new Date(`${scheduleDate}T${scheduleTime}`);
        scheduledTimestamp = dateTime.getTime();
      }

      onCreate({
        ...formData,
        scheduledFor: scheduledTimestamp
      });
    }
  };
  const minDate = new Date().toISOString().split('T')[0];
  const maxDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="modal-overlay"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-modal modal-content"
        style={{ maxHeight: 'calc(100vh - 3rem)' }}
      >
        <div className="modal-header">
          <h2 className="modal-title">Light a Beacon</h2>
          <button onClick={onClose} className="modal-close">
            <X size={24} />
          </button>
        </div><div className="modal-body scrollbar-hide">
          <div className="form-group">
            <label className="form-label">When?</label>
            <div className="form-grid-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setFormData({ ...formData, scheduleType: 'now' })}
                className={`glass-card option-button ${formData.scheduleType === 'now' ? 'option-button-selected' : ''
                  }`}
              >
                <Zap size={32} color="#818cf8" />
                <span className={`option-label ${formData.scheduleType === 'now' ? 'option-label-selected' : ''}`}>
                  Right Now
                </span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setFormData({ ...formData, scheduleType: 'later' })}
                className={`glass-card option-button ${formData.scheduleType === 'later' ? 'option-button-selected' : ''
                  }`}
              >
                <Clock size={32} color="#a855f7" />
                <span className={`option-label ${formData.scheduleType === 'later' ? 'option-label-selected' : ''}`}>
                  Schedule
                </span>
              </motion.button>
            </div>
          </div>

          {formData.scheduleType === 'later' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              style={{ marginBottom: 24 }}
            >
              <div className="form-group">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  min={minDate}
                  max={maxDate}
                  className="glass-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Time</label>
                <input
                  type="time"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="glass-input"
                />
              </div>

              {scheduleDate && scheduleTime && (
                <div className="glass-card schedule-info">
                  <p className="schedule-info-text">
                    Quest will go live: {new Date(`${scheduleDate}T${scheduleTime}`).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true
                    })}
                  </p>
                </div>
              )}
            </motion.div>
          )}

          <div className="form-group">
            <label className="form-label">Quest Type</label>
            <div className="form-grid-2">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isSelected = formData.category === cat.id;

                return (
                  <motion.button
                    key={cat.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setFormData({ ...formData, category: cat.id })}
                    className={`glass-card option-button ${isSelected ? `option-button-selected ${cat.glow}` : ''
                      }`}
                  >
                    <div className={`option-icon-wrapper ${cat.gradient} ${isSelected ? 'option-icon-selected' : ''}`}>
                      <Icon size={24} />
                    </div>
                    <span className={`option-label ${isSelected ? 'option-label-selected' : ''}`}>
                      {cat.name}
                    </span>
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="option-checkmark"
                      >
                        <Check size={16} />
                      </motion.div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Quest Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Basketball at court"
              className="glass-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Duration</label>
            <div className="form-grid-3">
              {DURATIONS.map((dur) => (
                <motion.button
                  key={dur.value}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setFormData({ ...formData, duration: dur.value })}
                  className={`glass-card duration-button option-button ${formData.duration === dur.value ? 'option-button-selected' : ''
                    }`}
                >
                  {dur.label}
                </motion.button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Party Size (2-10)</label>
            <input
              type="number"
              min="2"
              max="10"
              value={formData.maxSlots}
              onChange={(e) => setFormData({ ...formData, maxSlots: parseInt(e.target.value) || 2 })}
              className="glass-input"
            />
          </div>
        </div>

        <div className="modal-footer">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSubmit}
            disabled={!formData.category || !formData.title.trim() || (formData.scheduleType === 'later' && (!scheduleDate || !scheduleTime))}
            className="glass-button submit-button"
          >
            {formData.scheduleType === 'now' ? <Zap size={20} /> : <Clock size={20} />}
            {formData.scheduleType === 'now' ? 'Light Beacon' : 'Schedule Beacon'}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>);
};
const BeaconDetailModal = ({ beacon, currentUser, onClose, onJoin, onOpenChat }) => {
  const category = CATEGORIES.find(c => c.id === beacon.category);
  const Icon = category.icon;
  const timeLeft = Math.max(0, beacon.expiresAt - Date.now());
  const minutes = Math.floor(timeLeft / 60000);
  const isFull = beacon.slots.current >= beacon.slots.max;
  const isJoined = beacon.members.some(m => m.id === currentUser.id);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="modal-overlay scrollbar-hide"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 50 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-modal modal-content"
      >
        <div className="beacon-detail-header">
          <div className={`beacon-detail-icon ${category.gradient} ${category.glow}`}>
            <Icon size={32} />
          </div>
          <button onClick={onClose} className="modal-close">
            <X size={24} />
          </button>

        </div> <h2 className="beacon-detail-title">{beacon.title}</h2>
        <p className="beacon-detail-creator">Created by {beacon.creator.name}</p>

        <div className="glass-card party-status">
          <div className="party-status-header">
            <div className="party-status-label">
              <Users size={20} color="#818cf8" />
              <span>Party Status</span>
            </div>
            <span className={`party-status-count ${isFull ? 'party-status-count-full' : ''}`}>
              {beacon.slots.current}/{beacon.slots.max}
            </span>
          </div>

          <div className="party-progress">
            {Array.from({ length: beacon.slots.max }).map((_, i) => (
              <div
                key={i}
                className={`party-progress-slot ${i < beacon.slots.current ? 'party-progress-filled' : 'party-progress-empty'
                  }`}
              />
            ))}
          </div>

          <div className="party-members">
            {beacon.members.map(member => (
              <div key={member.id} className="party-member">
                <div className="party-member-avatar">
                  {member.name[0]}
                </div>
                <span>{member.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="beacon-meta-grid">
          <div className="glass-card beacon-meta-item">
            <Clock className="beacon-meta-icon" />
            <span className="beacon-meta-text">{minutes} mins left</span>
          </div>
          <div className="glass-card beacon-meta-item">
            <MapPin className="beacon-meta-icon" />
            <span className="beacon-meta-text">Hostel Area</span>
          </div>
        </div>

        {
          beacon.chatEnabled && isJoined ? (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                onOpenChat(beacon);
                onClose();
              }}
              className="glass-button submit-button"
              style={{ background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.8), rgba(5, 150, 105, 0.8))' }}
            >
              <MessageCircle size={20} />
              Open Chat
            </motion.button>
          ) : !isFull && !isJoined ? (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                onJoin(beacon.id);
                onClose();
              }}
              className="glass-button submit-button"
            >
              <Check size={20} />
              Join Party
            </motion.button>
          ) : isJoined ? (
            <div className="beacon-status-text beacon-status-joined">
              You're in! {isFull ? 'Chat will open when party is full.' : 'Waiting for others to join...'}
            </div>
          ) : (
            <div className="beacon-status-text beacon-status-full">
              Party is full! Keep exploring for other quests.
            </div>
          )
        }
      </motion.div >
    </motion.div >);
};
const GuildFormationModal = ({ guild, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="modal-overlay"
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0, rotateY: -180 }}
        animate={{ scale: 1, opacity: 1, rotateY: 0 }}
        exit={{ scale: 0.5, opacity: 0 }}
        transition={{ type: "spring", duration: 0.8 }}
        className="glass-modal guild-formation-modal"
      >
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 360]
          }}
          transition={{ duration: 1, repeat: 2 }}
          className="guild-formation-icon"
        >
          <Crown size={48} />
        </motion.div><motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="guild-formation-title"
        >
          Achievement Unlocked!
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="guild-formation-name"
        >
          {guild.name}
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="guild-formation-text"
        >
          You've completed {guild.questsCompleted} quests together!
        </motion.p>

        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onClose}
          className="glass-button guild-formation-button"
        >
          Awesome!
        </motion.button>
      </motion.div>
    </motion.div>);
};
const BottomNav = ({ currentView, onViewChange }) => {
  const navItems = [
    { id: 'home', icon: MapPin, label: 'Radar' },
    { id: 'guilds', icon: Shield, label: 'Guilds' },
    { id: 'profile', icon: Users, label: 'Profile' }
  ];
  return (
    <motion.nav
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="glass-card bottom-nav"
    >
      <div className="bottom-nav-content">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id; return (
            <motion.button
              key={item.id}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onViewChange(item.id)}
              className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
            >
              <Icon className={`nav-icon ${isActive ? 'nav-icon-active' : ''}`} />
              <span className={`nav-label ${isActive ? 'nav-label-active' : ''}`}>
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </motion.nav>);
};
export default App;