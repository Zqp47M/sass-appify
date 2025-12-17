// WebSocket service for real-time updates
import type { Server } from 'http';

export type WebSocketEventType = 
  | 'project:created'
  | 'project:updated'
  | 'project:deleted'
  | 'task:created'
  | 'task:updated'
  | 'task:deleted'
  | 'task:status-changed'
  | 'user:online'
  | 'user:offline';

export interface WebSocketMessage {
  type: WebSocketEventType;
  payload: any;
  timestamp: string;
  userId?: string;
}

export interface WebSocketClient {
  id: string;
  userId?: string;
  send: (message: string) => void;
  close: () => void;
}

export class WebSocketService {
  private clients = new Map<string, WebSocketClient>();
  private rooms = new Map<string, Set<string>>(); // room -> client IDs

  // Add a client
  addClient(client: WebSocketClient): void {
    this.clients.set(client.id, client);
    console.log(`WebSocket client connected: ${client.id}`);
  }

  // Remove a client
  removeClient(clientId: string): void {
    this.clients.delete(clientId);
    
    // Remove from all rooms
    for (const [room, clientIds] of this.rooms.entries()) {
      clientIds.delete(clientId);
      if (clientIds.size === 0) {
        this.rooms.delete(room);
      }
    }
    
    console.log(`WebSocket client disconnected: ${clientId}`);
  }

  // Join a room (e.g., project-specific updates)
  joinRoom(clientId: string, room: string): void {
    if (!this.rooms.has(room)) {
      this.rooms.set(room, new Set());
    }
    this.rooms.get(room)!.add(clientId);
    console.log(`Client ${clientId} joined room: ${room}`);
  }

  // Leave a room
  leaveRoom(clientId: string, room: string): void {
    const clientIds = this.rooms.get(room);
    if (clientIds) {
      clientIds.delete(clientId);
      if (clientIds.size === 0) {
        this.rooms.delete(room);
      }
    }
  }

  // Send message to a specific client
  sendToClient(clientId: string, message: WebSocketMessage): void {
    const client = this.clients.get(clientId);
    if (client) {
      client.send(JSON.stringify(message));
    }
  }

  // Broadcast to all clients
  broadcast(message: WebSocketMessage): void {
    const payload = JSON.stringify(message);
    for (const client of this.clients.values()) {
      client.send(payload);
    }
  }

  // Broadcast to a specific room
  broadcastToRoom(room: string, message: WebSocketMessage): void {
    const clientIds = this.rooms.get(room);
    if (!clientIds) return;

    const payload = JSON.stringify(message);
    for (const clientId of clientIds) {
      const client = this.clients.get(clientId);
      if (client) {
        client.send(payload);
      }
    }
  }

  // Broadcast to all except one client
  broadcastExcept(excludeClientId: string, message: WebSocketMessage): void {
    const payload = JSON.stringify(message);
    for (const [clientId, client] of this.clients.entries()) {
      if (clientId !== excludeClientId) {
        client.send(payload);
      }
    }
  }

  // Emit event helpers
  emitProjectCreated(project: any, userId?: string): void {
    this.broadcast({
      type: 'project:created',
      payload: project,
      timestamp: new Date().toISOString(),
      userId,
    });
  }

  emitProjectUpdated(project: any, userId?: string): void {
    this.broadcast({
      type: 'project:updated',
      payload: project,
      timestamp: new Date().toISOString(),
      userId,
    });
    
    // Also broadcast to project-specific room
    this.broadcastToRoom(`project:${project.id}`, {
      type: 'project:updated',
      payload: project,
      timestamp: new Date().toISOString(),
      userId,
    });
  }

  emitProjectDeleted(projectId: string, userId?: string): void {
    this.broadcast({
      type: 'project:deleted',
      payload: { id: projectId },
      timestamp: new Date().toISOString(),
      userId,
    });
  }

  emitTaskCreated(task: any, userId?: string): void {
    this.broadcastToRoom(`project:${task.projectId}`, {
      type: 'task:created',
      payload: task,
      timestamp: new Date().toISOString(),
      userId,
    });
  }

  emitTaskUpdated(task: any, userId?: string): void {
    this.broadcastToRoom(`project:${task.projectId}`, {
      type: 'task:updated',
      payload: task,
      timestamp: new Date().toISOString(),
      userId,
    });
  }

  emitTaskDeleted(taskId: string, projectId: string, userId?: string): void {
    this.broadcastToRoom(`project:${projectId}`, {
      type: 'task:deleted',
      payload: { id: taskId, projectId },
      timestamp: new Date().toISOString(),
      userId,
    });
  }

  // Get statistics
  getStats(): {
    clients: number;
    rooms: number;
  } {
    return {
      clients: this.clients.size,
      rooms: this.rooms.size,
    };
  }
}

// Singleton instance
export const ws = new WebSocketService();

