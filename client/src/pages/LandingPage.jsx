import { Link } from 'react-router-dom';
import { Scale, Users, MapPin, TrendingUp, Shield, FileText, CheckCircle, ArrowRight, Sparkles, Globe } from 'lucide-react';

function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Navigation */}
      <nav className="bg-white/90 backdrop-blur-md shadow-sm fixed w-full top-0 z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link to="/" className="flex items-center group">
              <div className="relative">
                <Scale className="h-10 w-10 text-indigo-600 group-hover:scale-110 transition-transform duration-300" />
                <Sparkles className="h-4 w-4 text-yellow-400 absolute -top-1 -right-1 animate-pulse" />
              </div>
              <span className="ml-3 text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                QanoonBridge
              </span>
            </Link>
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="px-6 py-2.5 text-gray-700 hover:text-indigo-600 font-semibold transition-colors rounded-lg hover:bg-gray-50"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-lg hover:scale-105 font-semibold transition-all duration-300 flex items-center gap-2"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
        <div className="text-center max-w-5xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-full mb-8 animate-bounce-slow">
            <Globe className="h-4 w-4 text-indigo-600 mr-2" />
            <span className="text-sm font-semibold text-indigo-700">Pakistan's First Legal-Tech Platform</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-gray-900 leading-tight mb-6">
            Bridging Citizens and the
            <span className="block mt-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Legal System
            </span>
          </h1>
          
          <p className="mt-6 text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            A digital legal access & case aggregation platform for Pakistan. Connect with verified lawyers,
            submit cases, and get justice <span className="font-semibold text-indigo-600">faster</span>.
          </p>
          
          <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/register"
              className="group px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-2xl hover:scale-105 font-bold text-lg transition-all duration-300 flex items-center justify-center gap-2"
            >
              <FileText className="h-5 w-5" />
              Submit a Case
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/register"
              className="group px-8 py-4 bg-white text-indigo-600 border-2 border-indigo-600 rounded-xl hover:bg-indigo-50 hover:shadow-xl hover:scale-105 font-bold text-lg transition-all duration-300 flex items-center justify-center gap-2"
            >
              <Shield className="h-5 w-5" />
              Join as Lawyer
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="mt-12 flex flex-wrap justify-center items-center gap-6 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="font-medium">Verified Lawyers</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="font-medium">Secure Platform</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="font-medium">25+ Cities</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="font-medium">Fast Response</span>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="group bg-white p-8 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
            <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
              <Scale className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Case Management</h3>
            <p className="text-gray-600 leading-relaxed">
              Submit, track, and manage your legal cases in one centralized platform with real-time updates.
            </p>
          </div>

          <div className="group bg-white p-8 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
            <div className="bg-gradient-to-br from-green-500 to-green-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
              <Users className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Verified Lawyers</h3>
            <p className="text-gray-600 leading-relaxed">
              Connect with verified junior lawyers ready to take on your case with proven credentials.
            </p>
          </div>

          <div className="group bg-white p-8 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
              <MapPin className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Smart Geofencing</h3>
            <p className="text-gray-600 leading-relaxed">
              Find lawyers near you with our AI-powered location-based matching system.
            </p>
          </div>

          <div className="group bg-white p-8 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
              <TrendingUp className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Case Aggregation</h3>
            <p className="text-gray-600 leading-relaxed">
              Similar cases are grouped together for efficient collective representation and faster resolution.
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-24 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl shadow-2xl p-12 md:p-16 relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24 blur-3xl"></div>
          
          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <div className="group">
              <div className="text-5xl md:text-6xl font-extrabold text-white mb-3 group-hover:scale-110 transition-transform">
                1000+
              </div>
              <div className="text-white text-lg font-semibold mb-1">Cases Submitted</div>
              <div className="text-indigo-100 text-sm">And growing daily</div>
            </div>
            <div className="group">
              <div className="text-5xl md:text-6xl font-extrabold text-white mb-3 group-hover:scale-110 transition-transform">
                500+
              </div>
              <div className="text-white text-lg font-semibold mb-1">Verified Lawyers</div>
              <div className="text-indigo-100 text-sm">Ready to help</div>
            </div>
            <div className="group">
              <div className="text-5xl md:text-6xl font-extrabold text-white mb-3 group-hover:scale-110 transition-transform">
                25+
              </div>
              <div className="text-white text-lg font-semibold mb-1">Cities Covered</div>
              <div className="text-indigo-100 text-sm">Across Pakistan</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-24 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center mb-4 md:mb-0">
              <Scale className="h-8 w-8 text-indigo-400" />
              <span className="ml-2 text-xl font-bold">QanoonBridge</span>
            </div>
            <div className="text-center md:text-right">
              <p className="text-gray-400">&copy; 2026 QanoonBridge. All rights reserved.</p>
              <p className="mt-1 text-gray-500 text-sm">Bridging Citizens and the Legal System through Technology</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
