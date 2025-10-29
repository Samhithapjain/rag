import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowRight, BarChart3, Truck, Package } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#3B82F6] to-white dark:from-[#1e3a8a] dark:to-background">
      {/* Navigation */}
      <nav className="px-6 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-heading font-bold text-white">OptiChain</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/dashboard" data-testid="link-dashboard">
              <Button variant="outline" className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20" data-testid="button-nav-dashboard">
                Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-4xl mx-auto px-6 pt-20 pb-32 text-center">
        <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" data-testid="indicator-status"></span>
          <span className="text-sm font-medium text-white" data-testid="text-badge">AI-Powered Supply Chain Optimization</span>
        </div>
        
        <h1 className="text-6xl md:text-7xl font-heading font-bold text-white mb-6 leading-tight" data-testid="text-hero-heading">
          Optimize Your Supply Chain with AI
        </h1>
        
        <p className="text-xl md:text-2xl text-white/90 mb-12 max-w-2xl mx-auto leading-relaxed" data-testid="text-hero-description">
          Upload your data, ask intelligent questions, and get actionable insights to improve inventory, suppliers, and logistics.
        </p>
        
        <Link href="/dashboard" data-testid="link-launch-dashboard">
          <Button 
            size="lg" 
            className="bg-white text-[#3B82F6] hover:bg-white/90 text-lg px-8 py-6 h-auto font-semibold shadow-xl hover:shadow-2xl transition-all duration-300" 
            data-testid="button-launch-dashboard"
          >
            Launch Dashboard
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </Link>

        {/* Feature Pills */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-6 hover:bg-white/15 transition-all duration-300" data-testid="card-feature-inventory">
            <div className="w-12 h-12 rounded-lg bg-white/20 flex items-center justify-center mb-4 mx-auto">
              <Package className="w-6 h-6 text-white" data-testid="icon-inventory" />
            </div>
            <h3 className="text-lg font-heading font-semibold text-white mb-2" data-testid="text-feature-inventory-title">Inventory Management</h3>
            <p className="text-white/80 text-sm" data-testid="text-feature-inventory-description">Track and optimize stock levels in real-time</p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-6 hover:bg-white/15 transition-all duration-300" data-testid="card-feature-suppliers">
            <div className="w-12 h-12 rounded-lg bg-white/20 flex items-center justify-center mb-4 mx-auto">
              <BarChart3 className="w-6 h-6 text-white" data-testid="icon-suppliers" />
            </div>
            <h3 className="text-lg font-heading font-semibold text-white mb-2" data-testid="text-feature-suppliers-title">Supplier Analytics</h3>
            <p className="text-white/80 text-sm" data-testid="text-feature-suppliers-description">Analyze supplier performance and reliability</p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-6 hover:bg-white/15 transition-all duration-300" data-testid="card-feature-logistics">
            <div className="w-12 h-12 rounded-lg bg-white/20 flex items-center justify-center mb-4 mx-auto">
              <Truck className="w-6 h-6 text-white" data-testid="icon-logistics" />
            </div>
            <h3 className="text-lg font-heading font-semibold text-white mb-2" data-testid="text-feature-logistics-title">Logistics Optimization</h3>
            <p className="text-white/80 text-sm" data-testid="text-feature-logistics-description">Streamline delivery routes and reduce costs</p>
          </div>
        </div>
      </div>
    </div>
  );
}
