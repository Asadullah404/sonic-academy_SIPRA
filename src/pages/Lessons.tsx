import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { auth, getUserProfile, saveLessonProgress } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle } from 'lucide-react';

const Lessons = () => {
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const loadProfile = async () => {
      const user = auth.currentUser;
      if (user) {
        const { data } = await getUserProfile(user.uid);
        if (data) {
          setCompletedLessons(data.completedLessons || []);
        }
      }
    };
    loadProfile();
  }, []);

  const markComplete = async (lessonId: string) => {
    const user = auth.currentUser;
    if (user) {
      await saveLessonProgress(user.uid, lessonId);
      setCompletedLessons([...completedLessons, lessonId]);
      toast({
        title: "Lesson completed!",
        description: "Your progress has been saved"
      });
    }
  };

  const lessons = [
    {
      id: 'intro',
      title: 'Introduction to Acoustic Signals',
      content: `Acoustic signals are mechanical waves that propagate through a medium (typically air) as variations in pressure. Understanding these signals is fundamental to signal processing.

**Key Concepts:**
- Sound waves are longitudinal waves
- Frequency determines pitch (Hz)
- Amplitude determines loudness (dB)
- Phase describes the position in the wave cycle

**Applications:**
Audio processing, speech recognition, noise cancellation, and underwater acoustics all rely on understanding acoustic signals.`
    },
    {
      id: 'sampling',
      title: 'Sampling and Quantization',
      content: `Sampling converts continuous analog signals into discrete digital signals by measuring the signal at regular intervals.

**Nyquist-Shannon Theorem:**
To accurately represent a signal, the sampling rate must be at least twice the highest frequency component (fs ≥ 2fmax).

**Quantization:**
- Converts continuous amplitude values to discrete levels
- Bit depth determines quantization resolution
- 16-bit audio = 65,536 quantization levels

**Common Sampling Rates:**
- 44.1 kHz (CD quality)
- 48 kHz (professional audio)
- 96 kHz (high-resolution audio)`
    },
    {
      id: 'fft',
      title: 'Spectral Analysis (FFT)',
      content: `The Fast Fourier Transform (FFT) converts time-domain signals into frequency-domain representations, revealing the spectral content.

**Why FFT Matters:**
- Identifies frequency components
- Essential for filtering and analysis
- Computationally efficient (O(N log N))

**Frequency Domain:**
Shows which frequencies are present and their magnitudes. This is crucial for:
- Equalizers
- Compression algorithms
- Pitch detection

**Window Functions:**
Applied before FFT to reduce spectral leakage (Hanning, Hamming, Blackman windows).`
    },
    {
      id: 'filtering',
      title: 'Filtering Techniques',
      content: `Filters selectively attenuate or enhance specific frequency ranges in a signal.

**Filter Types:**

**Low-Pass Filter:**
Allows frequencies below cutoff, attenuates above
- Use: Remove high-frequency noise

**High-Pass Filter:**
Allows frequencies above cutoff, attenuates below
- Use: Remove rumble, DC offset

**Band-Pass Filter:**
Allows frequencies within a specific range
- Use: Isolate specific frequency bands

**Band-Stop (Notch) Filter:**
Attenuates frequencies within a specific range
- Use: Remove power line hum (50/60 Hz)

**Filter Parameters:**
- Cutoff frequency (-3dB point)
- Roll-off rate (dB/octave)
- Filter order (steepness)`
    },
    {
      id: 'noise',
      title: 'Noise Reduction',
      content: `Noise reduction techniques improve signal quality by removing unwanted interference while preserving the desired signal.

**Types of Noise:**
- White noise (equal power across frequencies)
- Pink noise (decreases with frequency)
- Impulse noise (clicks, pops)

**Reduction Techniques:**

**Spectral Subtraction:**
Estimate noise spectrum during silence periods and subtract from signal

**Wiener Filtering:**
Optimal filter that minimizes mean square error between estimated and original signal

**Adaptive Filtering:**
Adjusts filter coefficients based on signal statistics

**Practical Applications:**
- Speech enhancement
- Audio restoration
- Communication systems`
    },
    {
      id: 'beamforming',
      title: 'Beamforming Basics',
      content: `Beamforming uses microphone arrays to spatially filter sound, enhancing signals from desired directions while suppressing others.

**Principle:**
Combine signals from multiple microphones with appropriate time delays and weights to create directional sensitivity.

**Applications:**
- Conference systems
- Smart speakers (voice assistants)
- Sonar systems
- Medical ultrasound

**Types:**

**Delay-and-Sum:**
Simplest form, aligns signals based on geometric delays

**MVDR (Minimum Variance Distortionless Response):**
Adaptive method that minimizes output power while maintaining response from target direction

**Benefits:**
- Improved signal-to-noise ratio
- Source localization
- Interference suppression`
    }
  ];

  return (
    <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Lessons</h1>
          <p className="text-muted-foreground">
            Comprehensive course on acoustic signal processing fundamentals
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-4">
          <Accordion type="single" collapsible className="space-y-4">
            {lessons.map((lesson, index) => {
              const isCompleted = completedLessons.includes(lesson.id);
              
              return (
                <AccordionItem
                  key={lesson.id}
                  value={lesson.id}
                  className="border-2 rounded-lg px-6 bg-card shadow-card hover:shadow-elegant transition-all"
                >
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-3 text-left">
                      {isCompleted ? (
                        <CheckCircle2 className="h-6 w-6 text-success flex-shrink-0" />
                      ) : (
                        <Circle className="h-6 w-6 text-muted-foreground flex-shrink-0" />
                      )}
                      <div>
                        <div className="text-sm text-muted-foreground">Lesson {index + 1}</div>
                        <div className="font-semibold text-lg">{lesson.title}</div>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-4">
                    <div className="prose prose-sm max-w-none mb-6">
                      {lesson.content.split('\n\n').map((paragraph, i) => {
                        if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
                          return (
                            <h3 key={i} className="font-semibold text-base mt-4 mb-2">
                              {paragraph.replace(/\*\*/g, '')}
                            </h3>
                          );
                        }
                        return (
                          <p key={i} className="text-muted-foreground mb-3 whitespace-pre-line">
                            {paragraph}
                          </p>
                        );
                      })}
                    </div>
                    
                    <div className="flex gap-3 pt-4 border-t">
                      <Button asChild variant="outline">
                        <Link to="/simulations">Try Simulation</Link>
                      </Button>
                      {!isCompleted && (
                        <Button
                          onClick={() => markComplete(lesson.id)}
                          className="bg-gradient-primary"
                        >
                          Mark as Complete
                        </Button>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </div>
      </main>
  );
};

export default Lessons;
