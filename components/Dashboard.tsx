import React from 'react';
import { ExtractedUserData } from '../types';
import { SupportBot } from './SupportBot';
import { 
  Activity,
  Shield,
  Zap,
  Globe,
  BrainCircuit,
  Briefcase,
  HeartHandshake
} from 'lucide-react';

interface Props {
  userData: ExtractedUserData;
}

export const Dashboard: React.FC<Props> = ({ userData }) => {
  
  const ProfileCard = ({ title, icon: Icon, content, colorClass }: { title: string, icon: any, content: string, colorClass: string }) => (
    <div className="bg-brand-dark border border-brand-gray p-6 rounded-xl relative overflow-hidden group hover:border-red-900 transition-colors">
      <div className={`absolute top-0 right-0 p-4 opacity-10 ${colorClass}`}>
        <Icon size={64} />
      </div>
      <div className="relative z-10">
        <h3 className={`text-sm font-bold uppercase tracking-wider mb-3 flex items-center gap-2 ${colorClass}`}>
          <Icon size={18} />
          {title}
        </h3>
        <p className="text-gray-300 text-sm leading-relaxed font-mono border-l-2 border-gray-800 pl-4">
          {content}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-gray-200 p-6 md:p-12 font-sans relative">
      
      {/* Top Bar */}
      <header className="mb-12 flex flex-col md:flex-row md:justify-between md:items-end border-b border-gray-800 pb-6">
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tight">
            RED<span className="text-red-600">CORE</span> ERP
          </h1>
          <p className="text-gray-500 mt-2 font-mono text-sm">
            USER_ID: {userData.fullName.toUpperCase().replace(/\s/g, '_')}
          </p>
        </div>
        <div className="flex items-center gap-4 mt-4 md:mt-0">
          <div className="text-right">
            <div className="text-xs text-gray-500 uppercase tracking-widest">Company</div>
            <div className="font-bold text-red-500">{userData.companyName}</div>
          </div>
          <div className="h-10 w-0.5 bg-gray-800"></div>
           <div className="text-right">
            <div className="text-xs text-gray-500 uppercase tracking-widest">Role</div>
            <div className="font-bold text-white">{userData.role}</div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col: Core Stats */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-gradient-to-br from-brand-dark to-black border border-red-900/30 p-6 rounded-xl shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
            
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Activity className="text-red-500" /> 
              User Parameters
            </h2>

            <div className="space-y-6">
               <div>
                <label className="text-xs text-gray-500 uppercase font-bold tracking-wider">Primary Language</label>
                <div className="mt-2 flex items-center gap-2">
                  <Globe size={14} className="text-red-500" />
                  <span className="text-sm font-mono text-white">{userData.persona.language}</span>
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-500 uppercase font-bold tracking-wider">Communication Tone</label>
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-red-600 w-3/4 animate-pulse"></div>
                  </div>
                  <span className="text-sm font-mono text-red-400">{userData.persona.tone}</span>
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-500 uppercase font-bold tracking-wider">Formality Level</label>
                <div className="mt-1 text-white font-medium">{userData.persona.formalityLevel}</div>
              </div>

              <div>
                <label className="text-xs text-gray-500 uppercase font-bold tracking-wider">Bot Strategy</label>
                <div className="mt-1 text-gray-400 text-xs italic">"{userData.persona.recommendedBotPersona}"</div>
              </div>
            </div>
          </div>

          <div className="bg-brand-dark border border-gray-800 p-6 rounded-xl">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Shield className="text-gray-500" size={20} />
              System Status
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Profile Depth</span>
                <span className="text-green-500 font-mono">OPTIMAL</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Synergy Level</span>
                <span className="text-red-500 font-mono">98.4%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Psychometric Profile */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <BrainCircuit className="text-red-500" />
              Psychometric Synergy Profile
            </h2>
            <span className="px-3 py-1 bg-green-900/20 text-green-500 text-xs font-bold rounded border border-green-900/50 uppercase">
              Analysis Complete
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 mb-8">
             <div className="bg-red-950/20 border border-red-900/40 p-6 rounded-xl">
                <p className="text-lg text-gray-200 leading-relaxed font-light">
                  <span className="text-red-500 font-bold text-xl mr-2">"</span>
                  {userData.persona.summary}
                  <span className="text-red-500 font-bold text-xl ml-2">"</span>
                </p>
             </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ProfileCard 
              title="Psychological Drivers" 
              icon={Zap} 
              content={userData.persona.psychologicalProfile} 
              colorClass="text-yellow-500" 
            />
            <ProfileCard 
              title="Work Methodology" 
              icon={Briefcase} 
              content={userData.persona.workStyle} 
              colorClass="text-blue-500" 
            />
             <ProfileCard 
              title="Communication Style" 
              icon={HeartHandshake} 
              content={userData.persona.communicationStyle} 
              colorClass="text-pink-500" 
            />
             <ProfileCard 
              title="RedCore Integration" 
              icon={BrainCircuit} 
              content={`System configured to match ${userData.persona.tone.toLowerCase()} tone. Notifications optimized for ${userData.persona.workStyle.toLowerCase()} workflow.`}
              colorClass="text-red-500" 
            />
          </div>
        </div>
      </div>
      
      {/* Floating Support Bot */}
      <SupportBot userData={userData} />
    </div>
  );
};