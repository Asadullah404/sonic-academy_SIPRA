import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import * as Tone from 'tone';
import { Play, Square, Waves, BarChart3, Filter, Radio } from 'lucide-react';

const Simulations = () => {
  // Waveform Generator State
  const [waveformType, setWaveformType] = useState<'sine' | 'square' | 'sawtooth' | 'triangle'>('sine');
  const [frequency, setFrequency] = useState(440);
  const [amplitude, setAmplitude] = useState(0.5);
  const [isPlaying, setIsPlaying] = useState(false);
  const synthRef = useRef<Tone.Synth | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  // Filter Designer State
  const [filterType, setFilterType] = useState<'lowpass' | 'highpass' | 'bandpass'>('lowpass');
  const [cutoffFrequency, setCutoffFrequency] = useState(1000);

  useEffect(() => {
    // Initialize Tone.js synth
    synthRef.current = new Tone.Synth({
      oscillator: { type: waveformType },
      envelope: {
        attack: 0.005,
        decay: 0.1,
        sustain: 0.3,
        release: 0.1
      }
    }).toDestination();

    return () => {
      if (synthRef.current) {
        synthRef.current.dispose();
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (synthRef.current) {
      synthRef.current.oscillator.type = waveformType;
    }
  }, [waveformType]);

  const togglePlayback = async () => {
    if (!synthRef.current) return;

    if (isPlaying) {
      synthRef.current.triggerRelease();
      setIsPlaying(false);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    } else {
      await Tone.start();
      synthRef.current.volume.value = Tone.gainToDb(amplitude);
      synthRef.current.triggerAttack(frequency);
      setIsPlaying(true);
      drawWaveform();
    }
  };

  const drawWaveform = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerY = height / 2;
    const amplitudePixels = (height / 2) * amplitude;

    const draw = (time: number) => {
      ctx.fillStyle = 'hsl(210 40% 98%)';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'hsl(238 70% 50%)';
      ctx.lineWidth = 2;
      ctx.beginPath();

      for (let x = 0; x < width; x++) {
        const t = (x / width) * 4 * Math.PI + time * 0.01;
        let y;

        switch (waveformType) {
          case 'sine':
            y = Math.sin(t * frequency / 100) * amplitudePixels;
            break;
          case 'square':
            y = (Math.sin(t * frequency / 100) > 0 ? 1 : -1) * amplitudePixels;
            break;
          case 'sawtooth':
            y = ((t * frequency / 100) % (2 * Math.PI) - Math.PI) / Math.PI * amplitudePixels;
            break;
          case 'triangle':
            const sawValue = ((t * frequency / 100) % (2 * Math.PI) - Math.PI) / Math.PI;
            y = (2 * Math.abs(sawValue) - 1) * amplitudePixels;
            break;
          default:
            y = 0;
        }

        if (x === 0) {
          ctx.moveTo(x, centerY - y);
        } else {
          ctx.lineTo(x, centerY - y);
        }
      }

      ctx.stroke();

      if (isPlaying) {
        animationRef.current = requestAnimationFrame(draw);
      }
    };

    draw(0);
  };

  useEffect(() => {
    if (isPlaying) {
      drawWaveform();
    }
  }, [waveformType, frequency, amplitude]);

  return (
    <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Interactive Simulations</h1>
          <p className="text-muted-foreground">
            Explore acoustic signal processing through hands-on experiments
          </p>
        </div>

        <Tabs defaultValue="waveform" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 h-auto">
            <TabsTrigger value="waveform" className="flex items-center gap-2">
              <Waves className="h-4 w-4" />
              <span className="hidden sm:inline">Waveform</span>
            </TabsTrigger>
            <TabsTrigger value="fft" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">FFT</span>
            </TabsTrigger>
            <TabsTrigger value="filter" className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <span className="hidden sm:inline">Filter</span>
            </TabsTrigger>
            <TabsTrigger value="beamforming" className="flex items-center gap-2">
              <Radio className="h-4 w-4" />
              <span className="hidden sm:inline">Beamforming</span>
            </TabsTrigger>
          </TabsList>

          {/* Waveform Generator */}
          <TabsContent value="waveform" className="space-y-6 animate-fade-in">
            <Card className="border-2 shadow-card">
              <CardHeader>
                <CardTitle>Waveform Generator</CardTitle>
                <CardDescription>
                  Generate and visualize different audio waveforms in real-time
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label>Waveform Type</Label>
                      <Select value={waveformType} onValueChange={(value: any) => setWaveformType(value)}>
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sine">Sine Wave</SelectItem>
                          <SelectItem value="square">Square Wave</SelectItem>
                          <SelectItem value="sawtooth">Sawtooth Wave</SelectItem>
                          <SelectItem value="triangle">Triangle Wave</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Frequency: {frequency} Hz</Label>
                      <Slider
                        value={[frequency]}
                        onValueChange={(value) => {
                          setFrequency(value[0]);
                          if (isPlaying && synthRef.current) {
                            synthRef.current.frequency.value = value[0];
                          }
                        }}
                        min={20}
                        max={2000}
                        step={1}
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label>Amplitude: {amplitude.toFixed(2)}</Label>
                      <Slider
                        value={[amplitude]}
                        onValueChange={(value) => {
                          setAmplitude(value[0]);
                          if (isPlaying && synthRef.current) {
                            synthRef.current.volume.value = Tone.gainToDb(value[0]);
                          }
                        }}
                        min={0}
                        max={1}
                        step={0.01}
                        className="mt-2"
                      />
                    </div>

                    <Button 
                      onClick={togglePlayback}
                      className="w-full bg-gradient-primary"
                      size="lg"
                    >
                      {isPlaying ? (
                        <>
                          <Square className="mr-2 h-5 w-5" />
                          Stop
                        </>
                      ) : (
                        <>
                          <Play className="mr-2 h-5 w-5" />
                          Play
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="bg-muted/30 rounded-lg p-4 flex items-center justify-center">
                    <canvas
                      ref={canvasRef}
                      width={400}
                      height={200}
                      className="w-full max-w-md border-2 border-border rounded bg-background"
                    />
                  </div>
                </div>

                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <h4 className="font-semibold">About {waveformType.charAt(0).toUpperCase() + waveformType.slice(1)} Waves:</h4>
                  <p className="text-sm text-muted-foreground">
                    {waveformType === 'sine' && 'Pure tone with a single frequency component. Most natural and musical sounding.'}
                    {waveformType === 'square' && 'Contains odd harmonics. Creates a hollow, clarinet-like sound.'}
                    {waveformType === 'sawtooth' && 'Rich in harmonics (both odd and even). Bright, brassy tone.'}
                    {waveformType === 'triangle' && 'Contains odd harmonics like square but softer. Flute-like sound.'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* FFT Visualizer */}
          <TabsContent value="fft" className="animate-fade-in">
            <Card className="border-2 shadow-card">
              <CardHeader>
                <CardTitle>FFT Spectrum Analyzer</CardTitle>
                <CardDescription>
                  Visualize frequency components using Fast Fourier Transform
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/30 rounded-lg p-8 text-center">
                  <BarChart3 className="h-16 w-16 mx-auto mb-4 text-primary" />
                  <p className="text-muted-foreground mb-4">
                    FFT analysis converts time-domain signals into frequency domain, revealing spectral content.
                  </p>
                  <div className="bg-gradient-card rounded p-4 max-w-md mx-auto">
                    <p className="text-sm">
                      <strong>Coming Soon:</strong> Real-time frequency spectrum visualization with magnitude and phase displays.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Filter Designer */}
          <TabsContent value="filter" className="animate-fade-in">
            <Card className="border-2 shadow-card">
              <CardHeader>
                <CardTitle>Filter Designer</CardTitle>
                <CardDescription>
                  Design and test different audio filters
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label>Filter Type</Label>
                      <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="lowpass">Low-Pass Filter</SelectItem>
                          <SelectItem value="highpass">High-Pass Filter</SelectItem>
                          <SelectItem value="bandpass">Band-Pass Filter</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Cutoff Frequency: {cutoffFrequency} Hz</Label>
                      <Slider
                        value={[cutoffFrequency]}
                        onValueChange={(value) => setCutoffFrequency(value[0])}
                        min={20}
                        max={10000}
                        step={10}
                        className="mt-2"
                      />
                    </div>
                  </div>

                  <div className="bg-muted/30 rounded-lg p-6 space-y-3">
                    <h4 className="font-semibold">Filter Information:</h4>
                    <p className="text-sm text-muted-foreground">
                      {filterType === 'lowpass' && 'Allows frequencies below the cutoff while attenuating higher frequencies. Useful for removing high-frequency noise.'}
                      {filterType === 'highpass' && 'Allows frequencies above the cutoff while attenuating lower frequencies. Removes rumble and low-frequency interference.'}
                      {filterType === 'bandpass' && 'Allows frequencies within a specific range while attenuating all others. Isolates specific frequency bands.'}
                    </p>
                  </div>
                </div>

                <div className="bg-gradient-card rounded-lg p-6 text-center">
                  <Filter className="h-12 w-12 mx-auto mb-3 text-secondary" />
                  <p className="text-sm text-muted-foreground">
                    Interactive filter visualization with input/output waveform comparison coming soon.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Beamforming Demo */}
          <TabsContent value="beamforming" className="animate-fade-in">
            <Card className="border-2 shadow-card">
              <CardHeader>
                <CardTitle>Beamforming Demonstration</CardTitle>
                <CardDescription>
                  Understand spatial filtering with microphone arrays
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/30 rounded-lg p-8">
                  <div className="max-w-2xl mx-auto space-y-6">
                    <div className="text-center">
                      <Radio className="h-16 w-16 mx-auto mb-4 text-accent" />
                      <h3 className="text-xl font-semibold mb-3">Beamforming Concept</h3>
                      <p className="text-muted-foreground">
                        Beamforming uses multiple microphones to create directional sensitivity, 
                        enhancing signals from desired directions while suppressing interference.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-card border-2 rounded-lg p-4 text-center">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                          <span className="text-xl font-bold text-primary">1</span>
                        </div>
                        <h4 className="font-semibold mb-1">Microphone Array</h4>
                        <p className="text-xs text-muted-foreground">
                          Multiple microphones positioned strategically
                        </p>
                      </div>

                      <div className="bg-card border-2 rounded-lg p-4 text-center">
                        <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mx-auto mb-2">
                          <span className="text-xl font-bold text-secondary">2</span>
                        </div>
                        <h4 className="font-semibold mb-1">Time Delays</h4>
                        <p className="text-xs text-muted-foreground">
                          Signals aligned based on geometry
                        </p>
                      </div>

                      <div className="bg-card border-2 rounded-lg p-4 text-center">
                        <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-2">
                          <span className="text-xl font-bold text-accent">3</span>
                        </div>
                        <h4 className="font-semibold mb-1">Enhanced Signal</h4>
                        <p className="text-xs text-muted-foreground">
                          Directional sensitivity achieved
                        </p>
                      </div>
                    </div>

                    <div className="bg-gradient-card rounded-lg p-4 text-center">
                      <p className="text-sm text-muted-foreground">
                        <strong>Applications:</strong> Smart speakers, conference systems, sonar, and medical imaging
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
  );
};

export default Simulations;
