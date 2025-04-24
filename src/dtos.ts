import zod from "zod";

export const CheckProofRequest = zod.object({
    address: zod.string(),
    public_key: zod.string(),
    state_init: zod.string(),
    proof: zod.object({
        timestamp: zod.number(),
        domain: zod.object({
            lengthBytes: zod.number(),
            value: zod.string(),
        }),
        payload: zod.string(),
        signature: zod.string(),
    }),
});

export type CheckProofRequestData = zod.infer<typeof CheckProofRequest>;

export const UserRequest = zod.object({
    id: zod.number()
});

export type UserRequestData = zod.infer<typeof UserRequest>;