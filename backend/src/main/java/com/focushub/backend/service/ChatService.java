package com.focushub.backend.service;

import com.focushub.backend.dto.chat.ChatMessageResponse;
import com.focushub.backend.model.ChatMessage;
import com.focushub.backend.repository.ChatMessageRepository;
import com.focushub.backend.repository.UserRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class ChatService {

    private final ChatMessageRepository chatMessageRepository;
    private final UserRepository userRepository;

    public ChatService(ChatMessageRepository chatMessageRepository, UserRepository userRepository) {
        this.chatMessageRepository = chatMessageRepository;
        this.userRepository = userRepository;
    }

    public ChatMessageResponse save(UUID roomId, UUID senderId, String content) {
        ChatMessage message = new ChatMessage();
        message.setRoomId(roomId);
        message.setSenderId(senderId);
        message.setContent(content);
        chatMessageRepository.save(message);
        return toResponse(message);
    }

    public List<ChatMessageResponse> getRoomMessages(UUID roomId) {
        return chatMessageRepository.findTop100ByRoomIdOrderByCreatedAtAsc(roomId).stream()
                .map(this::toResponse)
                .toList();
    }

    private ChatMessageResponse toResponse(ChatMessage message) {
        String senderName = userRepository.findById(message.getSenderId())
                .map(user -> user.getUsername())
                .orElse("Unknown");
        return new ChatMessageResponse(
                message.getId(),
                message.getRoomId(),
                message.getSenderId(),
                senderName,
                message.getContent(),
                message.getCreatedAt()
        );
    }
}
