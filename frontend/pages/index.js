import { useState, useRef, useEffect } from "react";

export default function Home() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState("checking");
  const fileInputRef = useRef(null);

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const res = await fetch("http://127.0.0.1:8005/");
        if (res.ok) setBackendStatus("online");
        else setBackendStatus("offline");
      } catch (err) {
        setBackendStatus("offline");
      }
    };
    checkBackend();
    const int = setInterval(checkBackend, 15000);
    return () => clearInterval(int);
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setResult(null);
    }
  };

  const clearImage = () => {
    setImage(null);
    setPreview(null);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  const handleSubmit = async () => {
    if (!image) return;
    setLoading(true);

    const formData = new FormData();
    formData.append("file", image);

    try {
      const res = await fetch("http://127.0.0.1:8005/predict-disease", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      setResult({ error: "Unable to connect to AGRIXAI AI Engine. Ensure Uvicorn server is running on port 8005." });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30 relative">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
         <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-900/20 blur-[120px] animate-spin-slow"></div>
         <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-teal-900/10 blur-[150px]"></div>
         <div className="absolute top-[40%] left-[60%] w-[30%] h-[30%] rounded-full bg-indigo-900/10 blur-[100px] animate-pulse"></div>
         <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
      </div>
      
      {/* Server Status Header */}
      <div className="fixed top-0 w-full z-50 backdrop-blur-md border-b border-slate-800 bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center">
            <div className="flex items-center gap-2 font-bold tracking-widest text-sm text-slate-300">
                <svg className="w-5 h-5 text-emerald-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zm0 7.5l-10-5v1.5l10 5 10-5v-1.5l-10 5zM2 12v5l10 5 10-5v-5l-10 5-10-5z"/></svg>
                AGRIX<span className="text-emerald-500">AI</span>
            </div>
            <div className="flex items-center gap-3 bg-slate-900 border border-slate-700 rounded-full px-4 py-1.5 shadow-inner">
                {backendStatus === "online" ? (
                    <>
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse-ring"></div>
                        <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Engine Online</span>
                    </>
                ) : backendStatus === "checking" ? (
                    <>
                        <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></div>
                        <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Pinging...</span>
                    </>
                ) : (
                    <>
                        <div className="w-2.5 h-2.5 rounded-full bg-rose-500"></div>
                        <span className="text-xs font-bold text-rose-400 uppercase tracking-wider">Engine Offline</span>
                    </>
                )}
            </div>
        </div>
      </div>

      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-24 pb-12 flex flex-col items-center min-h-screen">
        
        {/* Title Section */}
        <div className="text-center mb-16 w-full animate-in fade-in slide-in-from-top-6 duration-1000">
          <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 text-white drop-shadow-lg leading-tight">
            Next-Gen <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 text-glow">Crop Intelligence</span>
          </h1>
          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto font-medium leading-relaxed">
            Upload a high-fidelity scan of your crop leaf. Our massively trained neural network instantly identifies anomalies across hundreds of plant species.
          </p>
        </div>

        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-10 items-stretch justify-center h-full">
          
          {/* Uploader Card */}
          <div className="glass-card rounded-3xl p-8 transition-transform duration-500 hover:-translate-y-1">
            <div className="w-full mb-8">
              <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                 <svg className="w-7 h-7 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path></svg>
                 Leaf Scanner
              </h2>
              <div className="h-1 w-20 bg-gradient-to-r from-emerald-500 to-transparent rounded-full"></div>
            </div>

            {!preview ? (
              <div 
                className="w-full h-80 border-2 border-dashed border-slate-600/60 rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:border-emerald-400 hover:bg-emerald-400/5 transition-all group relative overflow-hidden" 
                onClick={() => fileInputRef.current.click()}
              >
                <div className="w-20 h-20 bg-slate-800/80 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-[0_0_30px_rgba(0,0,0,0.5)] group-hover:shadow-[0_0_30px_rgba(52,211,153,0.3)] animate-float">
                  <svg className="w-10 h-10 text-emerald-400 group-hover:text-emerald-300 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                </div>
                <p className="text-white font-bold mb-2 text-xl tracking-wide">Drop leaf scan here</p>
                <p className="text-slate-400 text-sm font-medium">Supports ultra high-res JPG, PNG</p>
              </div>
            ) : (
              <div className="w-full relative group h-80">
                <div className="w-full h-full rounded-3xl overflow-hidden glass  flex items-center justify-center relative p-2">
                  <img src={preview} alt="Scanned Leaf" className="w-full h-full object-cover rounded-2xl shadow-lg" />
                  <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm rounded-3xl">
                    <button onClick={clearImage} className="bg-rose-500 text-white px-6 py-3 rounded-2xl font-bold hover:bg-rose-400 transition-all shadow-xl flex items-center gap-2 transform hover:scale-105 active:scale-95 border border-rose-400/50">
                       <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                       Discard Scan
                    </button>
                  </div>
                </div>
              </div>
            )}

            <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" ref={fileInputRef} />

            <button
              onClick={handleSubmit}
              disabled={loading || !image}
              className={`mt-10 w-full py-5 px-6 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all duration-300 shadow-xl overflow-hidden relative group
                ${(!image)
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700' 
                  : loading 
                    ? 'bg-emerald-600 border border-emerald-500 text-white cursor-wait opacity-90' 
                    : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-400 hover:to-teal-400 border border-emerald-400/30 hover:shadow-[0_0_30px_rgba(52,211,153,0.4)] active:scale-[0.98]'}`}
            >
              {loading && <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>}
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-6 w-6 relative z-10" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  <span className="relative z-10 tracking-wide">Executing Neural Analysis...</span>
                </>
              ) : (
                <>
                  <svg className="w-6 h-6 relative z-10 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                  <span className="relative z-10 tracking-wide">Run Diagnostic Scan</span>
                </>
              )}
            </button>
          </div>

          {/* Results Card */}
          <div className="h-full flex flex-col">
            {result ? (
              <div className="glass-card h-full rounded-3xl p-8 animate-in zoom-in-95 fade-in duration-500 flex flex-col relative overflow-hidden">
                
                {result.error ? (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-6 my-auto z-10">
                    <div className="w-24 h-24 bg-rose-500/10 rounded-full flex items-center justify-center border border-rose-500/30 shadow-[0_0_30px_rgba(244,63,94,0.2)]">
                      <svg className="w-12 h-12 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                    </div>
                    <h3 className="text-3xl font-black text-white">System Error</h3>
                    <p className="text-rose-400 font-medium max-w-sm text-lg leading-relaxed">{result.error}</p>
                  </div>
                ) : (
                  <div className="flex flex-col h-full z-10">
                    <div className="flex justify-between items-start mb-10">
                      <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-800 rounded-full border border-slate-700 mb-3">
                           <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
                           <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Analysis Complete</span>
                        </div>
                        <h3 className="text-4xl font-black text-white leading-tight">
                          {result.crop}
                        </h3>
                        <p className={`mt-2 text-xl font-bold ${result.disease.toLowerCase().includes('healthy') ? 'text-emerald-400 text-glow' : 'text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]'}`}>
                          {result.disease}
                        </p>
                      </div>
                      
                      {/* Interactive Confidence Gauge */}
                      <div className="flex flex-col items-center">
                         <div className="relative w-24 h-24">
                           <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                              <path className="text-slate-800" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                              <path className="text-emerald-500 drop-shadow-[0_0_5px_rgba(16,185,129,0.8)]" strokeDasharray={`${Math.round(result.confidence * 100)}, 100`} strokeWidth="3" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                           </svg>
                           <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-xl font-black text-white">{Math.round(result.confidence * 100)}%</span>
                           </div>
                         </div>
                         <span className="text-[10px] text-slate-500 mt-2 font-bold uppercase tracking-widest">Confidence</span>
                      </div>
                    </div>

                    <div className="grid gap-4 flex-grow">
                      <div className="bg-slate-800/40 backdrop-blur-md rounded-2xl p-6 border border-slate-700/50 hover:bg-slate-800/60 transition-colors">
                        <div className="flex items-center gap-4 mb-4">
                          <div className={`p-3 rounded-xl shadow-inner ${result.severity === 'Severe' ? 'bg-rose-500/20 text-rose-400' : result.severity === 'Moderate' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                          </div>
                          <div>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Severity Status</span>
                            <h4 className="text-white font-bold text-lg">{result.severity}</h4>
                          </div>
                        </div>
                        <p className="text-slate-300 text-sm leading-relaxed border-l-2 border-slate-600 pl-4 py-1 italic">
                          "{result.cause}"
                        </p>
                      </div>

                      <div className="bg-emerald-900/20 backdrop-blur-md rounded-2xl p-6 border border-emerald-500/20 hover:border-emerald-500/40 transition-colors relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="flex items-center gap-4 mb-3 relative z-10">
                          <div className="p-3 bg-emerald-500/20 rounded-xl text-emerald-400 shadow-inner">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                          </div>
                          <h4 className="text-emerald-400 font-bold text-lg tracking-wide">Agronomic Prescription</h4>
                        </div>
                        <p className="text-white font-medium text-sm leading-relaxed pl-13 relative z-10">
                          {result.treatment}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="glass-card h-full rounded-3xl p-8 flex flex-col items-center justify-center text-center">
                <div className="w-32 h-32 bg-slate-900/80 rounded-full flex items-center justify-center mb-8 border border-slate-700/80 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]">
                  <div className="w-16 h-16 rounded-full bg-slate-800 animate-pulse"></div>
                </div>
                <h3 className="text-3xl font-black text-slate-500 mt-2 mb-4">Awaiting Input Scan</h3>
                <p className="text-slate-500 max-w-sm text-base font-medium">Connect backend, upload a high-quality leaf image, and run the engine to initialize the machine learning diagnosis pipeline.</p>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
