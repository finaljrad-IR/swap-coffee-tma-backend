import {ParsedQs} from "qs";

export const asyncHandler = (fn: any) => {
    return (req: any, res: any, next: any) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

export function getQueryParams(query: ParsedQs): Map<string, string> {
    let map = new Map<string, string>();
    for (let q in query) {
        let value = query[q]?.toString()
        map.set(q, value === undefined ? "" : value);
    }
    return map;
}