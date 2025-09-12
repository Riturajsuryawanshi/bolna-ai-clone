import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import WebCall from './WebCall';

const WebCallModal = ({ isOpen, onClose, agent }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md p-0">
        <WebCall agent={agent} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
};

export default WebCallModal;