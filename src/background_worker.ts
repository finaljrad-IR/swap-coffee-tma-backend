import express from 'express';
import {Worker, isMainThread, parentPort} from 'worker_threads';
import {database} from "./db";
import {delay} from "@ton/ton/dist/utils/time";
import dotenv from 'dotenv';

import bot from "./tg_bot";

dotenv.config();

export interface BackgroundTask {
    routeId: string,
    count: number,
    address: string
}

export class WorkerManager {
    private worker: Worker;

    constructor() {
        this.worker = new Worker(__filename);

        this.worker.on('message', (message) => {
            this.worker.postMessage(message);
        });
    }

    public processQuery(message: BackgroundTask) {
        this.worker.postMessage(message);
    }
}

parentPort?.on('message', async (task: BackgroundTask) => {
    if (task.count > 100) {
        return;
    }
    console.log('Processing task:', task);
    let status: string | null = null;
    try {
        let response = await fetch("https://backend.swap.coffee/v2/route/result?route_id=" + task.routeId);
        let text = await response.text();
        status = JSON.parse(text)["splits"][0]['status'];
    } catch (e) {
        console.log("Exception while processing task:", task);
        console.error(e);
    }
    if (status !== null && status !== undefined) {
        let routeInfo = {
            routeId: task.routeId,
            status: status,
            address: task.address,
            date: Date.now() / 1_000 | 0
        }
        await database.insertAddressStatus(routeInfo);
        if (status != "pending") {
            let users = await database.getUsersByAddress(task.address);
            for (let user of users) {
                await bot.telegram.sendMessage(user, "Route: " + task.routeId + " Finished with: " + status)
            }
            return;
        }
    }
    await delay(5_000);
    parentPort?.postMessage({
        routeId: task.routeId,
        address: task.address,
        count: task.count + 1,
    });
});