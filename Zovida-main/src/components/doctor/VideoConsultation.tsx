import React, { useState } from 'react';
import { 
  Video, 
  Mic, 
  MicOff, 
  VideoOff, 
  PhoneOff, 
  MessageSquare,
  User,
  MoreVertical
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface VideoConsultationProps {
  isOpen: boolean;
  onClose: () => void;
  patientName?: string;
}

export const VideoConsultation = ({ isOpen, onClose, patientName = "Rahul Sharma" }: VideoConsultationProps) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col p-0 gap-0 bg-slate-950 border-slate-800">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-slate-900/50 absolute top-0 left-0 right-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-white font-medium">{patientName}</span>
            <span className="text-slate-400 text-sm">04:12</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="bg-slate-800/80 px-2 py-1 rounded text-xs text-white flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              Excellent Connection
            </div>
          </div>
        </div>

        {/* Main Video Area (Patient) */}
        <div className="flex-1 bg-slate-900 relative flex items-center justify-center overflow-hidden">
          {/* Simulated Video Feed Placeholder */}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900/10 to-slate-900/90" />
          <div className="text-center space-y-4 z-0">
            <Avatar className="w-32 h-32 mx-auto border-4 border-slate-700">
              <AvatarImage src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" />
              <AvatarFallback>RS</AvatarFallback>
            </Avatar>
            <p className="text-slate-500">Patient camera feed...</p>
          </div>

          {/* Self View (Doctor) */}
          <Card className="absolute bottom-24 right-6 w-48 h-36 bg-slate-800 border-slate-700 shadow-2xl overflow-hidden">
            <div className="w-full h-full flex items-center justify-center bg-slate-700">
              <User className="w-12 h-12 text-slate-500" />
            </div>
          </Card>
        </div>

        {/* Controls Footer */}
        <div className="h-20 bg-slate-900 border-t border-slate-800 flex items-center justify-center gap-6 z-20">
          <Button
            variant={isMuted ? "destructive" : "secondary"}
            size="icon"
            className="rounded-full w-12 h-12"
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </Button>

          <Button
            variant={isVideoOff ? "destructive" : "secondary"}
            size="icon"
            className="rounded-full w-12 h-12"
            onClick={() => setIsVideoOff(!isVideoOff)}
          >
            {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
          </Button>

          <Button
            variant="destructive"
            size="icon"
            className="rounded-full w-16 h-16 shadow-lg shadow-red-500/20"
            onClick={onClose}
          >
            <PhoneOff className="w-8 h-8" />
          </Button>

          <Button variant="secondary" size="icon" className="rounded-full w-12 h-12">
            <MessageSquare className="w-5 h-5" />
          </Button>

          <Button variant="ghost" size="icon" className="rounded-full w-12 h-12 text-slate-400">
            <MoreVertical className="w-5 h-5" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
