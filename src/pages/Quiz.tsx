import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { auth, saveQuizScore } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle2, XCircle, Trophy } from 'lucide-react';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

const quizQuestions: Question[] = [
  {
    id: 1,
    question: 'What is the Nyquist-Shannon sampling theorem?',
    options: [
      'Sampling rate must be equal to the highest frequency',
      'Sampling rate must be at least twice the highest frequency',
      'Sampling rate must be half the highest frequency',
      'Sampling rate is independent of frequency content'
    ],
    correctAnswer: 1,
    explanation: 'The Nyquist-Shannon theorem states that to accurately represent a signal, the sampling rate must be at least twice the highest frequency component (fs ≥ 2fmax).'
  },
  {
    id: 2,
    question: 'Which waveform contains only odd harmonics?',
    options: [
      'Sine wave',
      'Square wave',
      'Sawtooth wave',
      'Noise'
    ],
    correctAnswer: 1,
    explanation: 'Square waves contain only odd harmonics (1st, 3rd, 5th, etc.), which gives them their characteristic hollow sound.'
  },
  {
    id: 3,
    question: 'What does FFT stand for?',
    options: [
      'Fast Filter Transform',
      'Frequency Function Test',
      'Fast Fourier Transform',
      'Fixed Frequency Transmission'
    ],
    correctAnswer: 2,
    explanation: 'FFT stands for Fast Fourier Transform, an efficient algorithm for computing the Discrete Fourier Transform (DFT).'
  },
  {
    id: 4,
    question: 'What type of filter removes high-frequency noise?',
    options: [
      'High-pass filter',
      'Band-pass filter',
      'Low-pass filter',
      'Band-stop filter'
    ],
    correctAnswer: 2,
    explanation: 'A low-pass filter allows frequencies below the cutoff frequency to pass while attenuating higher frequencies, making it ideal for removing high-frequency noise.'
  },
  {
    id: 5,
    question: 'What is the primary purpose of beamforming?',
    options: [
      'To increase signal amplitude',
      'To create directional sensitivity',
      'To compress audio files',
      'To generate harmonics'
    ],
    correctAnswer: 1,
    explanation: 'Beamforming uses microphone arrays to create directional sensitivity, enhancing signals from desired directions while suppressing interference from other directions.'
  },
  {
    id: 6,
    question: 'What is quantization in digital audio?',
    options: [
      'Converting frequency to time domain',
      'Converting continuous amplitude to discrete levels',
      'Removing noise from signals',
      'Changing the sampling rate'
    ],
    correctAnswer: 1,
    explanation: 'Quantization is the process of converting continuous amplitude values into discrete levels. The bit depth determines the number of quantization levels available.'
  },
  {
    id: 7,
    question: 'Which frequency is CD-quality audio sampled at?',
    options: [
      '22.05 kHz',
      '44.1 kHz',
      '48 kHz',
      '96 kHz'
    ],
    correctAnswer: 1,
    explanation: 'CD-quality audio is sampled at 44.1 kHz, which allows for frequencies up to about 22 kHz to be represented (just above the human hearing range).'
  },
  {
    id: 8,
    question: 'What is white noise?',
    options: [
      'Noise with equal power across all frequencies',
      'Noise that decreases with frequency',
      'Silence',
      'Noise at a single frequency'
    ],
    correctAnswer: 0,
    explanation: 'White noise has equal power across all frequencies, similar to how white light contains all visible wavelengths equally.'
  }
];

const Quiz = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [answeredQuestions, setAnsweredQuestions] = useState<number[]>([]);
  const [quizComplete, setQuizComplete] = useState(false);
  const { toast } = useToast();

  const progress = ((currentQuestion + 1) / quizQuestions.length) * 100;
  const question = quizQuestions[currentQuestion];

  const handleAnswerSelect = (index: number) => {
    setSelectedAnswer(index);
  };

  const handleNext = () => {
    if (selectedAnswer === null) {
      toast({
        title: "Please select an answer",
        variant: "destructive"
      });
      return;
    }

    if (!showResult) {
      setShowResult(true);
      if (selectedAnswer === question.correctAnswer) {
        setScore(score + 1);
      }
    } else {
      if (currentQuestion < quizQuestions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
        setShowResult(false);
        setAnsweredQuestions([...answeredQuestions, question.id]);
      } else {
        setQuizComplete(true);
        saveQuizResults();
      }
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setSelectedAnswer(null);
      setShowResult(false);
    }
  };

  const saveQuizResults = async () => {
    const user = auth.currentUser;
    if (user) {
      const finalScore = selectedAnswer === question.correctAnswer ? score + 1 : score;
      await saveQuizScore(user.uid, 'general-quiz', finalScore, quizQuestions.length);
    }
  };

  const restartQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setScore(0);
    setAnsweredQuestions([]);
    setQuizComplete(false);
  };

  if (quizComplete) {
    const finalScore = score;
    const percentage = (finalScore / quizQuestions.length) * 100;

    return (
      <main className="flex-1 container mx-auto px-4 py-8">
          <Card className="max-w-2xl mx-auto border-2 shadow-elegant animate-scale-in">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-20 h-20 rounded-full bg-gradient-primary flex items-center justify-center mb-4">
                <Trophy className="h-10 w-10 text-white" />
              </div>
              <CardTitle className="text-3xl">Quiz Complete!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center space-y-4">
                <div className="text-5xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                  {finalScore} / {quizQuestions.length}
                </div>
                <div className="text-2xl font-semibold">
                  {percentage.toFixed(0)}% Correct
                </div>
                <p className="text-muted-foreground">
                  {percentage >= 80 && 'Excellent work! You have a strong understanding of acoustic signal processing.'}
                  {percentage >= 60 && percentage < 80 && 'Good job! Keep learning to improve your understanding.'}
                  {percentage < 60 && 'Keep practicing! Review the lessons and try again.'}
                </p>
              </div>

              <div className="space-y-3 pt-4">
                <Button onClick={restartQuiz} className="w-full bg-gradient-primary" size="lg">
                  Try Again
                </Button>
                <Button asChild variant="outline" className="w-full" size="lg">
                  <Link to="/lessons">Review Lessons</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
    );
  }

  return (
    <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-2xl font-bold">Signal Processing Quiz</h1>
            <span className="text-sm text-muted-foreground">
              Question {currentQuestion + 1} of {quizQuestions.length}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="max-w-3xl mx-auto border-2 shadow-card animate-fade-in">
          <CardHeader>
            <CardTitle className="text-xl">{question.question}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <RadioGroup value={selectedAnswer?.toString()} onValueChange={(value) => handleAnswerSelect(parseInt(value))}>
              <div className="space-y-3">
                {question.options.map((option, index) => {
                  const isSelected = selectedAnswer === index;
                  const isCorrect = index === question.correctAnswer;
                  const showCorrect = showResult && isCorrect;
                  const showIncorrect = showResult && isSelected && !isCorrect;

                  return (
                    <div
                      key={index}
                      className={`flex items-center space-x-3 p-4 rounded-lg border-2 transition-all ${
                        showCorrect ? 'border-success bg-success/5' :
                        showIncorrect ? 'border-destructive bg-destructive/5' :
                        isSelected ? 'border-primary bg-primary/5' :
                        'border-border hover:border-primary/50'
                      } ${showResult ? 'pointer-events-none' : 'cursor-pointer'}`}
                    >
                      <RadioGroupItem value={index.toString()} id={`option-${index}`} disabled={showResult} />
                      <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                        {option}
                      </Label>
                      {showCorrect && <CheckCircle2 className="h-5 w-5 text-success" />}
                      {showIncorrect && <XCircle className="h-5 w-5 text-destructive" />}
                    </div>
                  );
                })}
              </div>
            </RadioGroup>

            {showResult && (
              <div className="bg-muted/50 rounded-lg p-4 space-y-2 animate-fade-in">
                <h4 className="font-semibold flex items-center gap-2">
                  {selectedAnswer === question.correctAnswer ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-success" />
                      Correct!
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 text-destructive" />
                      Incorrect
                    </>
                  )}
                </h4>
                <p className="text-sm text-muted-foreground">{question.explanation}</p>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <Button
                onClick={handlePrevious}
                variant="outline"
                disabled={currentQuestion === 0}
                className="flex-1"
              >
                Previous
              </Button>
              <Button
                onClick={handleNext}
                className="flex-1 bg-gradient-primary"
              >
                {!showResult ? 'Submit' : currentQuestion === quizQuestions.length - 1 ? 'Finish' : 'Next'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
  );
};

export default Quiz;
