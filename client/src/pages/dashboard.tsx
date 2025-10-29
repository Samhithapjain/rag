import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Package, Users, Truck, ArrowUpRight, ArrowDownRight, TrendingUp, BarChart3, Sparkles, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export default function Dashboard() {
  const { data: metricsData, isLoading } = useQuery<any>({
    queryKey: ["/api/dashboard-metrics"],
  });

  const metrics = [
    {
      id: 'inventory',
      title: 'Inventory Status',
      icon: Package,
      value: metricsData?.inventory.value || '0',
      unit: metricsData?.inventory.unit || 'items',
      change: metricsData?.inventory.change || '+0%',
      trend: (metricsData?.inventory.trend || 'neutral') as const,
      color: 'blue' as const,
      description: 'Total items in stock',
      details: metricsData?.inventory.details || []
    },
    {
      id: 'suppliers',
      title: 'Supplier Performance',
      icon: Users,
      value: metricsData?.suppliers.value || '0',
      unit: metricsData?.suppliers.unit || 'suppliers',
      change: metricsData?.suppliers.change || '+0%',
      trend: (metricsData?.suppliers.trend || 'neutral') as const,
      color: 'purple' as const,
      description: 'Unique suppliers in data',
      details: metricsData?.suppliers.details || []
    },
    {
      id: 'logistics',
      title: 'Logistics Overview',
      icon: Truck,
      value: metricsData?.logistics.value || '0',
      unit: metricsData?.logistics.unit || 'routes',
      change: metricsData?.logistics.change || '+0%',
      trend: (metricsData?.logistics.trend || 'neutral') as const,
      color: 'emerald' as const,
      description: 'Delivery routes tracked',
      details: metricsData?.logistics.details || []
    }
  ];

  const getColorClasses = (color: 'blue' | 'purple' | 'emerald') => {
    switch (color) {
      case 'blue':
        return {
          shadow: 'shadow-blue-200/50 dark:shadow-blue-900/30',
          iconBg: 'bg-blue-100 dark:bg-blue-900/20',
          iconColor: 'text-blue-600 dark:text-blue-400',
          trendBg: 'bg-blue-50 dark:bg-blue-900/10',
          trendText: 'text-blue-600 dark:text-blue-400'
        };
      case 'purple':
        return {
          shadow: 'shadow-purple-200/50 dark:shadow-purple-900/30',
          iconBg: 'bg-purple-100 dark:bg-purple-900/20',
          iconColor: 'text-purple-600 dark:text-purple-400',
          trendBg: 'bg-purple-50 dark:bg-purple-900/10',
          trendText: 'text-purple-600 dark:text-purple-400'
        };
      case 'emerald':
        return {
          shadow: 'shadow-emerald-200/50 dark:shadow-emerald-900/30',
          iconBg: 'bg-emerald-100 dark:bg-emerald-900/20',
          iconColor: 'text-emerald-600 dark:text-emerald-400',
          trendBg: 'bg-emerald-50 dark:bg-emerald-900/10',
          trendText: 'text-emerald-600 dark:text-emerald-400'
        };
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-heading font-bold text-foreground">OptiChain</h1>
              <p className="text-xs text-muted-foreground">Supply Chain Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/" data-testid="link-home">
              <Button variant="ghost" data-testid="button-home">Home</Button>
            </Link>
            <Link href="/query" data-testid="link-query">
              <Button className="gap-2" data-testid="button-query">
                <Sparkles className="w-4 h-4" />
                AI Query
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-heading font-bold text-foreground mb-2">Dashboard Overview</h2>
          <p className="text-muted-foreground">
            {isLoading ? "Loading metrics..." : metricsData ? "Insights from your uploaded supply chain data" : "Upload CSV data to see insights"}
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-12 h-12 animate-spin text-primary" data-testid="loader-metrics" />
          </div>
        ) : (
          /* Metrics Cards */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            const colors = getColorClasses(metric.color);
            const isPositive = metric.trend === 'up';
            
            return (
              <Card 
                key={metric.id} 
                className={`transition-all duration-300 hover:shadow-xl hover:scale-105 ${colors.shadow} shadow-lg`}
                data-testid={`card-${metric.id}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className={`w-12 h-12 rounded-lg ${colors.iconBg} flex items-center justify-center`}>
                      <Icon className={`w-6 h-6 ${colors.iconColor}`} />
                    </div>
                    <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${colors.trendBg}`}>
                      {isPositive ? (
                        <ArrowUpRight className={`w-4 h-4 ${colors.trendText}`} />
                      ) : (
                        <ArrowDownRight className="w-4 h-4 text-red-600 dark:text-red-400" />
                      )}
                      <span className={`text-xs font-semibold ${isPositive ? colors.trendText : 'text-red-600 dark:text-red-400'}`}>
                        {metric.change}
                      </span>
                    </div>
                  </div>
                  <CardTitle className="text-lg font-heading mt-3" data-testid={`text-${metric.id}-title`}>
                    {metric.title}
                  </CardTitle>
                  <CardDescription data-testid={`text-${metric.id}-description`}>
                    {metric.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-heading font-bold text-foreground" data-testid={`text-${metric.id}-value`}>
                        {metric.value}
                      </span>
                      <span className="text-sm text-muted-foreground">{metric.unit}</span>
                    </div>
                  </div>
                  
                  <div className="space-y-2 pt-3 border-t">
                    {metric.details.map((detail, idx) => (
                      <div key={idx} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{detail.label}</span>
                        <span className="font-semibold text-foreground" data-testid={`text-${metric.id}-detail-${idx}`}>
                          {detail.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
          </div>
        )}

        {/* Call to Action */}
        <div className="mt-12 bg-gradient-to-r from-primary/10 to-purple-500/10 rounded-xl p-8 border border-primary/20">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl font-heading font-bold text-foreground mb-2">Ready to optimize further?</h3>
              <p className="text-muted-foreground">Upload your supply chain data and ask AI-powered questions for deeper insights</p>
            </div>
            <Link href="/query" data-testid="link-query-cta">
              <Button size="lg" className="gap-2 whitespace-nowrap" data-testid="button-query-cta">
                <Sparkles className="w-5 h-5" />
                Try AI Query
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
