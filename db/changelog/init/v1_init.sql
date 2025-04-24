--liquibase formatted sql
--changeset example:v1_init dbms:postgresql encoding:UTF8

CREATE TABLE user_to_chat
(
    chat_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    PRIMARY KEY (chat_id, user_id)
);

CREATE TABLE user_to_address
(
    ton_address TEXT NOT NULL,
    user_id TEXT NOT NULL,
    PRIMARY KEY (ton_address, user_id)
);

CREATE TABLE address_to_statuses
(
    route_id TEXT NOT NULL PRIMARY KEY,
    ton_address TEXT NOT NULL,
    exchange_status VARCHAR(20) NOT NULL,
    created_at_seconds INT NOT NULL
);