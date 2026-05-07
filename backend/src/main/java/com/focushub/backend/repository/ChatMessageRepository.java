package com.focushub.backend.repository;

import com.focushub.backend.model.ChatMessage;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, UUID> {
    List<ChatMessage> findTop100ByRoomIdOrderByCreatedAtAsc(UUID roomId);
}
