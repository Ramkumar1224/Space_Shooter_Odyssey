package com.spaceshooter.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TestController {

    @GetMapping("/api/test")
    public String test() {
        return "SPACE SHOOTER ODYSSEY BACKEND IS RUNNING!";
    }
}
