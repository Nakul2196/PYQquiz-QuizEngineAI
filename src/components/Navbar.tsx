import { Zap } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogoClick = () => {
    if (location.pathname !== '/') {
      const confirmLeave = window.confirm(
        'Going back will reset your current test. Are you sure?'
      );
      if (confirmLeave) {
        navigate('/');
      }
    }
  };

  return (
    <nav className="sticky top-0 z-50 glass-effect border-b border-slate-700/40">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          <button
            onClick={handleLogoClick}
            className="flex items-center space-x-3 group transition-all duration-300"
          >
            <div className="bg-gradient-to-br from-blue-500 to-cyan-600 p-2.5 rounded-2xl group-hover:scale-110 transition-transform duration-300 group-hover:shadow-lg group-hover:shadow-blue-500/50">
              <Zap className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-light group-hover:text-blue-400 transition-all duration-300">
                PYQ AutoTest
              </h1>
              <p className="text-xs text-light/60 font-medium hidden sm:block">
                AI-Powered Test Platform
              </p>
            </div>
          </button>
          
          <div className="flex items-center space-x-6">
            <div className="hidden md:flex items-center space-x-2 px-4 py-2 rounded-xl bg-blue-500/10 border border-blue-500/30 hover:border-blue-400/50 transition-all">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-light/70 font-medium">
                Upload → Test → Excel
              </span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

