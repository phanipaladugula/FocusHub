package com.focushub.backend.service;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class PresenceService {

    private final Map<UUID, Set<UUID>> roomPresence = new HashMap<>();

    public synchronized void join(UUID roomId, UUID userId) {
        roomPresence.computeIfAbsent(roomId, key -> new HashSet<>()).add(userId);
    }

    public synchronized void leave(UUID roomId, UUID userId) {
        Set<UUID> users = roomPresence.get(roomId);
        if (users == null) {
            return;
        }
        users.remove(userId);
        if (users.isEmpty()) {
            roomPresence.remove(roomId);
        }
    }

    public synchronized int count(UUID roomId) {
        return roomPresence.getOrDefault(roomId, Set.of()).size();
    }

    public synchronized Set<UUID> participants(UUID roomId) {
        return Set.copyOf(roomPresence.getOrDefault(roomId, Set.of()));
    }
}
