import { Server, Socket } from 'socket.io';
import { logger } from '../utils/logger';

interface ActiveJumper {
  jumperId: string;
  fullName: string;
  serialNumber: string;
  profileMode: string;
  exitAltitude: number;
  dayNight: string;
  o2Jump: boolean;
  loadJump: boolean;
  state: 'PRE_JUMP' | 'AIR' | 'LANDED' | 'COMPLETE';
}

// In-memory store for active jumpers in the current live session
let activeJumpers: ActiveJumper[] = [];

export const initLiveSockets = (io: Server) => {
  io.on('connection', (socket: Socket) => {
    logger.info(`Client connected to WebSocket: ${socket.id}`);

    // Send the current list of active jumpers immediately upon connection
    socket.emit('active-jumpers-list', activeJumpers);

    // 1. Join live session room
    socket.on('join-live-session', () => {
      socket.join('live-session-room');
      logger.info(`Client ${socket.id} joined live-session-room`);
    });

    // 2. Add Jumper to active board (ORDO only event, broadcast to all)
    socket.on('ordo-add-jumper', (jumper: ActiveJumper) => {
      // Check if jumper is already on the board
      const exists = activeJumpers.some(j => j.jumperId === jumper.jumperId);
      if (!exists) {
        activeJumpers.push(jumper);
        io.to('live-session-room').emit('active-jumpers-list', activeJumpers);
        logger.info(`Jumper ${jumper.fullName} added to live board`);
      }
    });

    // 3. Update Jumper State (ORDO only event, broadcast to all)
    socket.on('ordo-update-jumper-state', ({ jumperId, state }: { jumperId: string; state: ActiveJumper['state'] }) => {
      const jumper = activeJumpers.find(j => j.jumperId === jumperId);
      if (jumper) {
        jumper.state = state;
        io.to('live-session-room').emit('active-jumpers-list', activeJumpers);
        logger.info(`Jumper ${jumper.fullName} state updated to ${state}`);
      }
    });

    // 4. Remove Jumper from live board (ORDO only event, broadcast to all)
    socket.on('ordo-remove-jumper', (jumperId: string) => {
      activeJumpers = activeJumpers.filter(j => j.jumperId !== jumperId);
      io.to('live-session-room').emit('active-jumpers-list', activeJumpers);
      logger.info(`Jumper ${jumperId} removed from live board`);
    });

    // 5. Clear live board (ORDO only event, broadcast to all)
    socket.on('ordo-clear-board', () => {
      activeJumpers = [];
      io.to('live-session-room').emit('active-jumpers-list', activeJumpers);
      logger.info('Live board cleared');
    });

    // 6. Session started/ended notifications
    socket.on('ordo-session-started', (sessionTitle: string) => {
      io.to('live-session-room').emit('session-started', { title: sessionTitle });
    });

    socket.on('ordo-session-ended', () => {
      activeJumpers = [];
      io.to('live-session-room').emit('session-ended');
      io.to('live-session-room').emit('active-jumpers-list', activeJumpers);
    });

    socket.on('disconnect', () => {
      logger.info(`Client disconnected: ${socket.id}`);
    });
  });
};
