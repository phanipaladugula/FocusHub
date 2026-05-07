package com.focushub.backend.controller;

import com.focushub.backend.dto.session.TimerCommand;
import com.focushub.backend.service.TimerService;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/rooms/{roomId}/timer")
public class TimerController {

    private final TimerService timerService;

    public TimerController(TimerService timerService) {
        this.timerService = timerService;
    }

    @GetMapping
    public TimerCommand current(@PathVariable UUID roomId) {
        return timerService.current(roomId);
    }
}
