import postgres from 'postgres'

export interface RouteInfo {
    routeId: string,
    status: string,
    address: string,
    date: number
}

export class Database {

    private readonly sql;

    constructor() {
        this.sql = postgres('postgres://test:test@localhost:9004/example')
    }

    public async linkUserWithAddress(user_id: string, address: string): Promise<any> {
        await this.sql`
            INSERT INTO user_to_address(user_id, ton_address)
            VALUES (${user_id}, ${address})
            ON CONFLICT DO NOTHING`;
    }

    public async linkUserWithChat(user_id: string, chat_id: string): Promise<any> {
        await this.sql`
            INSERT INTO user_to_chat(user_id, chat_id)
            VALUES (${user_id}, ${chat_id})
            ON CONFLICT DO NOTHING`;
    }

    public async getUsersByAddress(address: string): Promise<string[]> {
        let result = await this.sql`SELECT user_id FROM user_to_address where ton_address = ${address};`
        return result.map(x => x.user_id);
    }

    public async getAddressesByUser(user: string): Promise<string[]> {
        let result = await this.sql`SELECT ton_address FROM user_to_address where user_id = ${user};`
        return result.map(x => x.ton_address);
    }

    public async insertAddressStatus(routeInfo: RouteInfo): Promise<void> {
        await this.sql`
            INSERT INTO address_to_statuses(route_id, ton_address, exchange_status, created_at_seconds)
            VALUES (${routeInfo.routeId}, ${routeInfo.address}, ${routeInfo.status}, ${routeInfo.date})
            ON CONFLICT (route_id) DO UPDATE
            SET 
            exchange_status = ${routeInfo.status}`;
    }

    public async getFirst10RecordsByAddress(address: string): Promise<RouteInfo[]> {
        const results = await this.sql`
            SELECT route_id AS routeId, exchange_status AS status, ton_address AS address, created_at_seconds AS date
            FROM address_to_statuses
            WHERE ton_address = ${address};
            `;
        return results.map(x => {
            return {routeId: x.routeId, status: x.status, address: x.address, date: x.date};
        });
    }

}

let database = new Database();
export {database};