import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Monitor, Maximize2, Minimize2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

import { API_BASE_URL } from '@/lib/api';

interface VideoCallProps {
  roomId: string;
  userId: string; // 'doctor' or 'patient' prefix + id
  onEndCall: () => void;
}

const getWsUrl = () => {
    const wsProtocol = API_BASE_URL.startsWith('https') ? 'wss' : 'ws';
    const wsHost = API_BASE_URL.replace(/^http(s)?:\/\//, '');
    return `${wsProtocol}://${wsHost}/consultation/ws`;
}

export const VideoCall = ({ roomId, userId, onEndCall }: VideoCallProps) => {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [status, setStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const ws = useRef<WebSocket | null>(null);
  const peerConnection = useRef<RTCPeerConnection | null>(null);

  useEffect(() => {
    const startCall = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setLocalStream(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        // Initialize WebRTC
        const pc = new RTCPeerConnection({
          iceServers: [
            { urls: 'stun:stun.l.google.com:19302' }, // Free STUN server
          ],
        });
        peerConnection.current = pc;

        stream.getTracks().forEach((track) => {
          pc.addTrack(track, stream);
        });

        pc.ontrack = (event) => {
          setRemoteStream(event.streams[0]);
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = event.streams[0];
          }
          setStatus('connected');
        };

        pc.onicecandidate = (event) => {
          if (event.candidate && ws.current?.readyState === WebSocket.OPEN) {
            ws.current.send(JSON.stringify({ type: 'candidate', candidate: event.candidate }));
          }
        };

        // Connect to WebSocket Signaling Server
        const socket = new WebSocket(`${getWsUrl()}/${roomId}`);
        ws.current = socket;

        socket.onopen = async () => {
          // If we are the "initiator" (e.g., doctor), create an offer
          // Simple heuristic: if userId starts with 'doctor', we offer. 
          // Or we can just have both sides polite, but let's assume doctor initiates for simplicity
          // Actually, for a robust solution, we can use "impolite" peer pattern, but simple offer/answer works for 1:1 if we define roles.
          // Let's rely on "doctor" role to offer.
          
          // Better approach: Wait for "ready" signal or just send offer if we are first? 
          // WebRTC requires coordination. Let's say Doctor ALWAYS offers.
          if (userId.startsWith('doctor')) {
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            socket.send(JSON.stringify({ type: 'offer', sdp: offer }));
          }
        };

        socket.onmessage = async (event) => {
          const message = JSON.parse(event.data);

          if (message.type === 'offer') {
            if (!pc.currentRemoteDescription) {
                await pc.setRemoteDescription(new RTCSessionDescription(message.sdp));
                const answer = await pc.createAnswer();
                await pc.setLocalDescription(answer);
                socket.send(JSON.stringify({ type: 'answer', sdp: answer }));
            }
          } else if (message.type === 'answer') {
            await pc.setRemoteDescription(new RTCSessionDescription(message.sdp));
          } else if (message.type === 'candidate') {
            await pc.addIceCandidate(new RTCIceCandidate(message.candidate));
          } else if (message.type === 'user-disconnected') {
             toast.info("Peer disconnected");
             onEndCall();
          }
        };

        socket.onerror = (error) => {
          console.error("WebSocket error:", error);
          toast.error("Connection error");
        };

      } catch (err) {
        console.error("Error accessing media devices:", err);
        toast.error("Could not access camera/microphone");
        onEndCall();
      }
    };

    startCall();

    return () => {
      // Cleanup
      localStream?.getTracks().forEach(track => track.stop());
      peerConnection.current?.close();
      ws.current?.close();
    };
  }, [roomId, userId]);

  const toggleMute = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsVideoOff(!isVideoOff);
    }
  };
  
  const toggleFullscreen = () => {
      if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen();
          setIsFullscreen(true);
      } else {
          if (document.exitFullscreen) {
              document.exitFullscreen();
              setIsFullscreen(false);
          }
      }
  }

  return (
    <div className={cn("relative bg-slate-950 flex flex-col items-center justify-center overflow-hidden", isFullscreen ? "h-screen w-screen fixed top-0 left-0 z-50" : "h-[600px] w-full rounded-xl")}>
      
      {/* Remote Video (Main) */}
      <div className="absolute inset-0 flex items-center justify-center">
        {remoteStream ? (
           <video 
             ref={remoteVideoRef} 
             autoPlay 
             playsInline 
             className="w-full h-full object-cover"
           />
        ) : (
          <div className="flex flex-col items-center gap-4 text-white/50 animate-pulse">
            <div className="h-24 w-24 rounded-full bg-white/10 flex items-center justify-center">
                <Monitor className="h-10 w-10" />
            </div>
            <p className="text-lg font-medium">Waiting for peer to join...</p>
          </div>
        )}
      </div>

      {/* Local Video (PIP) */}
      <div className="absolute top-4 right-4 w-48 h-36 bg-black/50 rounded-lg overflow-hidden border border-white/20 shadow-2xl transition-all hover:scale-105">
        <video 
          ref={localVideoRef} 
          autoPlay 
          playsInline 
          muted 
          className={cn("w-full h-full object-cover mirror-mode", isVideoOff && "hidden")} 
        />
        {isVideoOff && (
            <div className="w-full h-full flex items-center justify-center bg-slate-800 text-white">
                <VideoOff className="h-8 w-8" />
            </div>
        )}
      </div>

      {/* Controls */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 p-4 bg-black/40 backdrop-blur-md rounded-full border border-white/10 shadow-xl transition-all hover:bg-black/60">
        <Button
          variant={isMuted ? "destructive" : "secondary"}
          size="icon"
          className="rounded-full h-12 w-12"
          onClick={toggleMute}
        >
          {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        </Button>
        
        <Button
          variant={isVideoOff ? "destructive" : "secondary"}
          size="icon"
          className="rounded-full h-12 w-12"
          onClick={toggleVideo}
        >
          {isVideoOff ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
        </Button>

        <Button
          variant="destructive"
          size="icon"
          className="rounded-full h-14 w-14 shadow-red-500/20 shadow-lg"
          onClick={onEndCall}
        >
          <PhoneOff className="h-6 w-6" />
        </Button>
        
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full h-12 w-12 text-white hover:bg-white/20"
          onClick={toggleFullscreen}
        >
           {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
        </Button>
      </div>

      {/* Status Badge */}
      <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center gap-2">
        <div className={cn("h-2.5 w-2.5 rounded-full", status === 'connected' ? "bg-green-500 animate-pulse" : "bg-yellow-500")} />
        <span className="text-xs font-medium text-white uppercase tracking-wider">{status}</span>
      </div>
    </div>
  );
};
