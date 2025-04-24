import {tonVerifier} from "../proof/proof_vefirier";
import {Router, Request, Response} from 'express';
import {asyncHandler} from "../utils";

const proofRouter = Router();

proofRouter.get('/proof/request-quote', asyncHandler(async (req: Request, res: Response) => {
    let payload = await tonVerifier.generatePayload();
    return res.json({proof: payload});
}));

export default proofRouter;

