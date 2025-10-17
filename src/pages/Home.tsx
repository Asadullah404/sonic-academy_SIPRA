import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BookOpen, Activity, Brain, TrendingUp } from 'lucide-react';

const Home = () => {
  return (
    <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-hero opacity-10"></div>
          <div className="container mx-auto px-4 py-20 md:py-32 relative">
            <div className="max-w-4xl mx-auto text-center space-y-6 animate-fade-in">
              <h1 className="text-4xl md:text-6xl font-bold leading-tight">
                Interactive Learning Platform for{' '}
                <span className="bg-gradient-primary bg-clip-text text-transparent">
                  Acoustic Signal Processing
                </span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Learn, Visualize, and Explore Sound Processing Concepts through interactive simulations and real-time demonstrations
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <Button asChild size="lg" className="bg-gradient-primary shadow-elegant text-lg">
                  <Link to="/signup">Start Learning</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/simulations">Explore Simulations</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Why Choose SignalEdu?
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Our platform combines theory with practice for a complete learning experience
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <Card className="border-2 hover:shadow-card transition-all duration-300 hover:-translate-y-1 bg-gradient-card">
                <CardContent className="pt-6 text-center space-y-4">
                  <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <BookOpen className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">Understand Acoustic Theory</h3>
                  <p className="text-muted-foreground">
                    Comprehensive lessons covering fundamental concepts from sampling to advanced filtering techniques
                  </p>
                </CardContent>
              </Card>

              <Card className="border-2 hover:shadow-card transition-all duration-300 hover:-translate-y-1 bg-gradient-card">
                <CardContent className="pt-6 text-center space-y-4">
                  <div className="mx-auto w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center">
                    <Activity className="h-6 w-6 text-secondary" />
                  </div>
                  <h3 className="text-xl font-semibold">Visualize Real-time Sound</h3>
                  <p className="text-muted-foreground">
                    Interactive simulations with waveform generators, FFT visualizers, and filter designers
                  </p>
                </CardContent>
              </Card>

              <Card className="border-2 hover:shadow-card transition-all duration-300 hover:-translate-y-1 bg-gradient-card">
                <CardContent className="pt-6 text-center space-y-4">
                  <div className="mx-auto w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                    <Brain className="h-6 w-6 text-accent" />
                  </div>
                  <h3 className="text-xl font-semibold">Test Yourself with Quizzes</h3>
                  <p className="text-muted-foreground">
                    Assess your knowledge with interactive quizzes and track your progress over time
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <Card className="border-2 bg-gradient-card shadow-elegant max-w-4xl mx-auto">
              <CardContent className="p-8 md:p-12 text-center space-y-6">
                <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="h-8 w-8 text-primary" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold">
                  Ready to Master Signal Processing?
                </h2>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                  Join thousands of students learning acoustic signal processing through our interactive platform
                </p>
                <Button asChild size="lg" className="bg-gradient-primary shadow-elegant">
                  <Link to="/signup">Get Started Free</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
  );
};

export default Home;
