package com.focushub.backend.controller;

import com.focushub.backend.dto.chat.ChatMessageResponse;
import com.focushub.backend.service.ChatService;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/rooms/{roomId}/messages")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @GetMapping
    public List<ChatMessageResponse> getRoomMessages(@PathVariable UUID roomId) {
        return chatService.getRoomMessages(roomId);
    }
}
