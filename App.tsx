import React, { useState, useCallback } from 'react';
import Background from './components/Background';
import RitualInput from './components/RitualInput';
import AnswerCard from './components/AnswerCard';
import { fetchOracleAnswer } from './services/geminiService';
import { AppState, Persona, AnswerResponse, ChatMessage } from './types';

function App() {
  const [appState, setAppState] = useState<AppState>('INTRO');
  const [currentPersona, setCurrentPersona] = useState<Persona>(Persona.MYSTIC);
  const [answerData, setAnswerData] = useState<AnswerResponse | null>(null);
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Follow up specific state
  const [isFollowUp, setIsFollowUp] = useState(false);
  const [followUpText, setFollowUpText] = useState("");

  // Start the experience
  React.useEffect(() => {
    // Simple fade in for intro
    setTimeout(() => setAppState('INPUT'), 1000);
  }, []);

  const handleCommit = useCallback(async (input: string, persona: Persona) => {
    setAppState('FETCHING');
    setCurrentPersona(persona);
    setErrorMsg(null);

    // Keep track of user input for history
    const userMsg: ChatMessage = { role: 'user', text: input || "[Mental Focus - No Text]" };
    const newHistory = isFollowUp ? [...history, userMsg] : [userMsg];

    try {
      // Simulate ritual delay if API is too fast, to maintain vibe
      const minDelay = new Promise(resolve => setTimeout(resolve, 2500));
      const apiCall = fetchOracleAnswer(input, persona, isFollowUp ? history : []);
      
      const [response] = await Promise.all([apiCall, minDelay]);

      setAnswerData(response);
      
      // Update history with model response
      setHistory([
        ...newHistory,
        { role: 'model', text: JSON.stringify(response) } 
      ]);
      
      setAppState('REVEALED');
      // Reset follow up state for next interaction
      setIsFollowUp(false); 
      setFollowUpText("");

    } catch (err) {
      console.error(err);
      setErrorMsg("The stars are misaligned. Connection failed.");
      setAppState('INPUT');
    }
  }, [history, isFollowUp]);

  const handleReset = () => {
    setAppState('INPUT');
    setAnswerData(null);
    setHistory([]);
    setIsFollowUp(false);
  };

  const startFollowUp = () => {
    setIsFollowUp(true);
  };

  return (
    <div className="min-h-screen w-full relative flex items-center justify-center text-white overflow-hidden">
      <Background />

      {/* Error Toast */}
      {errorMsg && (
        <div className="absolute top-10 z-50 px-6 py-3 border border-red-900 bg-black text-red-400 cinzel text-xs tracking-widest">
          {errorMsg}
        </div>
      )}

      {/* Main Content Switcher */}
      <main className="w-full h-full relative z-10 flex flex-col items-center justify-center">
        
        {/* State: INPUT */}
        {appState === 'INPUT' && (
          <div className="animate-[fadeIn_1s_ease-in-out]">
            <RitualInput onCommit={handleCommit} />
          </div>
        )}

        {/* State: FETCHING */}
        {appState === 'FETCHING' && (
          <div className="flex flex-col items-center space-y-8 animate-pulse">
            <div className="w-32 h-32 rounded-full border border-zinc-800 flex items-center justify-center relative">
               <div className="absolute inset-0 rounded-full border-t border-white animate-spin duration-[3000ms]"></div>
               <span className="cinzel text-xs tracking-[0.3em] text-zinc-500">DIVINING</span>
            </div>
            <p className="font-serif italic text-zinc-600 text-sm">Parsing the threads of fate...</p>
          </div>
        )}

        {/* State: REVEALED */}
        {appState === 'REVEALED' && answerData && (
          <div className="w-full max-w-md px-6 py-8 flex flex-col items-center animate-[fadeIn_1.5s_ease-out]">
            
            {!isFollowUp ? (
              <>
                 <AnswerCard data={answerData} />

                 <div className="mt-8 flex flex-col w-full gap-4">
                   <div className="flex justify-between w-full gap-4">
                      {/* Follow Up Button */}
                      {history.length <= 2 && ( // Only allow 1 follow up (User -> Model -> User -> Model)
                        <button 
                          onClick={startFollowUp}
                          className="flex-1 py-3 border border-zinc-800 hover:border-zinc-500 text-xs cinzel tracking-widest transition-colors text-zinc-400 hover:text-white"
                        >
                          ASK DEEPER
                        </button>
                      )}
                      
                      {/* Reset Button */}
                      <button 
                        onClick={handleReset}
                        className="flex-1 py-3 border border-zinc-800 hover:border-zinc-500 text-xs cinzel tracking-widest transition-colors text-zinc-400 hover:text-white"
                      >
                        CLOSE BOOK
                      </button>
                   </div>
                 </div>
              </>
            ) : (
              // Follow Up Input View
              <div className="w-full bg-black/80 border border-zinc-800 p-8 backdrop-blur-sm">
                <h3 className="cinzel text-center mb-6 text-zinc-400 tracking-widest text-sm">Clarify your path</h3>
                <input 
                  type="text" 
                  autoFocus
                  placeholder="Ask a follow up..."
                  className="w-full bg-transparent border-b border-zinc-700 pb-2 mb-8 text-center font-serif text-white focus:outline-none focus:border-white transition-colors"
                  value={followUpText}
                  onChange={(e) => setFollowUpText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && followUpText.trim() && handleCommit(followUpText, currentPersona)}
                />
                <div className="flex gap-4">
                  <button 
                    onClick={() => setIsFollowUp(false)}
                    className="flex-1 py-3 text-xs cinzel tracking-widest text-zinc-600 hover:text-white"
                  >
                    CANCEL
                  </button>
                  <button 
                    onClick={() => handleCommit(followUpText, currentPersona)}
                    disabled={!followUpText.trim()}
                    className="flex-1 py-3 border border-white text-xs cinzel tracking-widest hover:bg-white hover:text-black transition-colors disabled:opacity-50"
                  >
                    ASK
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;