import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { auth, getUserProfile } from '@/lib/firebase';
import { BookOpen, Activity, Brain, TrendingUp } from 'lucide-react';
import { User } from 'firebase/auth';

const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const { data } = await getUserProfile(currentUser.uid);
        setUserProfile(data);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const lessons = [
    { id: 'intro', title: 'Introduction to Acoustic Signals', icon: BookOpen },
    { id: 'sampling', title: 'Sampling and Quantization', icon: Activity },
    { id: 'fft', title: 'Spectral Analysis (FFT)', icon: TrendingUp },
    { id: 'filtering', title: 'Filtering Techniques', icon: Brain },
    { id: 'noise', title: 'Noise Reduction', icon: Activity },
    { id: 'beamforming', title: 'Beamforming Basics', icon: TrendingUp }
  ];

  const completedCount = userProfile?.completedLessons?.length || 0;
  const progress = userProfile?.progress || 0;
  const avgScore = userProfile?.quizScores?.length > 0
    ? userProfile.quizScores.reduce((acc: number, score: any) => acc + score.percentage, 0) / userProfile.quizScores.length
    : 0;

  return (
    <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Welcome back, {userProfile?.name || user?.displayName || 'Student'}!
          </h1>
          <p className="text-muted-foreground">Continue your signal processing journey</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-card border-2 hover:shadow-card transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Lessons Completed</CardTitle>
              <BookOpen className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedCount} / 6</div>
              <p className="text-xs text-muted-foreground mt-1">Keep learning!</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-2 hover:shadow-card transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
              <TrendingUp className="h-4 w-4 text-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.round(progress)}%</div>
              <Progress value={progress} className="mt-2" />
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-2 hover:shadow-card transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Average Quiz Score</CardTitle>
              <Brain className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.round(avgScore)}%</div>
              <p className="text-xs text-muted-foreground mt-1">
                {userProfile?.quizScores?.length || 0} quizzes taken
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Continue Learning */}
        <Card className="mb-8 shadow-card">
          <CardHeader>
            <CardTitle className="text-2xl">Continue Learning</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lessons.map((lesson, index) => {
              const Icon = lesson.icon;
              const isCompleted = userProfile?.completedLessons?.includes(lesson.id);
              
              return (
                <Card
                  key={lesson.id}
                  className={`border-2 hover:shadow-card transition-all hover:-translate-y-1 cursor-pointer ${
                    isCompleted ? 'bg-success/5 border-success/50' : 'bg-gradient-card'
                  }`}
                >
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        isCompleted ? 'bg-success/20' : 'bg-primary/10'
                      }`}>
                        <Icon className={`h-5 w-5 ${isCompleted ? 'text-success' : 'text-primary'}`} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold mb-2">{lesson.title}</h3>
                        <Button asChild size="sm" variant="outline" className="w-full">
                          <Link to="/lessons">
                            {isCompleted ? 'Review' : 'Start'}
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-2 bg-gradient-card hover:shadow-card transition-all">
            <CardHeader>
              <CardTitle>Interactive Simulations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-muted-foreground">
                Explore real-time signal processing with our interactive tools
              </p>
              <Button asChild className="w-full bg-gradient-primary">
                <Link to="/simulations">Launch Simulations</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-2 bg-gradient-card hover:shadow-card transition-all">
            <CardHeader>
              <CardTitle>Test Your Knowledge</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-muted-foreground">
                Challenge yourself with quizzes on acoustic signal processing
              </p>
              <Button asChild className="w-full bg-gradient-primary">
                <Link to="/quiz">Take Quiz</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
  );
};

export default Dashboard;
