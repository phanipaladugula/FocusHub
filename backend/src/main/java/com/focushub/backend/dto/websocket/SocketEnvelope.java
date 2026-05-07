package com.focushub.backend.dto.websocket;

public record SocketEnvelope<T>(
        String type,
        T payload
) {
}
