import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { auth, getUserProfile, logout } from '@/lib/firebase';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { User as FirebaseUser } from 'firebase/auth';
import { User, Mail, Calendar, Award, BookOpen, Brain } from 'lucide-react';

const Profile = () => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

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

  const handleLogout = async () => {
    const { error } = await logout();
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive"
      });
    } else {
      navigate('/');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const completedCount = userProfile?.completedLessons?.length || 0;
  const progress = userProfile?.progress || 0;
  const quizScores = userProfile?.quizScores || [];
  const avgScore = quizScores.length > 0
    ? quizScores.reduce((acc: number, score: any) => acc + score.percentage, 0) / quizScores.length
    : 0;

  const joinedDate = userProfile?.createdAt?.toDate
    ? new Date(userProfile.createdAt.toDate()).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : 'Unknown';

  return (
    <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Profile Header */}
          <Card className="border-2 shadow-elegant bg-gradient-card animate-fade-in">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="w-24 h-24 rounded-full bg-gradient-primary flex items-center justify-center text-white text-3xl font-bold">
                  {(userProfile?.name || user?.displayName || 'U').charAt(0).toUpperCase()}
                </div>
                
                <div className="flex-1 text-center md:text-left space-y-2">
                  <h1 className="text-3xl font-bold">
                    {userProfile?.name || user?.displayName || 'User'}
                  </h1>
                  <div className="flex flex-col md:flex-row gap-4 text-muted-foreground">
                    <div className="flex items-center justify-center md:justify-start gap-2">
                      <Mail className="h-4 w-4" />
                      <span className="text-sm">{user?.email}</span>
                    </div>
                    <div className="flex items-center justify-center md:justify-start gap-2">
                      <Calendar className="h-4 w-4" />
                      <span className="text-sm">Joined {joinedDate}</span>
                    </div>
                  </div>
                </div>

                <Button onClick={handleLogout} variant="outline">
                  Logout
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-2 bg-gradient-card hover:shadow-card transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Completed Lessons</CardTitle>
                <BookOpen className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{completedCount}</div>
                <p className="text-xs text-muted-foreground mt-1">out of 6 total lessons</p>
              </CardContent>
            </Card>

            <Card className="border-2 bg-gradient-card hover:shadow-card transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Quiz Average</CardTitle>
                <Brain className="h-4 w-4 text-secondary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{Math.round(avgScore)}%</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {quizScores.length} {quizScores.length === 1 ? 'quiz' : 'quizzes'} completed
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 bg-gradient-card hover:shadow-card transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
                <Award className="h-4 w-4 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{Math.round(progress)}%</div>
                <Progress value={progress} className="mt-2" />
              </CardContent>
            </Card>
          </div>

          {/* Recent Quiz Scores */}
          {quizScores.length > 0 && (
            <Card className="border-2 shadow-card">
              <CardHeader>
                <CardTitle>Recent Quiz Scores</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {quizScores.slice(-5).reverse().map((quiz: any, index: number) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          quiz.percentage >= 80 ? 'bg-success/20' :
                          quiz.percentage >= 60 ? 'bg-primary/20' :
                          'bg-destructive/20'
                        }`}>
                          <Brain className={`h-5 w-5 ${
                            quiz.percentage >= 80 ? 'text-success' :
                            quiz.percentage >= 60 ? 'text-primary' :
                            'text-destructive'
                          }`} />
                        </div>
                        <div>
                          <div className="font-semibold">
                            {quiz.score} / {quiz.total}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(quiz.completedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="text-xl font-bold">
                        {Math.round(quiz.percentage)}%
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button asChild size="lg" className="bg-gradient-primary">
              <Link to="/lessons">Continue Learning</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/quiz">Take Another Quiz</Link>
            </Button>
          </div>
        </div>
      </main>
  );
};

export default Profile;
