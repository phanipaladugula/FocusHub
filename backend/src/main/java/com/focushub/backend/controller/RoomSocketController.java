package com.focushub.backend.controller;

import com.focushub.backend.dto.chat.ChatMessageRequest;
import com.focushub.backend.dto.chat.ChatMessageResponse;
import com.focushub.backend.dto.session.TimerCommand;
import com.focushub.backend.dto.websocket.PresenceEvent;
import com.focushub.backend.dto.websocket.RoomSignalMessage;
import com.focushub.backend.dto.websocket.SocketEnvelope;
import com.focushub.backend.service.ChatService;
import com.focushub.backend.service.PresenceService;
import com.focushub.backend.service.TimerService;
import java.security.Principal;
import java.util.UUID;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class RoomSocketController {

    private final ChatService chatService;
    private final TimerService timerService;
    private final PresenceService presenceService;
    private final SimpMessagingTemplate messagingTemplate;

    public RoomSocketController(
            ChatService chatService,
            TimerService timerService,
            PresenceService presenceService,
            SimpMessagingTemplate messagingTemplate
    ) {
        this.chatService = chatService;
        this.timerService = timerService;
        this.presenceService = presenceService;
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/rooms.message")
    public void sendMessage(@Payload ChatMessageRequest request, Principal principal) {
        UUID senderId = resolveSenderId(principal, request);
        ChatMessageResponse response = chatService.save(request.roomId(), senderId, request.content());
        publishToRoom(request.roomId(), new SocketEnvelope<>("NEW_MESSAGE", response));
    }

    @MessageMapping("/rooms.timer")
    public void updateTimer(@Payload TimerCommand command) {
        publishToRoom(command.roomId(), new SocketEnvelope<>("TIMER_UPDATED", timerService.update(command.roomId(), command)));
    }

    @MessageMapping("/rooms.presence.join")
    public void join(@Payload PresenceEvent payload) {
        presenceService.join(payload.roomId(), payload.userId());
        publishPresence("USER_JOINED", payload.roomId(), payload.userId());
    }

    @MessageMapping("/rooms.presence.leave")
    public void leave(@Payload PresenceEvent payload) {
        presenceService.leave(payload.roomId(), payload.userId());
        publishPresence("USER_LEFT", payload.roomId(), payload.userId());
    }

    @MessageMapping("/rooms.signal")
    public void signal(@Payload RoomSignalMessage payload) {
        publishToRoom(payload.roomId(), new SocketEnvelope<>("SIGNAL", payload));
    }

    private UUID resolveSenderId(Principal principal, ChatMessageRequest request) {
        if (principal != null) {
            try {
                return UUID.fromString(principal.getName());
            } catch (IllegalArgumentException ignored) {
                // Fall back to payload sender id for STOMP sessions without a UUID principal.
            }
        }
        if (request.senderId() != null) {
            return request.senderId();
        }
        return UUID.fromString("00000000-0000-0000-0000-000000000001");
    }

    private void publishPresence(String eventType, UUID roomId, UUID userId) {
        PresenceEvent event = new PresenceEvent(roomId, userId, presenceService.count(roomId), presenceService.participants(roomId));
        publishToRoom(roomId, new SocketEnvelope<>(eventType, event));
    }

    private void publishToRoom(UUID roomId, SocketEnvelope<?> event) {
        messagingTemplate.convertAndSend("/topic/rooms/" + roomId, event);
    }
}
