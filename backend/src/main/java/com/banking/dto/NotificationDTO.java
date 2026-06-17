package com.banking.dto;

import lombok.Data;

@Data
public class NotificationDTO {
    private Long id;
    private String titre;
    private String message;
    private String typeNotification;
    private Boolean lu;
    private String dateCreation;
    private String lienEntite;
}
