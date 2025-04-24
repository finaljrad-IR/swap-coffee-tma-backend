import {tonVerifier} from "../proof/proof_vefirier";
import {tmaVerifier} from "../tma_verification";

import {Router, Request, Response} from 'express';
import {asyncHandler, getQueryParams} from "../utils";
import {CheckProofRequest, UserRequest} from "../dtos";
import {database, RouteInfo} from "../db";
import {WorkerManager} from "../background_worker";

const userRouter = Router();

async function validate(req: Request, res: Response): Promise<any> {
    let tonProof = CheckProofRequest.parse(JSON.parse(req.headers["proof"] as string));
    if (!await tonVerifier.checkProof(tonProof)) {
        return res.status(403).json({"details": "Wrong ton proof"});
    }
    let query = getQueryParams(req.query);
    if (!tmaVerifier.validateTMASign(query, query.get("hash")!!)) {
        return res.status(403).json({"details": "Wrong TMA sign"});
    }
    return null;
}

userRouter.post('/user/link', asyncHandler(async (req: Request, res: Response) => {
    let valid = await validate(req, res);
    if (valid !== null) {
        return valid;
    }
    let query = getQueryParams(req.query);
    let tonProof = CheckProofRequest.parse(JSON.parse(req.headers["proof"] as string));
    let userData = UserRequest.parse(JSON.parse(query.get("user") as string));
    let address = tonProof.address;
    await database.linkUserWithAddress(userData.id.toString(), address);
    return res.status(200).json({"id": userData.id});
}));

userRouter.post('/user/routes', asyncHandler(async (req: Request, res: Response) => {
    let valid = await validate(req, res);
    if (valid !== null) {
        return valid;
    }
    let tonProof = CheckProofRequest.parse(JSON.parse(req.headers["proof"] as string));
    let address = tonProof.address;
    let routeId = req.body.route_id;
    const workerManager = new WorkerManager();
    workerManager.processQuery({routeId: routeId, count: 0, address: address});
    return res.status(200).json({"ok": true});
}));

userRouter.get('/user/latest', asyncHandler(async (req: Request, res: Response) => {
    let query = getQueryParams(req.query);
    if (!tmaVerifier.validateTMASign(query, query.get("hash")!!)) {
        return res.status(403).json({"details": "Wrong TMA sign"});
    }
    let userId = JSON.parse(query.get("user") as string)["id"].toString();
    let addresses = await database.getAddressesByUser(userId);
    let latestRoutes: RouteInfo[] = [];
    for (let i in addresses) {
        (await database.getFirst10RecordsByAddress(addresses[i])).forEach(x => {
            latestRoutes.push(x);
        });
    }
    return res.status(200).json({"items": latestRoutes});
}));

export default userRouter;