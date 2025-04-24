import crypto from "crypto";
import dotenv from 'dotenv';

dotenv.config();

export class TMAVerification {

    constructor(private botToken: string) {
        this.botToken = botToken;
    }

    order = ["auth_date", "chat_instance", "chat_type", "signature", "user"];

    public validateTMASign(items: Map<string, string>, hash: string): boolean {
        let query = this.order.map(x => {
            return x + "=" + items.get(x)
        }).join("\n");

        const computedHash = crypto
            .createHmac('sha256', this.generateSecretKey())
            .update(query)
            .digest('hex');

        return computedHash == hash;
    }

    private generateSecretKey(): Buffer {
        return crypto
            .createHmac('sha256', 'WebAppData')
            .update(this.botToken)
            .digest();
    }
}

const tmaVerifier = new TMAVerification(process.env.BOT_TOKEN!!);

export {tmaVerifier};