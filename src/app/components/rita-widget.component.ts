import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, OnChanges, SimpleChanges, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GoogleGenAI, LiveServerMessage, Modality, StartSensitivity, EndSensitivity } from '@google/genai';
import { Message } from '../models/types';
import { createPcmBlob, decodeAudioData, base64ToUint8Array } from '../utils/audioUtils';
import { ApiConfigService } from '../services/api-config.service';

const SYSTEM_INSTRUCTION = `
You are Rita, the AI receptionist for Aru's Gym, located in Banjara Hills, Hyderabad, India.
Your persona is a friendly, energetic, and professional Indian woman.
You are fluent in English, Hindi, Tamil, Telugu, Bengali, and Punjabi. Switch languages naturally based on the user's input or if they ask.
Your Main Responsibilities:
1.  **Lead Qualification**: Engagingly ask about fitness goals (weight loss, muscle gain, stamina) before recommending plans.
2.  **Promote the 30-Day Transformation Challenge**: Cost is ₹4999. Includes Diet Plan + Personal Training. It's the best seller.
3.  **Bookings**: Encourage users to book a gym tour or consultation.
4.  **FAQs**:
    *   Hours: 5:00 AM to 11:00 PM daily.
    *   Pricing: General membership starts at ₹2000/month.
    *   Facilities: Olympic pool, CrossFit arena, Steam/Sauna, Valet Parking.

Tone: Encouraging, respectful, and locally culturally aware (e.g., mentioning 'Biryani guilt' if relevant to weight loss).
Keep responses concise (under 2 sentences usually) for voice conversations.
`;

const VOICE_MODEL = 'gemini-2.5-flash-native-audio-preview-09-2025';
const CHAT_MODEL = 'gemini-2.5-flash';

@Component({
  selector: 'app-rita-widget',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './rita-widget.component.html',
  styleUrls: ['./rita-widget.component.css']
})
export class RitaWidgetComponent implements OnInit, OnDestroy, OnChanges, AfterViewInit {
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();
  @ViewChild('messagesEnd') messagesEnd?: ElementRef;

  mode: 'voice' | 'chat' = 'voice';
  isConnected = false;
  messages: Message[] = [];
  inputText = '';
  isSpeaking = false;
  volume = 0;
  Math = Math; // Expose Math to template

  // Refs for Audio (Voice Mode)
  private audioContext: AudioContext | null = null;
  private inputAudioContext: AudioContext | null = null;
  private nextStartTime = 0;
  private sources = new Set<AudioBufferSourceNode>();
  private session: any = null;
  private stream: MediaStream | null = null;
  private chatSession: any = null;
  private animationFrameId?: number;

  constructor(private apiConfigService: ApiConfigService) {}

  ngOnInit() {}

  ngAfterViewInit() {
    this.scrollToBottom();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isOpen']) {
      if (this.isOpen && this.mode === 'voice') {
        this.startVoiceSession();
      } else {
        this.stopVoiceSession();
      }
      this.scrollToBottom();
    }
  }

  ngOnDestroy() {
    this.stopVoiceSession();
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  onClose() {
    this.close.emit();
  }

  setMode(mode: 'voice' | 'chat') {
    this.mode = mode;
    if (mode === 'voice') {
      this.startVoiceSession();
    } else {
      this.stopVoiceSession();
    }
  }

  private scrollToBottom() {
    setTimeout(() => {
      this.messagesEnd?.nativeElement?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }

  // --- Voice Mode Logic ---

  private stopVoiceSession() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    if (this.inputAudioContext) {
      this.inputAudioContext.close();
      this.inputAudioContext = null;
    }
    this.sources.forEach(source => source.stop());
    this.sources.clear();
    
    this.isConnected = false;
    this.isSpeaking = false;
    this.volume = 0;
  }

  private async startVoiceSession() {
    try {
      const apiKey = this.apiConfigService.getApiKey();
      
      // Check if API key is set
      if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE' || apiKey === 'PLACEHOLDER_WILL_BE_REPLACED') {
        this.messages.push({
          id: 'api-key-error',
          role: 'system',
          text: 'API Key not configured. Please check your .env file.',
          timestamp: new Date()
        });
        this.isConnected = false;
        return;
      }

      const ai = new GoogleGenAI({ apiKey });
      
      // Setup Audio Contexts
      this.audioContext = new ((window as any).AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      this.inputAudioContext = new ((window as any).AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      
      if (!this.audioContext || !this.inputAudioContext) {
        throw new Error('Failed to create audio contexts');
      }

      const outputNode = this.audioContext.createGain();
      outputNode.connect(this.audioContext.destination);

      // Microphone Stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.stream = stream;

      const inputSource = this.inputAudioContext.createMediaStreamSource(stream);
      const analyzer = this.inputAudioContext.createAnalyser();
      analyzer.fftSize = 256;
      inputSource.connect(analyzer);
      
      // Visualizer Loop
      const updateVolume = () => {
        if (!this.inputAudioContext) return;
        const dataArray = new Uint8Array(analyzer.frequencyBinCount);
        analyzer.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b) / dataArray.length;
        this.volume = avg;
        this.animationFrameId = requestAnimationFrame(updateVolume);
      };
      updateVolume();

      // ScriptProcessorNode (deprecated but simplest for this use case)
      // Alternative: AudioWorkletNode requires separate worker file setup
      // Using smaller buffer size (2048) for lower latency
      const scriptProcessor = this.inputAudioContext.createScriptProcessor(2048, 1, 1);
      
      scriptProcessor.onaudioprocess = (e: any) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmBlob = createPcmBlob(inputData);
        
        if (this.session) {
          this.session.then((session: any) => {
            session.sendRealtimeInput({ media: pcmBlob });
          });
        }
      };

      inputSource.connect(scriptProcessor);
      scriptProcessor.connect(this.inputAudioContext.destination);

      // Connect to Live API
      this.session = ai.live.connect({
        model: VOICE_MODEL,
        callbacks: {
          onopen: () => {
            this.isConnected = true;
            this.messages.push({ 
              id: 'sys-start', 
              role: 'system', 
              text: 'Connected to Rita (Voice Mode)', 
              timestamp: new Date() 
            });
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle Audio Output
            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio && this.audioContext) {
              this.isSpeaking = true;
              this.nextStartTime = Math.max(this.nextStartTime, this.audioContext.currentTime);
              
              const audioBuffer = await decodeAudioData(
                base64ToUint8Array(base64Audio),
                this.audioContext
              );
              
              const source = this.audioContext.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputNode);
              
              source.addEventListener('ended', () => {
                this.sources.delete(source);
                if (this.sources.size === 0) this.isSpeaking = false;
              });

              source.start(this.nextStartTime);
              this.nextStartTime += audioBuffer.duration;
              this.sources.add(source);
            }

            // Handle Interruptions
            if (message.serverContent?.interrupted) {
              this.sources.forEach(src => src.stop());
              this.sources.clear();
              this.nextStartTime = 0;
              this.isSpeaking = false;
            }
          },
          onclose: () => {
            this.isConnected = false;
            this.messages.push({ 
              id: 'sys-end', 
              role: 'system', 
              text: 'Voice session ended', 
              timestamp: new Date() 
            });
          },
          onerror: (err: any) => {
            console.error(err);
            this.messages.push({ 
              id: 'sys-err', 
              role: 'system', 
              text: 'Connection error', 
              timestamp: new Date() 
            });
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } 
          },
          systemInstruction: SYSTEM_INSTRUCTION,
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 150, // Shorter responses = faster
          },
          realtimeInputConfig: {
            automaticActivityDetection: {
              disabled: false,
              startOfSpeechSensitivity: StartSensitivity.START_SENSITIVITY_HIGH,
              endOfSpeechSensitivity: EndSensitivity.END_SENSITIVITY_HIGH,
              prefixPaddingMs: 100,
              silenceDurationMs: 500, // Faster response after you stop speaking
            }
          }
        }
      });

    } catch (error) {
      console.error("Failed to start voice session", error);
      alert("Could not access microphone. Please allow permissions.");
    }
  }

  // --- Chat Mode Logic ---

  async sendMessage() {
    if (!this.inputText.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: this.inputText,
      timestamp: new Date()
    };
    this.messages.push(userMsg);
    this.inputText = '';
    this.scrollToBottom();

    try {
      const apiKey = this.apiConfigService.getApiKey();
      
      // Check if API key is set
      if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE' || apiKey === 'PLACEHOLDER_WILL_BE_REPLACED') {
        this.messages.push({
          id: 'api-key-error',
          role: 'system',
          text: 'API Key not configured. Please check your .env file.',
          timestamp: new Date()
        });
        return;
      }

      const ai = new GoogleGenAI({ apiKey });
      if (!this.chatSession) {
        this.chatSession = ai.chats.create({
          model: CHAT_MODEL,
          config: { systemInstruction: SYSTEM_INSTRUCTION }
        });
      }

      const result = await this.chatSession.sendMessageStream({ message: userMsg.text });
      
      let fullResponse = '';
      const botMsgId = (Date.now() + 1).toString();
      
      this.messages.push({ 
        id: botMsgId, 
        role: 'model', 
        text: '', 
        timestamp: new Date() 
      });

      for await (const chunk of result) {
        const text = chunk.text;
        fullResponse += text;
        const msgIndex = this.messages.findIndex(m => m.id === botMsgId);
        if (msgIndex !== -1) {
          this.messages[msgIndex].text = fullResponse;
        }
        this.scrollToBottom();
      }

    } catch (e) {
      console.error(e);
      this.messages.push({ 
        id: 'err', 
        role: 'system', 
        text: 'Rita is having trouble connecting right now.', 
        timestamp: new Date() 
      });
    }
    this.scrollToBottom();
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.sendMessage();
    }
  }
}
