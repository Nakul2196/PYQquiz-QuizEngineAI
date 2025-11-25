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
    <nav className="sticky top-0 z-50 glass-effect border-b border-gray-100/50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          <button
            onClick={handleLogoClick}
            className="flex items-center space-x-3 group transition-all duration-300"
          >
            <div className="bg-gradient-to-br from-accent to-accent-dark p-2.5 rounded-2xl group-hover:scale-110 transition-transform duration-300">
              <Zap className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-dark to-dark-lighter bg-clip-text text-transparent group-hover:from-accent group-hover:to-accent-dark transition-all duration-300">
                PYQ AutoTest
              </h1>
              <p className="text-xs text-gray-500 font-medium hidden sm:block">
                AI-Powered Test Platform
              </p>
            </div>
          </button>
          
          <div className="flex items-center space-x-6">
            <div className="hidden md:flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-accent/5 to-accent-light/5 border border-accent/10">
              <div className="w-2 h-2 bg-accent rounded-full animate-pulse-soft"></div>
              <span className="text-sm text-gray-600 font-medium">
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

