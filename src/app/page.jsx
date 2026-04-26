import Link from "next/link";
import { Sparkles, ArrowRight, MessageSquareQuote } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-mesh flex items-center justify-center p-6 md:p-12 relative overflow-hidden">
      {/* Decorative floating elements */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/20 rounded-full mix-blend-screen filter blur-3xl opacity-30 animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full mix-blend-screen filter blur-3xl opacity-30 animate-float"></div>

      <div className="glass-panel max-w-2xl w-full p-8 md:p-16 rounded-3xl text-center space-y-8 relative z-10">
        <div className="inline-flex items-center justify-center p-4 bg-white/5 rounded-2xl mb-4 border border-white/10 shadow-inner">
          <MessageSquareQuote className="w-10 h-10 text-primary animate-pulse-slow" />
        </div>
        
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white drop-shadow-sm">
          DarkLove <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
            Konuşma Analizi
          </span>
        </h1>
        
        <p className="text-lg md:text-xl text-gray-300 max-w-lg mx-auto font-light leading-relaxed">
          Sohbet geçmişinizi yükleyin, gizli kalmış duyguları, kelime alışkanlıklarını ve iletişimin nabzını saniyeler içinde keşfedin.
        </p>
        
        <div className="pt-4">
          <Link
            href="/analiz"
            className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 bg-white text-black font-semibold rounded-full hover:scale-105 transition-all duration-300 shadow-[0_0_40px_-10px_rgba(255,255,255,0.5)] overflow-hidden"
          >
            <span className="relative z-10 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              Analize Başla
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
          </Link>
        </div>
      </div>
    </main>
  );
}
