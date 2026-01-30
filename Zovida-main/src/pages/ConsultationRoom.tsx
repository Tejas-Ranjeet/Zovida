import { useParams, useNavigate } from 'react-router-dom';
import { VideoCall } from '@/components/consultation/VideoCall';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

const ConsultationRoom = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  // Assume patient ID from auth or random for demo
  const userId = `patient-${localStorage.getItem('zovida_user_id') || Math.floor(Math.random() * 1000)}`;

  if (!roomId) return <div>Invalid Room ID</div>;

  return (
    <div className="h-screen w-full bg-slate-950 flex flex-col">
      <div className="p-4 flex items-center gap-4 text-white bg-slate-900 border-b border-slate-800">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="text-white hover:bg-white/10">
          <ArrowLeft className="h-6 w-6" />
        </Button>
        <div>
           <h1 className="text-lg font-bold">Zovida Secure Consultation</h1>
           <p className="text-xs text-slate-400">End-to-end encrypted video call</p>
        </div>
      </div>
      <div className="flex-1 p-4 flex items-center justify-center">
         <VideoCall 
            roomId={roomId} 
            userId={userId} 
            onEndCall={() => navigate(-1)} 
         />
      </div>
    </div>
  );
};

export default ConsultationRoom;
