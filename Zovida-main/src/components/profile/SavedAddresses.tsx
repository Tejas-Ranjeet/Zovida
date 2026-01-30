import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, Plus } from 'lucide-react';

const SavedAddresses = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Saved Addresses</h2>
        <Button size="sm" className="gap-2">
          <Plus size={16} /> Add New
        </Button>
      </div>

      <div className="grid gap-4">
        {/* Mock Address 1 */}
        <Card>
          <CardContent className="pt-6 flex justify-between items-start">
            <div className="flex gap-4">
              <div className="bg-primary/10 p-3 rounded-full h-fit">
                <MapPin className="text-primary" size={24} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold">Home</h3>
                  <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500 font-bold uppercase">Default</span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  123, Green Park Residency,<br />
                  Sector 4, HSR Layout,<br />
                  Bengaluru, Karnataka - 560102
                </p>
                <p className="text-sm font-medium mt-2">Phone: +91 98765 43210</p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Button variant="outline" size="sm">Edit</Button>
              <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">Delete</Button>
            </div>
          </CardContent>
        </Card>

        {/* Mock Address 2 */}
        <Card>
          <CardContent className="pt-6 flex justify-between items-start">
            <div className="flex gap-4">
              <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-full h-fit">
                <MapPin className="text-slate-500" size={24} />
              </div>
              <div>
                <h3 className="font-bold mb-1">Office</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Tech Park, Tower B, 4th Floor,<br />
                  Outer Ring Road,<br />
                  Bengaluru, Karnataka - 560103
                </p>
                <p className="text-sm font-medium mt-2">Phone: +91 98765 43210</p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Button variant="outline" size="sm">Edit</Button>
              <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">Delete</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SavedAddresses;
